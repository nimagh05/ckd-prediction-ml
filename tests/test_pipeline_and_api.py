"""Automated verification tests for data integrity, zero leakage, artifacts, and FastAPI endpoints."""

from __future__ import annotations

import json
import math
from typing import Any

import joblib
import pandas as pd
from fastapi.testclient import TestClient
from sklearn.pipeline import Pipeline

from src.config import (
    ALL_FEATURE_COLS,
    CLEAN_CSV_PATH,
    FIGURES_DIR,
    METRICS_DIR,
    MODELS_DIR,
    NUMERIC_COLS,
    TARGET_COL,
    WEB_DATA_DIR,
)
from web.app import app


def _assert_all_finite(obj: Any, path: str = "root") -> None:
    if isinstance(obj, float):
        assert math.isfinite(obj), f"Non-finite float at {path}: {obj}"
    elif isinstance(obj, dict):
        for k, v in obj.items():
            _assert_all_finite(v, f"{path}.{k}")
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            _assert_all_finite(item, f"{path}[{idx}]")


def test_clean_dataset_integrity() -> None:
    """Verify cleaned dataset shape, absent id column, exact class counts, and valid numeric dtypes."""
    assert CLEAN_CSV_PATH.exists(), "data/processed/ckd_clean.csv is missing."
    df = pd.read_csv(CLEAN_CSV_PATH)
    assert df.shape == (400, 25), f"Expected shape (400, 25), got {df.shape}"
    assert "id" not in [c.lower() for c in df.columns], "Data leakage: 'id' column present!"
    assert TARGET_COL in df.columns
    counts = df[TARGET_COL].value_counts().sort_index().to_dict()
    assert counts == {0: 150, 1: 250}, f"Expected {{0: 150, 1: 250}}, got {counts}"

    for col in NUMERIC_COLS:
        assert pd.api.types.is_numeric_dtype(df[col]), f"Column {col} is not numeric dtype: {df[col].dtype}"


def test_no_leakage_in_saved_model() -> None:
    """Verify serialized best model is a scikit-learn Pipeline that never expects 'id'."""
    model_path = MODELS_DIR / "best_ckd_model.joblib"
    meta_path = MODELS_DIR / "model_metadata.json"
    assert model_path.exists(), "best_ckd_model.joblib is missing."
    assert meta_path.exists(), "model_metadata.json is missing."

    model = joblib.load(model_path)
    assert isinstance(model, Pipeline), f"Expected sklearn Pipeline, got {type(model)}"
    assert "preprocessor" in model.named_steps
    assert "clf" in model.named_steps

    feature_names_in = [str(c).lower() for c in getattr(model, "feature_names_in_", [])]
    assert "id" not in feature_names_in, "Saved model expects leaked 'id' column!"
    assert feature_names_in == [c.lower() for c in ALL_FEATURE_COLS]

    meta = json.loads(meta_path.read_text(encoding="utf-8"))
    assert "id" not in [c.lower() for c in meta["all_features"]]
    assert "id" not in [c.lower() for c in meta["selected_features"]]


def test_required_figures_exist() -> None:
    """Verify all 6 publication-grade 300-DPI figures exist and are non-empty."""
    required = [
        "missing_values.png",
        "fig2_base_boxplot.png",
        "baseline_vs_bagging.png",
        "roc_curves.png",
        "confusion_matrices.png",
        "feature_importance.png",
    ]
    for name in required:
        path = FIGURES_DIR / name
        assert path.exists() and path.stat().st_size > 10_000, f"Missing or tiny figure: {path}"


def test_metrics_bundle_completeness() -> None:
    """Verify dashboard_bundle.json and web static fallback files contain finite complete metrics."""
    bundle_path = METRICS_DIR / "dashboard_bundle.json"
    assert bundle_path.exists(), "dashboard_bundle.json is missing."
    assert (WEB_DATA_DIR / "dashboard_bundle.json").exists(), "web static dashboard_bundle.json is missing."
    assert (WEB_DATA_DIR / "bundle.js").exists(), "web static bundle.js fallback is missing."

    bundle = json.loads(bundle_path.read_text(encoding="utf-8"))
    for key in ("paper", "audit_findings", "summary_kpis", "eda", "baseline", "improved", "feature_importance", "model_metadata"):
        assert key in bundle, f"Missing top-level bundle key: {key}"

    assert len(bundle["audit_findings"]) == 6
    assert len(bundle["baseline"]["models"]) == 6
    assert len(bundle["improved"]["tuned_models"]) == 4
    assert len(bundle["feature_importance"]["ranked_features"]) == 24
    _assert_all_finite(bundle)


def test_fastapi_endpoints() -> None:
    """Verify FastAPI landing page, health check, results JSON, and live prediction endpoint."""
    with TestClient(app) as client:
        r_home = client.get("/")
        assert r_home.status_code == 200
        assert 'dir="rtl"' in r_home.text
        assert "بیماری مزمن کلیه" in r_home.text

        r_health = client.get("/api/health")
        assert r_health.status_code == 200
        h = r_health.json()
        assert h["status"] == "ok"
        assert h["model_loaded"] is True

        r_results = client.get("/api/results")
        assert r_results.status_code == 200
        res = r_results.json()
        assert res["summary_kpis"]["dataset_rows"] == 400
        assert res["summary_kpis"]["paper_best_accuracy_pct"] == 97.23

        meta = json.loads((MODELS_DIR / "model_metadata.json").read_text(encoding="utf-8"))
        presets = {p["id"]: p["values"] for p in meta["presets"]}

        r_high = client.post("/api/predict", json=presets["high_risk"])
        assert r_high.status_code == 200
        high = r_high.json()
        assert 0.0 <= high["ckd_probability"] <= 1.0
        assert high["prediction"] == 1
        assert len(high["alerts_fa"]) >= 3

        r_healthy = client.post("/api/predict", json=presets["healthy"])
        assert r_healthy.status_code == 200
        healthy = r_healthy.json()
        assert 0.0 <= healthy["ckd_probability"] <= 1.0
        assert healthy["prediction"] == 0

        r_border = client.post("/api/predict", json=presets["borderline"])
        assert r_border.status_code == 200
        border = r_border.json()
        assert 0.35 <= border["ckd_probability"] < 0.70, f"Unexpected borderline probability: {border['ckd_probability']}"
        assert border["risk_level"] == "moderate"

        assert high["ckd_probability"] > border["ckd_probability"] > healthy["ckd_probability"]
