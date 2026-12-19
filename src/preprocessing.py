"""Leak-free scikit-learn preprocessing pipelines and clinical binary evaluation utilities."""

from __future__ import annotations

from typing import Any

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.feature_selection import mutual_info_classif
from sklearn.impute import KNNImputer, SimpleImputer
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from src.config import (
    ALL_FEATURE_COLS,
    CATEGORICAL_COLS,
    CV_FOLDS,
    NUMERIC_COLS,
    POS_LABEL,
    RANDOM_STATE,
    TARGET_COL,
    TEST_SIZE,
)


def assert_no_id_column(df: pd.DataFrame) -> None:
    """Ensure identifier columns are strictly absent to prevent target leakage."""
    bad = [c for c in df.columns if str(c).lower() == "id"]
    if bad:
        raise ValueError(f"Data leakage violation: identifier column(s) found: {bad}")


def split_features_target(df: pd.DataFrame) -> tuple[pd.DataFrame, pd.Series]:
    """Extract ordered feature matrix X and binary target y (1=ckd, 0=notckd)."""
    assert_no_id_column(df)
    X = df[ALL_FEATURE_COLS].copy()
    y = df[TARGET_COL].astype("int64").copy()
    assert_no_id_column(X)
    return X, y


def get_train_test_split(
    df: pd.DataFrame,
) -> tuple[pd.DataFrame, pd.DataFrame, pd.Series, pd.Series]:
    """Perform the canonical stratified 80/20 split BEFORE any fitting or selection."""
    X, y = split_features_target(df)
    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=TEST_SIZE,
        stratify=y,
        random_state=RANDOM_STATE,
    )
    assert_no_id_column(X_train)
    assert_no_id_column(X_test)
    return X_train, X_test, y_train, y_test


def get_cv_splitter() -> StratifiedKFold:
    """Return the shared deterministic 10-fold stratified CV splitter."""
    return StratifiedKFold(n_splits=CV_FOLDS, shuffle=True, random_state=RANDOM_STATE)


def mi_score_func(X: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Deterministic Mutual Information scoring function safe for joblib serialization."""
    return mutual_info_classif(X, y, random_state=RANDOM_STATE)


def build_preprocessor(
    numeric_imputer: str = "median",
    scale_numeric: bool = True,
    knn_neighbors: int = 5,
) -> ColumnTransformer:
    """Build a leak-free ColumnTransformer for the 14 numeric/ordinal and 10 nominal features."""
    if numeric_imputer == "median":
        num_steps: list[tuple[str, Any]] = [("imputer", SimpleImputer(strategy="median"))]
    elif numeric_imputer == "knn":
        num_steps = [("imputer", KNNImputer(n_neighbors=knn_neighbors))]
    else:
        raise ValueError(f"Unsupported numeric_imputer: {numeric_imputer!r}")

    if scale_numeric:
        num_steps.append(("scaler", StandardScaler()))

    cat_steps: list[tuple[str, Any]] = [
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
    ]

    return ColumnTransformer(
        transformers=[
            ("num", Pipeline(num_steps), NUMERIC_COLS),
            ("cat", Pipeline(cat_steps), CATEGORICAL_COLS),
        ],
        remainder="drop",
        verbose_feature_names_out=True,
    )


def map_transformed_feature_to_original(transformed_name: str) -> str:
    """Map a ColumnTransformer output feature name back to one of the 24 clinical features."""
    if transformed_name.startswith("num__"):
        return transformed_name[len("num__") :]
    if transformed_name.startswith("cat__"):
        rest = transformed_name[len("cat__") :]
        for col in sorted(CATEGORICAL_COLS, key=len, reverse=True):
            if rest == col or rest.startswith(f"{col}_"):
                return col
        return rest
    return transformed_name


def compute_clinical_metrics(
    y_true: np.ndarray | pd.Series,
    y_pred: np.ndarray | pd.Series,
    y_proba: np.ndarray | None = None,
) -> dict[str, Any]:
    """Compute binary clinical classification metrics with positive class = CKD (1)."""
    y_t = np.asarray(y_true, dtype=int)
    y_p = np.asarray(y_pred, dtype=int)

    tn, fp, fn, tp = (int(v) for v in confusion_matrix(y_t, y_p, labels=[0, 1]).ravel())
    acc = float(accuracy_score(y_t, y_p))
    prec = float(precision_score(y_t, y_p, pos_label=POS_LABEL, zero_division=0))
    rec = float(recall_score(y_t, y_p, pos_label=POS_LABEL, zero_division=0))
    spec = float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0
    f1 = float(f1_score(y_t, y_p, pos_label=POS_LABEL, zero_division=0))

    roc_auc: float | None = None
    roc_data: dict[str, Any] | None = None
    if y_proba is not None:
        scores = np.asarray(y_proba, dtype=float)
        roc_auc = float(roc_auc_score(y_t, scores))
        fpr, tpr, thresholds = roc_curve(y_t, scores, pos_label=POS_LABEL)
        roc_data = {
            "fpr": [round(float(x), 5) for x in fpr],
            "tpr": [round(float(x), 5) for x in tpr],
            "thresholds": [
                round(float(x), 5) if np.isfinite(x) else None for x in thresholds
            ],
            "auc": round(roc_auc, 4),
        }

    return {
        "accuracy": round(acc, 4),
        "accuracy_pct": round(acc * 100.0, 2),
        "precision": round(prec, 4),
        "recall": round(rec, 4),
        "sensitivity": round(rec, 4),
        "specificity": round(spec, 4),
        "f1": round(f1, 4),
        "roc_auc": round(roc_auc, 4) if roc_auc is not None else None,
        "confusion_matrix": {
            "tp": tp,
            "tn": tn,
            "fp": fp,
            "fn": fn,
            "matrix": [[tn, fp], [fn, tp]],
        },
        "roc_curve": roc_data,
    }
