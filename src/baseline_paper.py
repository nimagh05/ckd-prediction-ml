"""Leak-free reproduction of Pal (2023) base classifiers and Bagging ensembles."""

from __future__ import annotations

import json
import logging
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from sklearn.calibration import CalibratedClassifierCV
from sklearn.ensemble import BaggingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import make_scorer, recall_score
from sklearn.model_selection import cross_validate
from sklearn.pipeline import Pipeline
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier

from src.config import (
    CV_FOLDS,
    FIGURES_DIR,
    METRICS_DIR,
    PAPER_FIG2_APPROX,
    PAPER_TABLE_3_BASE,
    PAPER_TABLE_4_BAGGING,
    POS_LABEL,
    RANDOM_STATE,
    TEST_SIZE,
    ensure_project_dirs,
)
from src.data_loader import load_or_prepare_clean_data
from src.preprocessing import (
    build_preprocessor,
    compute_clinical_metrics,
    get_cv_splitter,
    get_train_test_split,
    split_features_target,
)

logger = logging.getLogger(__name__)


def build_baseline_models() -> dict[str, dict[str, Any]]:
    """Construct the exact 6 pipelines matching Pal (2023): LR, DT, SVM and Bagging variants."""
    specs: dict[str, dict[str, Any]] = {
        "LR": {
            "display_name": "Logistic Regression (LR)",
            "group": "base",
            "base_model": "LR",
            "scale_numeric": True,
            "estimator": LogisticRegression(max_iter=1000, random_state=RANDOM_STATE),
        },
        "DT": {
            "display_name": "Decision Tree (DT)",
            "group": "base",
            "base_model": "DT",
            "scale_numeric": False,
            "estimator": DecisionTreeClassifier(random_state=RANDOM_STATE),
        },
        "SVM": {
            "display_name": "Support Vector Machine (SVM)",
            "group": "base",
            "base_model": "SVM",
            "scale_numeric": True,
            "estimator": CalibratedClassifierCV(
                estimator=SVC(kernel="rbf", random_state=RANDOM_STATE),
                cv=5,
                ensemble=False,
            ),
        },
        "Bagging_LR": {
            "display_name": "Bagging (LR)",
            "group": "bagging",
            "base_model": "LR",
            "scale_numeric": True,
            "estimator": BaggingClassifier(
                estimator=LogisticRegression(max_iter=1000, random_state=RANDOM_STATE),
                n_estimators=50,
                random_state=RANDOM_STATE,
            ),
        },
        "Bagging_DT": {
            "display_name": "Bagging (DT)",
            "group": "bagging",
            "base_model": "DT",
            "scale_numeric": False,
            "estimator": BaggingClassifier(
                estimator=DecisionTreeClassifier(random_state=RANDOM_STATE),
                n_estimators=50,
                random_state=RANDOM_STATE,
            ),
        },
        "Bagging_SVM": {
            "display_name": "Bagging (SVM)",
            "group": "bagging",
            "base_model": "SVM",
            "scale_numeric": True,
            "estimator": BaggingClassifier(
                estimator=CalibratedClassifierCV(
                    estimator=SVC(kernel="rbf", random_state=RANDOM_STATE),
                    cv=5,
                    ensemble=False,
                ),
                n_estimators=50,
                random_state=RANDOM_STATE,
            ),
        },
    }

    for cfg in specs.values():
        cfg["pipeline"] = Pipeline(
            steps=[
                ("preprocessor", build_preprocessor(numeric_imputer="median", scale_numeric=cfg["scale_numeric"])),
                ("clf", cfg["estimator"]),
            ]
        )
    return specs


