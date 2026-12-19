"""Exploratory Data Analysis (EDA) and missing-value visualization for UCI CKD."""

from __future__ import annotations

import json
import logging
from typing import Any

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd

from src.config import (
    ALL_FEATURE_COLS,
    CATEGORICAL_COLS,
    CLEANING_REPORT_PATH,
    FEATURE_METADATA,
    FIGURES_DIR,
    METRICS_DIR,
    NUMERIC_COLS,
    TARGET_COL,
    ensure_project_dirs,
)
from src.data_loader import load_or_prepare_clean_data

logger = logging.getLogger(__name__)


def _round_float(val: Any, digits: int = 4) -> float | None:
    if val is None or pd.isna(val):
        return None
    f = float(val)
    return None if not np.isfinite(f) else round(f, digits)


def compute_eda_summary(df: pd.DataFrame) -> dict[str, Any]:
    """Compute comprehensive EDA summary statistics for the cleaned CKD dataset."""
    n_rows = int(len(df))
    ckd_mask = df[TARGET_COL] == 1
    notckd_mask = df[TARGET_COL] == 0

    missing_items: list[dict[str, Any]] = []
    for col in ALL_FEATURE_COLS:
        miss_total = int(df[col].isna().sum())
        miss_ckd = int(df.loc[ckd_mask, col].isna().sum())
        miss_notckd = int(df.loc[notckd_mask, col].isna().sum())
        meta = FEATURE_METADATA[col]
        missing_items.append(
            {
                "column": col,
                "name_en": meta["name_en"],
                "name_fa": meta["name_fa"],
                "kind": "numeric" if col in NUMERIC_COLS else "categorical",
                "missing_count": miss_total,
                "missing_pct": round((miss_total / n_rows) * 100.0, 2),
                "missing_ckd_count": miss_ckd,
                "missing_ckd_pct": round((miss_ckd / int(ckd_mask.sum())) * 100.0, 2),
                "missing_notckd_count": miss_notckd,
                "missing_notckd_pct": round((miss_notckd / int(notckd_mask.sum())) * 100.0, 2),
            }
        )
    missing_items.sort(key=lambda item: (-item["missing_pct"], item["column"]))

    numeric_stats: dict[str, dict[str, Any]] = {}
    for col in NUMERIC_COLS:
        s = df[col]
        numeric_stats[col] = {
            "count": int(s.notna().sum()),
            "missing": int(s.isna().sum()),
            "mean": _round_float(s.mean()),
            "median": _round_float(s.median()),
            "std": _round_float(s.std()),
            "min": _round_float(s.min()),
            "q25": _round_float(s.quantile(0.25)),
            "q75": _round_float(s.quantile(0.75)),
            "max": _round_float(s.max()),
            "median_ckd": _round_float(df.loc[ckd_mask, col].median()),
            "median_notckd": _round_float(df.loc[notckd_mask, col].median()),
        }

    categorical_stats: dict[str, dict[str, Any]] = {}
    for col in CATEGORICAL_COLS:
        vc = df[col].value_counts(dropna=False)
        counts = {("missing" if pd.isna(k) else str(k)): int(v) for k, v in vc.items()}
        categorical_stats[col] = {
            "non_null": int(df[col].notna().sum()),
            "missing": int(df[col].isna().sum()),
            "counts": counts,
        }

    cleaning_report: dict[str, Any] = {}
    if CLEANING_REPORT_PATH.exists():
        cleaning_report = json.loads(CLEANING_REPORT_PATH.read_text(encoding="utf-8"))

    # Duplicate rows check (excluding target and including target)
    duplicate_full = int(df.duplicated().sum())
    duplicate_features = int(df.duplicated(subset=ALL_FEATURE_COLS).sum())

    total_feature_cells = n_rows * len(ALL_FEATURE_COLS)
    total_missing_cells = int(df[ALL_FEATURE_COLS].isna().sum().sum())

    return {
        "n_rows": n_rows,
        "n_features": len(ALL_FEATURE_COLS),
        "n_numeric_features": len(NUMERIC_COLS),
        "n_categorical_features": len(CATEGORICAL_COLS),
        "id_column_present": "id" in [c.lower() for c in df.columns],
        "class_distribution": {
            "ckd_1": int(ckd_mask.sum()),
            "ckd_pct": round((int(ckd_mask.sum()) / n_rows) * 100.0, 2),
            "notckd_0": int(notckd_mask.sum()),
            "notckd_pct": round((int(notckd_mask.sum()) / n_rows) * 100.0, 2),
        },
        "total_feature_cells": total_feature_cells,
        "total_missing_cells": total_missing_cells,
        "overall_missing_pct": round((total_missing_cells / total_feature_cells) * 100.0, 2),
        "complete_cases_count": int(df.dropna().shape[0]),
        "complete_cases_pct": round((int(df.dropna().shape[0]) / n_rows) * 100.0, 2),
        "duplicate_rows_full": duplicate_full,
        "duplicate_rows_features": duplicate_features,
        "missing_by_column": missing_items,
        "numeric_stats": numeric_stats,
        "categorical_stats": categorical_stats,
        "cleaning_report": cleaning_report,
    }


