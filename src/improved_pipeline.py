"""Feature importance, CV feature-selection ablation, hyperparameter tuning, and model export."""

from __future__ import annotations

import json
import logging
import tempfile
from typing import Any

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import BaggingClassifier
from sklearn.feature_selection import SelectKBest, mutual_info_classif
from sklearn.impute import KNNImputer, SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import make_scorer, recall_score
from sklearn.model_selection import GridSearchCV, StratifiedKFold, cross_validate
from sklearn.pipeline import Pipeline
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

from src.config import (
    ALL_FEATURE_COLS,
    CATEGORICAL_COLS,
    CV_FOLDS,
    FEATURE_METADATA,
    FIGURES_DIR,
    METRICS_DIR,
    MODELS_DIR,
    NUMERIC_COLS,
    POS_LABEL,
    RANDOM_STATE,
    TEST_SIZE,
    WEB_FORM_FIELDS,
    ensure_project_dirs,
)
from src.data_loader import load_or_prepare_clean_data
from src.preprocessing import (
    build_preprocessor,
    compute_clinical_metrics,
    get_cv_splitter,
    get_train_test_split,
    map_transformed_feature_to_original,
    mi_score_func,
)

logger = logging.getLogger(__name__)


def _summarize_cv(cv_out: dict[str, np.ndarray]) -> dict[str, Any]:
    return {
        "accuracy_folds": [round(float(x), 4) for x in cv_out["test_accuracy"]],
        "accuracy_pct_folds": [round(float(x) * 100.0, 2) for x in cv_out["test_accuracy"]],
        "accuracy_mean": round(float(np.mean(cv_out["test_accuracy"])), 4),
        "accuracy_std": round(float(np.std(cv_out["test_accuracy"], ddof=1)), 4),
        "accuracy_pct_mean": round(float(np.mean(cv_out["test_accuracy"]) * 100.0), 2),
        "accuracy_pct_std": round(float(np.std(cv_out["test_accuracy"], ddof=1) * 100.0), 2),
        "precision_mean": round(float(np.mean(cv_out["test_precision"])), 4),
        "precision_std": round(float(np.std(cv_out["test_precision"], ddof=1)), 4),
        "recall_mean": round(float(np.mean(cv_out["test_recall"])), 4),
        "recall_std": round(float(np.std(cv_out["test_recall"], ddof=1)), 4),
        "specificity_mean": round(float(np.mean(cv_out["test_specificity"])), 4),
        "specificity_std": round(float(np.std(cv_out["test_specificity"], ddof=1)), 4),
        "f1_mean": round(float(np.mean(cv_out["test_f1"])), 4),
        "f1_std": round(float(np.std(cv_out["test_f1"], ddof=1)), 4),
        "roc_auc_mean": round(float(np.mean(cv_out["test_roc_auc"])), 4),
        "roc_auc_std": round(float(np.std(cv_out["test_roc_auc"], ddof=1)), 4),
    }