def _summarize_cv(cv_out: dict[str, np.ndarray]) -> dict[str, Any]:
    acc_folds = [round(float(x), 4) for x in cv_out["test_accuracy"]]
    acc_pct_folds = [round(float(x) * 100.0, 2) for x in cv_out["test_accuracy"]]
    return {
        "accuracy_folds": acc_folds,
        "accuracy_pct_folds": acc_pct_folds,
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


def plot_fig2_base_boxplot(results: dict[str, Any]) -> None:
    """Reproduce Paper Fig. 2 style boxplot comparing 10-fold CV accuracy for LR, DT, SVM."""
    base_keys = ["LR", "DT", "SVM"]
    fold_data = [results["models"][k]["cv_train"]["accuracy_folds"] for k in base_keys]
    labels = ["Logistic Regression\n(LR)", "Decision Tree\n(DT)", "Support Vector Machine\n(SVM)"]
    colors = ["#3B82F6", "#0D9488", "#6366F1"]

    plt.rcParams.update({"font.family": "DejaVu Sans", "axes.edgecolor": "#CBD5E1"})
    fig, ax = plt.subplots(figsize=(8.8, 5.8), dpi=300)
    fig.patch.set_facecolor("white")
    ax.set_facecolor("#FFFFFF")

    bp = ax.boxplot(
        fold_data,
        patch_artist=True,
        widths=0.46,
        medianprops={"color": "#0F172A", "linewidth": 2.2},
        whiskerprops={"color": "#475569", "linewidth": 1.3},
        capprops={"color": "#475569", "linewidth": 1.3},
        flierprops={"marker": "o", "markerfacecolor": "#E11D48", "markeredgecolor": "#E11D48", "markersize": 5.5},
    )

    for patch, color in zip(bp["boxes"], colors):
        patch.set_facecolor(color)
        patch.set_alpha(0.32)
        patch.set_edgecolor(color)
        patch.set_linewidth(1.8)

    # Overlay individual fold points (deterministic slight jitter)
    rng = np.random.default_rng(RANDOM_STATE)
    for idx, (vals, color) in enumerate(zip(fold_data, colors), start=1):
        jitter = rng.uniform(-0.09, 0.09, size=len(vals))
        ax.scatter(
            np.full(len(vals), idx) + jitter,
            vals,
            color=color,
            edgecolor="white",
            linewidth=0.6,
            s=42,
            alpha=0.88,
            zorder=4,
        )

    # Reference diamond markers for approximate Pal (2023) Fig. 2 medians
    paper_medians = [PAPER_FIG2_APPROX[k]["median"] for k in base_keys]
    ax.scatter(
        [1, 2, 3],
        paper_medians,
        marker="D",
        s=72,
        facecolor="#D97706",
        edgecolor="#0F172A",
        linewidth=0.9,
        zorder=5,
        label="Pal (2023) Fig. 2 Approx. Median",
    )

    # Mean labels above boxes
    min_val = min(min(v) for v in fold_data + [[m] for m in paper_medians])
    y_low = max(0.82, np.floor((min_val - 0.025) * 50) / 50)
    y_high = 1.015
    ax.set_ylim(y_low, y_high)

    for idx, key in enumerate(base_keys, start=1):
        cv_mean = results["models"][key]["cv_train"]["accuracy_mean"]
        cv_std = results["models"][key]["cv_train"]["accuracy_std"]
        ax.text(
            idx,
            y_low + 0.006,
            f"Mean: {cv_mean*100:.2f}% ± {cv_std*100:.2f}%",
            ha="center",
            va="bottom",
            fontsize=8.3,
            color="#0F172A",
            bbox={"boxstyle": "round,pad=0.25", "facecolor": "#F8FAFC", "edgecolor": "#E2E8F0"},
        )

    ax.set_xticks([1, 2, 3])
    ax.set_xticklabels(labels, fontsize=9.8, color="#0F172A", fontweight="normal")
    ax.set_ylabel("10-Fold Stratified CV Accuracy", fontsize=10.5, color="#0F172A", fontweight="bold")
    ax.set_title(
        "Reproduction of Paper Fig. 2: Base Classifiers 10-Fold CV Accuracy\n(Leak-Free Training Split, n = 320, id Dropped)",
        fontsize=11.8,
        color="#0F172A",
        fontweight="bold",
        pad=12,
    )
    ax.grid(axis="y", linestyle="--", linewidth=0.6, color="#E2E8F0")
    ax.set_axisbelow(True)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.legend(loc="lower left", bbox_to_anchor=(0.01, 0.12), frameon=True, facecolor="#FFFBEB", edgecolor="#FDE68A", fontsize=8.5)

    plt.tight_layout()
    out_path = FIGURES_DIR / "fig2_base_boxplot.png"
    fig.savefig(out_path, dpi=300, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    logger.info("Saved Fig. 2 boxplot to %s", out_path)


def plot_baseline_vs_bagging(results: dict[str, Any]) -> None:
    """Plot grouped bars comparing Pal (2023) Tables 3 & 4 vs our leak-free CV and holdout accuracies."""
    order = ["LR", "DT", "SVM", "Bagging_LR", "Bagging_DT", "Bagging_SVM"]
    x_labels = ["LR", "DT", "SVM", "Bagging\n(LR)", "Bagging\n(DT)", "Bagging\n(SVM)"]

    paper_lookup: dict[str, float] = {}
    for row in PAPER_TABLE_3_BASE:
        paper_lookup[row["model"]] = row["accuracy_pct"]
    for row in PAPER_TABLE_4_BAGGING:
        paper_lookup[row["model"]] = row["accuracy_pct"]

    paper_vals = [paper_lookup[k] for k in order]
    cv_vals = [results["models"][k]["cv_train"]["accuracy_pct_mean"] for k in order]
    holdout_vals = [results["models"][k]["holdout_test"]["accuracy_pct"] for k in order]

    x = np.arange(len(order))
    width = 0.25

    plt.rcParams.update({"font.family": "DejaVu Sans", "axes.edgecolor": "#CBD5E1"})
    fig, ax = plt.subplots(figsize=(10.6, 5.9), dpi=300)
    fig.patch.set_facecolor("white")
    ax.set_facecolor("#FFFFFF")

    b1 = ax.bar(x - width, paper_vals, width, label="Pal (2023) Reported (Tables 3–4)", color="#94A3B8", edgecolor="white")
    b2 = ax.bar(x, cv_vals, width, label="Ours: 10-Fold CV on Train (n=320)", color="#0D9488", edgecolor="white")
    b3 = ax.bar(x + width, holdout_vals, width, label="Ours: 20% Holdout Test (n=80)", color="#0F172A", edgecolor="white")

    for bars in (b1, b2, b3):
        for bar in bars:
            h = bar.get_height()
            ax.text(
                bar.get_x() + bar.get_width() / 2,
                h + 0.22,
                f"{h:.2f}",
                ha="center",
                va="bottom",
                fontsize=7.3,
                color="#1E293B",
                rotation=0,
            )

    min_bar = min(paper_vals + cv_vals + holdout_vals)
    ax.set_ylim(max(80, np.floor(min_bar - 3)), 102.5)
    ax.set_xticks(x)
    ax.set_xticklabels(x_labels, fontsize=9.8, color="#0F172A", fontweight="normal")
    ax.set_ylabel("Accuracy (%)", fontsize=10.5, color="#0F172A", fontweight="bold")
    ax.axvline(2.5, color="#CBD5E1", linestyle=":", linewidth=1.2)
    ax.grid(axis="y", linestyle="--", linewidth=0.6, color="#E2E8F0")
    ax.set_axisbelow(True)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)
    ax.legend(
        loc="upper center",
        bbox_to_anchor=(0.5, 1.09),
        ncol=3,
        frameon=True,
        facecolor="#F8FAFC",
        edgecolor="#E2E8F0",
        fontsize=8.6,
    )

    ax.set_title(
        "Base Classifiers vs. Bagging Ensembles: Pal (2023) vs. Leak-Free Reproduction",
        fontsize=12.2,
        color="#0F172A",
        fontweight="bold",
        pad=34,
    )

    plt.tight_layout()
    out_path = FIGURES_DIR / "baseline_vs_bagging.png"
    fig.savefig(out_path, dpi=300, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    logger.info("Saved baseline vs bagging chart to %s", out_path)


def run_baseline() -> dict[str, Any]:
    """Execute baseline reproduction and persist metrics JSON and figures."""
    ensure_project_dirs()
    df = load_or_prepare_clean_data(force_rebuild=False)
    X_all, y_all = split_features_target(df)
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

    specs = build_baseline_models()
    models_out: dict[str, Any] = {}

    for key, cfg in specs.items():
        logger.info("Evaluating baseline model: %s", key)
        pipe = cfg["pipeline"]

        # 1. Strict 10-Fold Stratified CV on 80% training set
        cv_train_raw = cross_validate(
            pipe,
            X_train,
            y_train,
            cv=cv,
            scoring=scoring,
            return_train_score=False,
            n_jobs=1,
        )
        cv_train_summary = _summarize_cv(cv_train_raw)

        # 2. Supplemental full-dataset 10-fold CV (still leak-free inside Pipeline)
        #    for transparent comparison with paper Fig. 2 without leaking into holdout selection
        cv_full_raw = cross_validate(
            pipe,
            X_all,
            y_all,
            cv=cv,
            scoring=scoring,
            return_train_score=False,
            n_jobs=1,
        )
        cv_full_summary = _summarize_cv(cv_full_raw)

        # 3. Untouched 20% holdout test evaluation
        pipe.fit(X_train, y_train)
        y_pred = pipe.predict(X_test)
        y_proba = pipe.predict_proba(X_test)[:, 1]
        holdout_metrics = compute_clinical_metrics(y_test, y_pred, y_proba)

        models_out[key] = {
            "key": key,
            "display_name": cfg["display_name"],
            "group": cfg["group"],
            "base_model": cfg["base_model"],
            "scaled_numeric": cfg["scale_numeric"],
            "cv_train": cv_train_summary,
            "cv_full_reference": cv_full_summary,
            "holdout_test": holdout_metrics,
        }

    results: dict[str, Any] = {
        "protocol": {
            "random_state": RANDOM_STATE,
            "test_size": TEST_SIZE,
            "cv_folds": CV_FOLDS,
            "n_total": int(len(df)),
            "n_train": int(len(X_train)),
            "n_test": int(len(X_test)),
            "pos_label": POS_LABEL,
            "pos_label_meaning": "ckd (diseased)",
            "id_dropped": True,
            "bagging_n_estimators": 50,
            "preprocessing": {
                "numeric": "SimpleImputer(strategy='median') + StandardScaler (for LR/SVM)",
                "categorical": "SimpleImputer(strategy='most_frequent') + OneHotEncoder(handle_unknown='ignore')",
            },
        },
        "paper_reference": {
            "table_3_base": PAPER_TABLE_3_BASE,
            "table_4_bagging": PAPER_TABLE_4_BAGGING,
            "fig_2_approx": PAPER_FIG2_APPROX,
        },
        "models": models_out,
    }

    out_json = METRICS_DIR / "baseline_results.json"
    out_json.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    logger.info("Saved baseline results JSON to %s", out_json)

    plot_fig2_base_boxplot(results)
    plot_baseline_vs_bagging(results)
    return results


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
    results = run_baseline()
    print("=== Baseline Reproduction Complete ===")
    print(f"{'Model':<14} {'CV(Train) Acc%':>16} {'CV(Full) Acc%':>15} {'Holdout Acc%':>14} {'Recall':>8} {'Spec':>8} {'F1':>8} {'AUC':>8}")
    print("-" * 88)
    for key, m in results["models"].items():
        ct = m["cv_train"]
        cf = m["cv_full_reference"]
        ho = m["holdout_test"]
        print(
            f"{key:<14} {ct['accuracy_pct_mean']:>7.2f}±{ct['accuracy_pct_std']:<6.2f} "
            f"{cf['accuracy_pct_mean']:>7.2f}±{cf['accuracy_pct_std']:<5.2f} "
            f"{ho['accuracy_pct']:>13.2f}% "
            f"{ho['recall']:>8.4f} {ho['specificity']:>8.4f} {ho['f1']:>8.4f} {ho['roc_auc']:>8.4f}"
        )


if __name__ == "__main__":
    main()