def plot_missing_values(eda_summary: dict[str, Any]) -> None:
    """Save a publication-grade 300-DPI horizontal bar chart of missing percentages."""
    items = list(reversed(eda_summary["missing_by_column"]))
    labels = [f"{it['name_en']} ({it['column']})" for it in items]
    pcts = [it["missing_pct"] for it in items]
    counts = [it["missing_count"] for it in items]
    colors = [
        "#0D9488" if it["kind"] == "numeric" else "#0F172A"
        for it in items
    ]

    plt.rcParams.update(
        {
            "font.family": "DejaVu Sans",
            "axes.edgecolor": "#CBD5E1",
            "axes.linewidth": 0.9,
        }
    )

    fig, ax = plt.subplots(figsize=(10.5, 8.2), dpi=300)
    fig.patch.set_facecolor("white")
    ax.set_facecolor("#FFFFFF")

    y_pos = np.arange(len(labels))
    bars = ax.barh(y_pos, pcts, color=colors, height=0.72, edgecolor="none", alpha=0.92)

    for bar, pct, cnt in zip(bars, pcts, counts):
        ax.text(
            bar.get_width() + 0.65,
            bar.get_y() + bar.get_height() / 2,
            f"{pct:.2f}% ({cnt})",
            va="center",
            ha="left",
            fontsize=8.3,
            color="#1E293B",
            fontweight="normal",
        )

    ax.set_yticks(y_pos)
    ax.set_yticklabels(labels, fontsize=9, color="#0F172A")
    ax.set_xlabel("Missing Values (%)", fontsize=10.5, color="#0F172A", fontweight="bold", labelpad=8)
    ax.set_title(
        "Missing Value Distribution Across 24 UCI CKD Features (n = 400)",
        fontsize=12.5,
        color="#0F172A",
        fontweight="bold",
        pad=14,
    )
    max_pct = max(pcts) if pcts else 10
    ax.set_xlim(0, max_pct + 9.5)
    ax.grid(axis="x", linestyle="--", linewidth=0.6, color="#E2E8F0", alpha=0.9)
    ax.set_axisbelow(True)
    ax.spines["top"].set_visible(False)
    ax.spines["right"].set_visible(False)

    # Legend for feature type
    from matplotlib.patches import Patch

    legend_handles = [
        Patch(facecolor="#0D9488", label="Numeric / Ordinal (14)"),
        Patch(facecolor="#0F172A", label="Nominal Categorical (10)"),
    ]
    ax.legend(handles=legend_handles, loc="lower right", frameon=True, facecolor="#F8FAFC", edgecolor="#E2E8F0", fontsize=9)

    note = (
        f"Overall missing cells: {eda_summary['total_missing_cells']} / {eda_summary['total_feature_cells']} "
        f"({eda_summary['overall_missing_pct']:.2f}%)  |  "
        f"Complete cases: {eda_summary['complete_cases_count']} / {eda_summary['n_rows']} "
        f"({eda_summary['complete_cases_pct']:.2f}%)"
    )
    fig.text(0.5, 0.01, note, ha="center", fontsize=8.5, color="#475569")

    plt.tight_layout(rect=[0, 0.03, 1, 1])
    out_path = FIGURES_DIR / "missing_values.png"
    fig.savefig(out_path, dpi=300, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    logger.info("Saved missing values chart to %s", out_path)


def run_eda() -> dict[str, Any]:
    """Run full EDA pipeline and persist summary JSON and figure."""
    ensure_project_dirs()
    df = load_or_prepare_clean_data(force_rebuild=False)
    summary = compute_eda_summary(df)
    summary_path = METRICS_DIR / "eda_summary.json"
    summary_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
    plot_missing_values(summary)
    logger.info("Saved EDA summary to %s", summary_path)
    return summary


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
    summary = run_eda()
    top5 = summary["missing_by_column"][:5]
    print("=== CKD EDA Complete ===")
    print(f"Rows / Features  : {summary['n_rows']} / {summary['n_features']} "
          f"(numeric={summary['n_numeric_features']}, categorical={summary['n_categorical_features']})")
    print(f"Class balance    : CKD={summary['class_distribution']['ckd_1']} "
          f"({summary['class_distribution']['ckd_pct']}%), "
          f"NOT_CKD={summary['class_distribution']['notckd_0']} "
          f"({summary['class_distribution']['notckd_pct']}%)")
    print(f"Overall missing  : {summary['total_missing_cells']} / {summary['total_feature_cells']} "
          f"({summary['overall_missing_pct']}%)")
    print(f"Complete cases   : {summary['complete_cases_count']} / {summary['n_rows']} "
          f"({summary['complete_cases_pct']}%)")
    print("Top 5 missing    :", ", ".join(f"{x['column']}={x['missing_pct']}%" for x in top5))
    print(f"ID present?      : {summary['id_column_present']}")


if __name__ == "__main__":
    main()