def compute_feature_importance(
    X_train: pd.DataFrame,
    y_train: pd.Series,
    cv: StratifiedKFold,
) -> dict[str, Any]:
    """Compute leak-free aggregated feature importance strictly on the training split."""
    logger.info("Computing Mutual Information, Bagging-DT impurity, and CV Permutation importances...")

    # 1. Mutual Information on training set (max-aggregated across one-hot dummy pairs)
    prep_mi = build_preprocessor(numeric_imputer="median", scale_numeric=False)
    X_tr_enc = prep_mi.fit_transform(X_train)
    trans_names = list(prep_mi.get_feature_names_out())
    mi_raw = mutual_info_classif(X_tr_enc, y_train, random_state=RANDOM_STATE)

    mi_by_orig: dict[str, float] = {c: 0.0 for c in ALL_FEATURE_COLS}
    for name, score in zip(trans_names, mi_raw):
        orig = map_transformed_feature_to_original(name)
        if orig in mi_by_orig:
            mi_by_orig[orig] = max(mi_by_orig[orig], float(score))

    # 2. Bagging(DT) impurity importance (sum-aggregated across one-hot dummy columns)
    bag_dt = BaggingClassifier(
        estimator=DecisionTreeClassifier(random_state=RANDOM_STATE),
        n_estimators=100,
        random_state=RANDOM_STATE,
    )
    bag_dt.fit(X_tr_enc, y_train)
    tree_imp = np.mean([est.feature_importances_ for est in bag_dt.estimators_], axis=0)

    imp_by_orig: dict[str, float] = {c: 0.0 for c in ALL_FEATURE_COLS}
    for name, score in zip(trans_names, tree_imp):
        orig = map_transformed_feature_to_original(name)
        if orig in imp_by_orig:
            imp_by_orig[orig] += float(score)

    # 3. Unbiased out-of-fold CV permutation importance directly on raw 24 clinical features
    perm_accum: dict[str, list[float]] = {c: [] for c in ALL_FEATURE_COLS}
    for tr_idx, va_idx in cv.split(X_train, y_train):
        X_f_tr, X_f_va = X_train.iloc[tr_idx], X_train.iloc[va_idx]
        y_f_tr, y_f_va = y_train.iloc[tr_idx], y_train.iloc[va_idx]
        pipe = Pipeline(
            [
                ("preprocessor", build_preprocessor("median", scale_numeric=False)),
                (
                    "clf",
                    BaggingClassifier(
                        estimator=DecisionTreeClassifier(random_state=RANDOM_STATE),
                        n_estimators=50,
                        random_state=RANDOM_STATE,
                    ),
                ),
            ]
        )
        pipe.fit(X_f_tr, y_f_tr)
        perm = permutation_importance(
            pipe,
            X_f_va,
            y_f_va,
            scoring="roc_auc",
            n_repeats=8,
            random_state=RANDOM_STATE,
            n_jobs=1,
        )
        for col, val in zip(ALL_FEATURE_COLS, perm.importances_mean):
            perm_accum[col].append(float(val))

    perm_mean = {c: float(np.mean(vals)) for c, vals in perm_accum.items()}
    perm_std = {c: float(np.std(vals, ddof=1)) for c, vals in perm_accum.items()}

    # Build normalized consensus score for clear interpretability ranking
    mi_max = max(mi_by_orig.values()) or 1.0
    tree_max = max(imp_by_orig.values()) or 1.0
    perm_pos_max = max(max(perm_mean.values()), 0.0) or 1.0

    rows: list[dict[str, Any]] = []
    for col in ALL_FEATURE_COLS:
        meta = FEATURE_METADATA[col]
        mi_norm = mi_by_orig[col] / mi_max
        tree_norm = imp_by_orig[col] / tree_max
        perm_norm = max(perm_mean[col], 0.0) / perm_pos_max
        combined = (0.4 * mi_norm + 0.35 * tree_norm + 0.25 * perm_norm) * 100.0
        rows.append(
            {
                "feature": col,
                "name_en": meta["name_en"],
                "name_fa": meta["name_fa"],
                "unit": meta["unit"],
                "kind": "numeric" if col in NUMERIC_COLS else "categorical",
                "mutual_info": round(mi_by_orig[col], 4),
                "tree_importance": round(imp_by_orig[col], 4),
                "perm_auc_mean": round(perm_mean[col], 4),
                "perm_auc_std": round(perm_std[col], 4),
                "combined_score": round(combined, 2),
            }
        )

    rows.sort(key=lambda r: (-r["combined_score"], -r["tree_importance"], -r["mutual_info"]))
    for rank, row in enumerate(rows, start=1):
        row["rank"] = rank

    return {
        "computed_on": "training_split_only (n=320)",
        "aggregation_note": (
            "Mutual Information uses max over one-hot columns to avoid double-counting binary features; "
            "Bagging-DT impurity importance uses sum over one-hot columns; "
            "Permutation importance (ROC-AUC drop) is computed out-of-fold across 10 stratified CV folds."
        ),
        "ranked_features": rows,
        "top_10_features": [r["feature"] for r in rows[:10]],
        "top_12_features": [r["feature"] for r in rows[:12]],
    }


