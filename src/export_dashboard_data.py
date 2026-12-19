"""Aggregate all JSON metrics, paper references, and audit findings into a single dashboard bundle."""

from __future__ import annotations

import json
import logging
from datetime import datetime, timezone
from typing import Any

from src.config import (
    METRICS_DIR,
    MODELS_DIR,
    PAPER_AUDIT_FINDINGS,
    PAPER_FIG2_APPROX,
    PAPER_METADATA,
    PAPER_TABLE_3_BASE,
    PAPER_TABLE_4_BAGGING,
    PAPER_TABLE_5_LITERATURE,
    WEB_DATA_DIR,
    ensure_project_dirs,
)

logger = logging.getLogger(__name__)


def _read_json(path) -> dict[str, Any]:
    if not path.exists():
        raise FileNotFoundError(f"Required JSON artifact not found: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def build_dashboard_bundle() -> dict[str, Any]:
    """Merge all pipeline outputs and verified Pal (2023) references into one UTF-8 bundle."""
    ensure_project_dirs()
    eda = _read_json(METRICS_DIR / "eda_summary.json")
    baseline = _read_json(METRICS_DIR / "baseline_results.json")
    improved = _read_json(METRICS_DIR / "improved_results.json")
    feature_importance = _read_json(METRICS_DIR / "feature_importance.json")
    model_metadata = _read_json(MODELS_DIR / "model_metadata.json")

    best_key = improved["best_model_key"]
    best_model = improved["tuned_models"][best_key]

    bundle: dict[str, Any] = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "paper": {
            "metadata": PAPER_METADATA,
            "table_3_base": PAPER_TABLE_3_BASE,
            "table_4_bagging": PAPER_TABLE_4_BAGGING,
            "table_5_literature": PAPER_TABLE_5_LITERATURE,
            "fig_2_approx": PAPER_FIG2_APPROX,
            "best_reported_accuracy_pct": max(r["accuracy_pct"] for r in PAPER_TABLE_4_BAGGING),
        },
        "audit_findings": PAPER_AUDIT_FINDINGS,
        "summary_kpis": {
            "dataset_rows": eda["n_rows"],
            "dataset_features": eda["n_features"],
            "ckd_count": eda["class_distribution"]["ckd_1"],
            "notckd_count": eda["class_distribution"]["notckd_0"],
            "paper_best_accuracy_pct": max(r["accuracy_pct"] for r in PAPER_TABLE_4_BAGGING),
            "our_baseline_best_cv_model": max(
                baseline["models"].keys(),
                key=lambda k: baseline["models"][k]["cv_train"]["accuracy_mean"],
            ),
            "our_best_model_key": best_key,
            "our_best_model_name": best_model["display_name"],
            "our_best_cv_accuracy_pct": best_model["cv_train"]["accuracy_pct_mean"],
            "our_best_holdout_accuracy_pct": best_model["holdout_test"]["accuracy_pct"],
            "our_best_holdout_roc_auc": best_model["holdout_test"]["roc_auc"],
            "our_best_holdout_recall": best_model["holdout_test"]["recall"],
            "selected_original_feature_count": len(best_model["selected_original_features"]),
            "selected_transformed_feature_count": best_model["selected_transformed_count"],
        },
        "eda": eda,
        "baseline": baseline,
        "improved": improved,
        "feature_importance": feature_importance,
        "model_metadata": {
            "best_model_key": model_metadata["best_model_key"],
            "best_model_name": model_metadata["best_model_name"],
            "best_params": model_metadata["best_params"],
            "selector_k": model_metadata["selector_k"],
            "imputer_used": model_metadata["imputer_used"],
            "selected_features": model_metadata["selected_features"],
            "web_form_fields": model_metadata["web_form_fields"],
            "train_medians": model_metadata["train_medians"],
            "train_modes": model_metadata["train_modes"],
            "feature_metadata": model_metadata["feature_metadata"],
            "presets": model_metadata["presets"],
        },
    }

    json_text = json.dumps(bundle, ensure_ascii=False, indent=2)

    out_metrics_path = METRICS_DIR / "dashboard_bundle.json"
    out_metrics_path.write_text(json_text, encoding="utf-8")

    out_web_json_path = WEB_DATA_DIR / "dashboard_bundle.json"
    out_web_json_path.write_text(json_text, encoding="utf-8")

    out_web_js_path = WEB_DATA_DIR / "bundle.js"
    out_web_js_path.write_text(
        f"window.CKD_DASHBOARD_DATA = {json_text};\n",
        encoding="utf-8",
    )

    logger.info("Wrote dashboard bundle to %s", out_metrics_path)
    logger.info("Synced web bundle to %s and %s", out_web_json_path, out_web_js_path)
    return bundle


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
    bundle = build_dashboard_bundle()
    kpis = bundle["summary_kpis"]
    print("=== Dashboard Bundle Export Complete ===")
    print(f"Dataset          : {kpis['dataset_rows']} rows, {kpis['dataset_features']} features")
    print(f"Paper Best       : {kpis['paper_best_accuracy_pct']}% (Bagging DT)")
    print(f"Our Best Model   : {kpis['our_best_model_name']} ({kpis['our_best_model_key']})")
    print(f"Our Best CV Acc  : {kpis['our_best_cv_accuracy_pct']}%")
    print(f"Our Best HO Acc  : {kpis['our_best_holdout_accuracy_pct']}% (AUC={kpis['our_best_holdout_roc_auc']})")
    print(f"Selected Features: {kpis['selected_original_feature_count']} original ({kpis['selected_transformed_feature_count']} encoded)")
    print(f"Audit Findings   : {len(bundle['audit_findings'])}")


if __name__ == "__main__":
    main()