def plot_feature_importance(fi_data: dict[str, Any]) -> None:
    """Plot Top 12 clinical features using dual panels (Tree Impurity & Mutual Information)."""
    top12 = list(reversed(fi_data["ranked_features"][:12]))
    labels = [f"{r['name_en']} ({r['feature']})" for r in top12]
    mi_vals = [r["mutual_info"] for r in top12]
    tree_vals = [r["tree_importance"] for r in top12]

    plt.rcParams.update({"font.family": "DejaVu Sans", "axes.edgecolor": "#CBD5E1"})
    fig, axes = plt.subplots(1, 2, figsize=(12.2, 6.2), dpi=300, sharey=True)
    fig.patch.set_facecolor("white")

    y_pos = np.arange(len(labels))

    # Panel 1: Bagging(DT) Impurity Importance
    ax0 = axes[0]
    bars0 = ax0.barh(y_pos, tree_vals, color="#0D9488", height=0.68, alpha=0.92)
    for bar, v in zip(bars0, tree_vals):
        ax0.text(v + 0.004, bar.get_y() + bar.get_height() / 2, f"{v:.3f}", va="center", fontsize=8.0, color="#0F172A")
    ax0.set_yticks(y_pos)
    ax0.set_yticklabels(labels, fontsize=9.2, color="#0F172A", fontweight="normal")
    ax0.set_xlabel("Bagging(DT) Mean Gini Importance", fontsize=9.8, fontweight="bold", color="#0F172A")
    ax0.set_title("Tree Impurity Importance\n(Sum-Aggregated to Clinical Feature)", fontsize=10.5, fontweight="bold", color="#0F172A")
    ax0.set_xlim(0, max(tree_vals) * 1.24)
    ax0.grid(axis="x", linestyle="--", linewidth=0.6, color="#E2E8F0")
    ax0.set_axisbelow(True)
    ax0.spines["top"].set_visible(False)
    ax0.spines["right"].set_visible(False)

    # Panel 2: Mutual Information
    ax1 = axes[1]
    bars1 = ax1.barh(y_pos, mi_vals, color="#0F172A", height=0.68, alpha=0.88)
    for bar, v in zip(bars1, mi_vals):
        ax1.text(v + 0.008, bar.get_y() + bar.get_height() / 2, f"{v:.3f}", va="center", fontsize=8.0, color="#0F172A")
    ax1.set_xlabel("Mutual Information Score", fontsize=9.8, fontweight="bold", color="#0F172A")
    ax1.set_title("Mutual Information with CKD\n(Max-Aggregated to Clinical Feature)", fontsize=10.5, fontweight="bold", color="#0F172A")
    ax1.set_xlim(0, max(mi_vals) * 1.22)
    ax1.grid(axis="x", linestyle="--", linewidth=0.6, color="#E2E8F0")
    ax1.set_axisbelow(True)
    ax1.spines["top"].set_visible(False)
    ax1.spines["right"].set_visible(False)

    fig.suptitle(
        "Top 12 Clinical Biomarkers for CKD Prediction (Training Split Only, n = 320)",
        fontsize=12.6,
        fontweight="bold",
        color="#0F172A",
        y=0.99,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.94])
    out_path = FIGURES_DIR / "feature_importance.png"
    fig.savefig(out_path, dpi=300, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    logger.info("Saved feature importance plot to %s", out_path)


def run_feature_selection_ablation(
    X_train: pd.DataFrame,
    y_train: pd.Series,
    cv: StratifiedKFold,
    scoring: dict[str, Any],
) -> list[dict[str, Any]]:
    """Evaluate SelectKBest(MI) k in {6, 10, 14, all} and median vs KNN imputation strictly inside CV."""
    logger.info("Running feature selection and imputation ablation across 10-fold CV...")
    ablation_rows: list[dict[str, Any]] = []

    model_builders = {
        "LR": (True, lambda: LogisticRegression(max_iter=1000, random_state=RANDOM_STATE)),
        "DT": (False, lambda: DecisionTreeClassifier(random_state=RANDOM_STATE)),
        "SVM": (
            True,
            lambda: CalibratedClassifierCV(
                estimator=SVC(kernel="rbf", random_state=RANDOM_STATE),
                cv=5,
                ensemble=False,
            ),
        ),
        "Bagging_DT": (
            False,
            lambda: BaggingClassifier(
                estimator=DecisionTreeClassifier(random_state=RANDOM_STATE),
                n_estimators=50,
                random_state=RANDOM_STATE,
            ),
        ),
    }

    for model_name, (scale_num, clf_fn) in model_builders.items():
        for imputer in ("median", "knn"):
            for k in (6, 10, 14, "all"):
                pipe = Pipeline(
                    [
                        ("preprocessor", build_preprocessor(numeric_imputer=imputer, scale_numeric=scale_num)),
                        ("selector", SelectKBest(score_func=mi_score_func, k=k)),
                        ("clf", clf_fn()),
                    ]
                )
                cv_out = cross_validate(pipe, X_train, y_train, cv=cv, scoring=scoring, n_jobs=1)
                ablation_rows.append(
                    {
                        "model": model_name,
                        "imputer": imputer,
                        "k": str(k),
                        "accuracy_pct_mean": round(float(np.mean(cv_out["test_accuracy"]) * 100.0), 2),
                        "accuracy_pct_std": round(float(np.std(cv_out["test_accuracy"], ddof=1) * 100.0), 2),
                        "recall_mean": round(float(np.mean(cv_out["test_recall"])), 4),
                        "specificity_mean": round(float(np.mean(cv_out["test_specificity"])), 4),
                        "f1_mean": round(float(np.mean(cv_out["test_f1"])), 4),
                        "roc_auc_mean": round(float(np.mean(cv_out["test_roc_auc"])), 4),
                        "roc_auc_std": round(float(np.std(cv_out["test_roc_auc"], ddof=1)), 4),
                    }
                )

    return ablation_rows


def _serialize_params(params: dict[str, Any]) -> dict[str, Any]:
    return {k: (v if isinstance(v, (int, float, str, bool)) or v is None else str(v)) for k, v in params.items()}


def _extract_selected_features(fitted_pipe: Pipeline) -> tuple[list[str], list[str]]:
    """Return transformed selected feature names and deduplicated original clinical feature names."""
    prep = fitted_pipe.named_steps["preprocessor"]
    selector = fitted_pipe.named_steps["selector"]
    trans_names = np.asarray(prep.get_feature_names_out())
    mask = selector.get_support()
    selected_transformed = [str(n) for n in trans_names[mask]]

    seen: set[str] = set()
    selected_original: list[str] = []
    for name in selected_transformed:
        orig = map_transformed_feature_to_original(name)
        if orig not in seen:
            seen.add(orig)
            selected_original.append(orig)
    return selected_transformed, selected_original


def run_hyperparameter_tuning(
    X_train: pd.DataFrame,
    X_test: pd.DataFrame,
    y_train: pd.Series,
    y_test: pd.Series,
    cv: StratifiedKFold,
    scoring: dict[str, Any],
) -> tuple[dict[str, Any], dict[str, Pipeline]]:
    """Tune LR, DT, SVM, and Bagging(DT) with GridSearchCV strictly on training folds."""
    configs: dict[str, dict[str, Any]] = {
        "Tuned_LR": {
            "display_name": "Tuned Logistic Regression",
            "base_model": "LR",
            "scale_numeric": True,
            "complexity_rank": 1,
            "estimator": LogisticRegression(max_iter=1500, random_state=RANDOM_STATE),
            "param_grid": {
                "preprocessor__num__imputer": [SimpleImputer(strategy="median"), KNNImputer(n_neighbors=5)],
                "selector__k": [6, 10, 14, "all"],
                "clf__C": [0.1, 0.5, 1.0, 5.0, 10.0],
            },
        },
        "Tuned_DT": {
            "display_name": "Tuned Decision Tree",
            "base_model": "DT",
            "scale_numeric": False,
            "complexity_rank": 2,
            "estimator": DecisionTreeClassifier(random_state=RANDOM_STATE),
            "param_grid": {
                "preprocessor__num__imputer": [SimpleImputer(strategy="median"), KNNImputer(n_neighbors=5)],
                "selector__k": [6, 10, 14, "all"],
                "clf__criterion": ["gini", "entropy"],
                "clf__max_depth": [3, 5, 7, None],
                "clf__min_samples_leaf": [1, 2, 4],
            },
        },
        "Tuned_SVM": {
            "display_name": "Tuned SVM",
            "base_model": "SVM",
            "scale_numeric": True,
            "complexity_rank": 3,
            "estimator": CalibratedClassifierCV(
                estimator=SVC(random_state=RANDOM_STATE),
                cv=5,
                ensemble=False,
            ),
            "param_grid": {
                "preprocessor__num__imputer": [SimpleImputer(strategy="median"), KNNImputer(n_neighbors=5)],
                "selector__k": [6, 10, 14, "all"],
                "clf__estimator__kernel": ["rbf", "linear"],
                "clf__estimator__C": [0.5, 1.0, 5.0, 10.0],
            },
        },
        "Tuned_Bagging_DT": {
            "display_name": "Tuned Bagging (DT)",
            "base_model": "Bagging_DT",
            "scale_numeric": False,
            "complexity_rank": 4,
            "estimator": BaggingClassifier(
                estimator=DecisionTreeClassifier(random_state=RANDOM_STATE),
                random_state=RANDOM_STATE,
            ),
            "param_grid": {
                "preprocessor__num__imputer": [SimpleImputer(strategy="median"), KNNImputer(n_neighbors=5)],
                "selector__k": [10, 14, "all"],
                "clf__n_estimators": [50, 100],
                "clf__max_samples": [0.8, 1.0],
                "clf__estimator__max_depth": [5, None],
            },
        },
    }

    tuned_results: dict[str, Any] = {}
    fitted_pipes: dict[str, Pipeline] = {}

    for key, cfg in configs.items():
        logger.info("Running GridSearchCV for %s...", key)
        with tempfile.TemporaryDirectory() as cache_dir:
            pipe = Pipeline(
                [
                    ("preprocessor", build_preprocessor("median", scale_numeric=cfg["scale_numeric"])),
                    ("selector", SelectKBest(score_func=mi_score_func, k="all")),
                    ("clf", cfg["estimator"]),
                ],
                memory=cache_dir,
            )
            grid = GridSearchCV(
                estimator=pipe,
                param_grid=cfg["param_grid"],
                scoring="roc_auc",
                cv=cv,
                refit=True,
                n_jobs=1,
            )
            grid.fit(X_train, y_train)
            best_pipe: Pipeline = grid.best_estimator_
            # Detach temporary joblib cache before CV re-evaluation and model serialization
            best_pipe.set_params(memory=None)
            best_score = float(grid.best_score_)
            raw_best_params = dict(grid.best_params_)
        fitted_pipes[key] = best_pipe

        # Exact CV metrics across all metrics for the selected best hyperparameter set
        cv_out = cross_validate(best_pipe, X_train, y_train, cv=cv, scoring=scoring, n_jobs=1)
        cv_summary = _summarize_cv(cv_out)

        # Evaluate on untouched 20% holdout test set
        y_pred = best_pipe.predict(X_test)
        y_proba = best_pipe.predict_proba(X_test)[:, 1]
        holdout_metrics = compute_clinical_metrics(y_test, y_pred, y_proba)

        selected_transformed, selected_original = _extract_selected_features(best_pipe)
        imputer_obj = best_pipe.named_steps["preprocessor"].named_transformers_["num"].named_steps["imputer"]
        imputer_name = imputer_obj.__class__.__name__

        # Clean readable best params dict
        clean_params = _serialize_params(raw_best_params)
        clean_params["preprocessor__num__imputer"] = imputer_name

        tuned_results[key] = {
            "key": key,
            "display_name": cfg["display_name"],
            "base_model": cfg["base_model"],
            "complexity_rank": cfg["complexity_rank"],
            "best_grid_roc_auc": round(best_score, 4),
            "best_params": clean_params,
            "imputer_used": imputer_name,
            "selector_k": str(clean_params.get("selector__k", "all")),
            "selected_transformed_count": len(selected_transformed),
            "selected_transformed_features": selected_transformed,
            "selected_original_features": selected_original,
            "cv_train": cv_summary,
            "holdout_test": holdout_metrics,
        }
        logger.info(
            "  %s -> CV AUC=%.4f | CV Acc=%.2f%% | Holdout Acc=%.2f%% | Holdout AUC=%.4f | k=%s (%s)",
            key,
            cv_summary["roc_auc_mean"],
            cv_summary["accuracy_pct_mean"],
            holdout_metrics["accuracy_pct"],
            holdout_metrics["roc_auc"],
            tuned_results[key]["selector_k"],
            imputer_name,
        )

    return tuned_results, fitted_pipes


def plot_roc_curves(
    baseline_results: dict[str, Any],
    tuned_results: dict[str, Any],
    best_model_key: str,
) -> None:
    """Plot overlaid holdout ROC curves comparing baseline models and best improved model."""
    curves: list[tuple[str, dict[str, Any], str, str, float]] = [
        ("Baseline LR", baseline_results["models"]["LR"]["holdout_test"]["roc_curve"], "#3B82F6", "--", 1.8),
        ("Baseline DT", baseline_results["models"]["DT"]["holdout_test"]["roc_curve"], "#D97706", "-.", 1.8),
        ("Baseline SVM", baseline_results["models"]["SVM"]["holdout_test"]["roc_curve"], "#6366F1", ":", 2.0),
        ("Baseline Bagging(DT)", baseline_results["models"]["Bagging_DT"]["holdout_test"]["roc_curve"], "#64748B", "--", 1.9),
        (
            f"Best Improved: {tuned_results[best_model_key]['display_name']}",
            tuned_results[best_model_key]["holdout_test"]["roc_curve"],
            "#0D9488",
            "-",
            2.7,
        ),
    ]

    plt.rcParams.update({"font.family": "DejaVu Sans", "axes.edgecolor": "#CBD5E1"})
    fig, ax = plt.subplots(figsize=(8.6, 6.4), dpi=300)
    fig.patch.set_facecolor("white")
    ax.set_facecolor("#FFFFFF")

    ax.plot([0, 1], [0, 1], color="#CBD5E1", linestyle="--", linewidth=1.1, label="Random Chance (AUC = 0.5000)")

    for label, roc_dict, color, ls, lw in curves:
        ax.plot(
            roc_dict["fpr"],
            roc_dict["tpr"],
            label=f"{label} (AUC = {roc_dict['auc']:.4f})",
            color=color,
            linestyle=ls,
            linewidth=lw,
            alpha=0.95,
        )

    ax.set_xlim(-0.02, 1.02)
    ax.set_ylim(-0.02, 1.03)
    ax.set_xlabel("False Positive Rate (1 − Specificity)", fontsize=10.5, fontweight="bold", color="#0F172A")
    ax.set_ylabel("True Positive Rate (Sensitivity / Recall)", fontsize=10.5, fontweight="bold", color="#0F172A")
    ax.set_title(
        "Holdout Test ROC Curves: Baseline vs. Best Improved Model (n = 80)",
        fontsize=12.0,
        fontweight="bold",
        color="#0F172A",
        pad=12,
    )
    ax.grid(linestyle="--", linewidth=0.6, color="#E2E8F0")
    ax.set_axisbelow(True)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.legend(loc="lower right", frameon=True, facecolor="#F8FAFC", edgecolor="#E2E8F0", fontsize=8.8)

    # Subtle zoomed inset near upper-left corner so overlapping curves near (0,1) remain legible
    inset = ax.inset_axes([0.38, 0.34, 0.36, 0.36])
    inset.set_facecolor("#F8FAFC")
    for _, roc_dict, color, ls, lw in curves:
        inset.plot(roc_dict["fpr"], roc_dict["tpr"], color=color, linestyle=ls, linewidth=lw * 0.9, alpha=0.95)
    inset.set_xlim(-0.01, 0.22)
    inset.set_ylim(0.78, 1.02)
    inset.set_title("Zoom: Top-Left Region", fontsize=7.8, color="#334155")
    inset.tick_params(labelsize=7)
    inset.grid(linestyle=":", linewidth=0.5, color="#CBD5E1")
    ax.indicate_inset_zoom(inset, edgecolor="#94A3B8", linewidth=0.8)

    plt.tight_layout()
    out_path = FIGURES_DIR / "roc_curves.png"
    fig.savefig(out_path, dpi=300, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    logger.info("Saved ROC curves plot to %s", out_path)


def plot_confusion_matrices(
    baseline_results: dict[str, Any],
    tuned_results: dict[str, Any],
    best_model_key: str,
) -> None:
    """Plot side-by-side holdout confusion matrices for key baseline and best improved models."""
    panels = [
        ("Baseline LR", baseline_results["models"]["LR"]["holdout_test"]["confusion_matrix"]),
        ("Baseline DT", baseline_results["models"]["DT"]["holdout_test"]["confusion_matrix"]),
        ("Baseline Bagging (DT)", baseline_results["models"]["Bagging_DT"]["holdout_test"]["confusion_matrix"]),
        (
            f"Best: {tuned_results[best_model_key]['display_name']}",
            tuned_results[best_model_key]["holdout_test"]["confusion_matrix"],
        ),
    ]

    plt.rcParams.update({"font.family": "DejaVu Sans"})
    fig, axes = plt.subplots(2, 2, figsize=(10.0, 8.3), dpi=300)
    fig.patch.set_facecolor("white")

    for ax, (title, cm_info) in zip(axes.ravel(), panels):
        mat = np.array(cm_info["matrix"], dtype=int)
        # Reorder visual emphasis with teal shading
        ax.imshow(mat, cmap="YlGnBu", vmin=0, vmax=max(50, int(mat.max())))
        cell_labels = [["TN", "FP"], ["FN", "TP"]]
        thresh = max(50, int(mat.max())) * 0.52
        for r in range(2):
            for c in range(2):
                val = mat[r, c]
                txt_color = "white" if val > thresh else "#0F172A"
                ax.text(
                    c,
                    r,
                    f"{cell_labels[r][c]}\n{val}",
                    ha="center",
                    va="center",
                    fontsize=12.5,
                    fontweight="bold",
                    color=txt_color,
                )

        acc_pct = (cm_info["tp"] + cm_info["tn"]) / mat.sum() * 100.0
        rec_pct = cm_info["tp"] / max(1, (cm_info["tp"] + cm_info["fn"])) * 100.0
        ax.set_title(f"{title}\nAcc: {acc_pct:.2f}% | Recall(CKD): {rec_pct:.1f}%", fontsize=10.5, fontweight="bold", color="#0F172A", pad=9)
        ax.set_xticks([0, 1])
        ax.set_xticklabels(["Pred: NOT_CKD (0)", "Pred: CKD (1)"], fontsize=9, color="#1E293B")
        ax.set_yticks([0, 1])
        ax.set_yticklabels(["True: NOT_CKD (0)", "True: CKD (1)"], fontsize=9, color="#1E293B")
        for spine in ax.spines.values():
            spine.set_edgecolor("#CBD5E1")
            spine.set_linewidth(1.0)

    fig.suptitle(
        "Holdout Test Confusion Matrices (n = 80: 50 CKD, 30 NOT_CKD)",
        fontsize=12.8,
        fontweight="bold",
        color="#0F172A",
        y=0.99,
    )
    plt.tight_layout(rect=[0, 0, 1, 0.95])
    out_path = FIGURES_DIR / "confusion_matrices.png"
    fig.savefig(out_path, dpi=300, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    logger.info("Saved confusion matrices plot to %s", out_path)


def _build_and_verify_presets(
    best_pipe: Pipeline,
    defaults: dict[str, Any],
) -> list[dict[str, Any]]:
    """Define 3 clinically realistic preset patient profiles and verify model outputs."""
    candidates: list[dict[str, Any]] = [
        {
            "id": "high_risk",
            "label_fa": "بیمار پرخطر CKD",
            "description_fa": "پروفایل آزمایشگاهی تیپیک بیماری مزمن کلیه (کم‌خونی، کراتینین بالا، پروتئینوری و پرفشاری خون).",
            "values": {
                "hemo": 9.2,
                "sc": 5.4,
                "sg": 1.010,
                "al": 3,
                "pcv": 28,
                "bgr": 215,
                "bu": 108,
                "htn": "yes",
                "dm": "yes",
                "rbc": "abnormal",
                "pe": "yes",
                "ane": "yes",
            },
        },
        {
            "id": "healthy",
            "label_fa": "فرد سالم",
            "description_fa": "شاخص‌های آزمایشگاهی در محدوده کاملاً طبیعی بدون سابقه فشار خون یا دیابت.",
            "values": {
                "hemo": 15.6,
                "sc": 0.9,
                "sg": 1.020,
                "al": 0,
                "pcv": 46,
                "bgr": 102,
                "bu": 28,
                "htn": "no",
                "dm": "no",
                "rbc": "normal",
                "pe": "no",
                "ane": "no",
            },
        },
        {
            "id": "borderline",
            "label_fa": "مورد مرزی / نیازمند بررسی",
            "description_fa": "بیمار دارای دیابت و شاخص‌های لب‌مرزی (اوره و قند خون نزدیک سقف طبیعی) با عملکرد کلیوی ظاهراً حفظ‌شده.",
            "values": {
                "hemo": 14.8,
                "sc": 1.2,
                "sg": 1.020,
                "al": 0,
                "pcv": 43,
                "bgr": 135,
                "bu": 44,
                "htn": "no",
                "dm": "yes",
                "rbc": "normal",
                "pe": "no",
                "ane": "no",
            },
        },
    ]

    for preset in candidates:
        row = dict(defaults)
        row.update(preset["values"])
        frame = pd.DataFrame([row])[ALL_FEATURE_COLS]
        prob = float(best_pipe.predict_proba(frame)[0, 1])
        pred = int(best_pipe.predict(frame)[0])
        preset["expected_probability"] = round(prob, 4)
        preset["expected_prediction"] = pred
        logger.info("Preset %-10s -> pred=%d, ckd_prob=%.4f", preset["id"], pred, prob)

    return candidates


def run_improved_pipeline() -> dict[str, Any]:
    """Execute the improved modeling pipeline and persist metrics, figures, and best model."""
    ensure_project_dirs()
    df = load_or_prepare_clean_data(force_rebuild=False)
    X_train, X_test, y_train, y_test = get_train_test_split(df)
    cv = get_cv_splitter()

    scoring = {
        "accuracy": "accuracy",
        "precision": "precision",
        "recall": "recall",
        "specificity": make_scorer(recall_score, pos_label=0, zero_division=0),
        "f1": "f1",
        "roc_auc": "roc_auc",
    }

    # 1. Feature importance & interpretability (training set only)
    fi_data = compute_feature_importance(X_train, y_train, cv)
    fi_path = METRICS_DIR / "feature_importance.json"
    fi_path.write_text(json.dumps(fi_data, ensure_ascii=False, indent=2), encoding="utf-8")
    plot_feature_importance(fi_data)

    # 2. Feature selection (SelectKBest MI) & imputation ablation (strictly inside CV)
    ablation = run_feature_selection_ablation(X_train, y_train, cv, scoring)

    # 3. Hyperparameter tuning via GridSearchCV on training split
    tuned_results, fitted_pipes = run_hyperparameter_tuning(X_train, X_test, y_train, y_test, cv, scoring)

    # Select winning model strictly by CV ROC-AUC, CV Accuracy, CV Recall, then lower complexity
    best_key = max(
        tuned_results.keys(),
        key=lambda k: (
            tuned_results[k]["cv_train"]["roc_auc_mean"],
            tuned_results[k]["cv_train"]["accuracy_mean"],
            tuned_results[k]["cv_train"]["recall_mean"],
            -tuned_results[k]["complexity_rank"],
        ),
    )
    best_info = tuned_results[best_key]
    best_pipe = fitted_pipes[best_key]
    logger.info(
        "Selected Best Model: %s (CV AUC=%.4f, CV Acc=%.2f%%, Holdout Acc=%.2f%%, Holdout Recall=%.4f)",
        best_key,
        best_info["cv_train"]["roc_auc_mean"],
        best_info["cv_train"]["accuracy_pct_mean"],
        best_info["holdout_test"]["accuracy_pct"],
        best_info["holdout_test"]["recall"],
    )

    # Training-set defaults (medians for numeric, modes for categorical) for safe live inference
    train_medians: dict[str, float] = {
        col: round(float(X_train[col].median()), 4) for col in NUMERIC_COLS
    }
    train_modes: dict[str, str] = {
        col: str(X_train[col].mode(dropna=True).iloc[0]) for col in CATEGORICAL_COLS
    }
    defaults_all: dict[str, Any] = {**train_medians, **train_modes}
    presets = _build_and_verify_presets(best_pipe, defaults_all)

    # Save winning pipeline
    model_path = MODELS_DIR / "best_ckd_model.joblib"
    joblib.dump(best_pipe, model_path)
    logger.info("Saved best pipeline to %s", model_path)

    # Save model metadata
    metadata: dict[str, Any] = {
        "best_model_key": best_key,
        "best_model_name": best_info["display_name"],
        "best_params": best_info["best_params"],
        "selector_k": best_info["selector_k"],
        "imputer_used": best_info["imputer_used"],
        "selected_features": best_info["selected_original_features"],
        "selected_transformed_features": best_info["selected_transformed_features"],
        "all_features": ALL_FEATURE_COLS,
        "numeric_cols": NUMERIC_COLS,
        "categorical_cols": CATEGORICAL_COLS,
        "web_form_fields": WEB_FORM_FIELDS,
        "train_medians": train_medians,
        "train_modes": train_modes,
        "feature_metadata": FEATURE_METADATA,
        "presets": presets,
        "cv_metrics": best_info["cv_train"],
        "holdout_metrics": best_info["holdout_test"],
        "pos_label": POS_LABEL,
        "random_state": RANDOM_STATE,
    }
    meta_path = MODELS_DIR / "model_metadata.json"
    meta_path.write_text(json.dumps(metadata, ensure_ascii=False, indent=2), encoding="utf-8")
    logger.info("Saved model metadata to %s", meta_path)

    # Save improved results JSON
    improved_out: dict[str, Any] = {
        "protocol": {
            "random_state": RANDOM_STATE,
            "test_size": TEST_SIZE,
            "cv_folds": CV_FOLDS,
            "selection_criterion": "CV ROC-AUC -> CV Accuracy -> CV Recall -> Lower Complexity (train split only)",
            "id_dropped": True,
            "gridsearch_scoring": "roc_auc",
        },
        "best_model_key": best_key,
        "best_model_name": best_info["display_name"],
        "ablation_feature_selection": ablation,
        "tuned_models": tuned_results,
    }
    imp_path = METRICS_DIR / "improved_results.json"
    imp_path.write_text(json.dumps(improved_out, ensure_ascii=False, indent=2), encoding="utf-8")
    logger.info("Saved improved results JSON to %s", imp_path)

    # Plot ROC curves and confusion matrices comparing baseline vs best improved model
    baseline_results_path = METRICS_DIR / "baseline_results.json"
    baseline_results = json.loads(baseline_results_path.read_text(encoding="utf-8"))
    plot_roc_curves(baseline_results, tuned_results, best_key)
    plot_confusion_matrices(baseline_results, tuned_results, best_key)

    return improved_out


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
    out = run_improved_pipeline()
    print("=== Improved Pipeline Complete ===")
    print(f"Best Model Selected: {out['best_model_key']} ({out['best_model_name']})")
    print(f"{'Model':<18} {'Imputer':<14} {'k':<5} {'CV Acc%':>14} {'CV AUC':>8} {'HO Acc%':>9} {'HO Rec':>8} {'HO Spec':>8} {'HO F1':>8} {'HO AUC':>8}")
    print("-" * 106)
    for k, m in out["tuned_models"].items():
        ct = m["cv_train"]
        ho = m["holdout_test"]
        print(
            f"{k:<18} {m['imputer_used']:<14} {m['selector_k']:<5} "
            f"{ct['accuracy_pct_mean']:>6.2f}±{ct['accuracy_pct_std']:<6.2f} "
            f"{ct['roc_auc_mean']:>8.4f} {ho['accuracy_pct']:>8.2f}% "
            f"{ho['recall']:>8.4f} {ho['specificity']:>8.4f} {ho['f1']:>8.4f} {ho['roc_auc']:>8.4f}"
        )


if __name__ == "__main__":
    main()
