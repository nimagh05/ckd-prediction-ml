"""FastAPI backend serving the RTL Persian Research Showcase and live CKD risk prediction API."""

from __future__ import annotations

import json
import logging
from contextlib import asynccontextmanager
from typing import Any, Literal, Optional

import joblib
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, ConfigDict, Field

from src.config import (
    ALL_FEATURE_COLS,
    FIGURES_DIR,
    METRICS_DIR,
    MODELS_DIR,
    WEB_DATA_DIR,
    WEB_STATIC_DIR,
)

logger = logging.getLogger(__name__)


class AppState:
    model: Any = None
    metadata: dict[str, Any] = {}
    bundle: dict[str, Any] = {}


state = AppState()


def _load_artifacts() -> None:
    model_path = MODELS_DIR / "best_ckd_model.joblib"
    meta_path = MODELS_DIR / "model_metadata.json"
    bundle_path = METRICS_DIR / "dashboard_bundle.json"

    if model_path.exists():
        state.model = joblib.load(model_path)
        logger.info("Loaded CKD model pipeline from %s", model_path)
    else:
        logger.warning("Model file not found at %s", model_path)

    if meta_path.exists():
        state.metadata = json.loads(meta_path.read_text(encoding="utf-8"))
    if bundle_path.exists():
        state.bundle = json.loads(bundle_path.read_text(encoding="utf-8"))


@asynccontextmanager
async def lifespan(_: FastAPI):
    _load_artifacts()
    yield


app = FastAPI(
    title="CKD Prediction Research Showcase API",
    description="Interactive Persian research showcase & live prediction API for Pal (2023) CKD reproduction and improvement.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:8000", "http://localhost:8000"],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

if WEB_STATIC_DIR.exists():
    app.mount("/static", StaticFiles(directory=str(WEB_STATIC_DIR)), name="static")
if FIGURES_DIR.exists():
    app.mount("/figures", StaticFiles(directory=str(FIGURES_DIR)), name="figures")


class PredictionRequest(BaseModel):
    """Clinical biomarker inputs; omitted optional fields default to training medians/modes."""

    model_config = ConfigDict(extra="ignore")

    age: Optional[float] = Field(default=None, ge=0, le=120)
    bp: Optional[float] = Field(default=None, ge=30, le=220)
    sg: Optional[float] = Field(default=None, ge=1.000, le=1.040)
    al: Optional[float] = Field(default=None, ge=0, le=5)
    su: Optional[float] = Field(default=None, ge=0, le=5)
    bgr: Optional[float] = Field(default=None, ge=10, le=600)
    bu: Optional[float] = Field(default=None, ge=1, le=500)
    sc: Optional[float] = Field(default=None, ge=0.1, le=40)
    sod: Optional[float] = Field(default=None, ge=80, le=180)
    pot: Optional[float] = Field(default=None, ge=1.0, le=15.0)
    hemo: Optional[float] = Field(default=None, ge=2.0, le=22.0)
    pcv: Optional[float] = Field(default=None, ge=5, le=70)
    wc: Optional[float] = Field(default=None, ge=1000, le=40000)
    rc: Optional[float] = Field(default=None, ge=1.0, le=9.0)

    rbc: Optional[Literal["normal", "abnormal"]] = None
    pc: Optional[Literal["normal", "abnormal"]] = None
    pcc: Optional[Literal["present", "notpresent"]] = None
    ba: Optional[Literal["present", "notpresent"]] = None
    htn: Optional[Literal["yes", "no"]] = None
    dm: Optional[Literal["yes", "no"]] = None
    cad: Optional[Literal["yes", "no"]] = None
    appet: Optional[Literal["good", "poor"]] = None
    pe: Optional[Literal["yes", "no"]] = None
    ane: Optional[Literal["yes", "no"]] = None


def _evaluate_clinical_alerts(values: dict[str, Any], provided_keys: set[str]) -> tuple[list[str], list[dict[str, Any]]]:
    """Generate rule-based Persian clinical biomarker alerts for transparent interpretability."""
    alerts_fa: list[str] = []
    key_flags: list[dict[str, Any]] = []

    checks = [
        ("hemo", lambda v: v < 12.0, "هموگلوبین پایین (< 12 g/dL)", "کم‌خونی محتمل مرتبط با کاهش تولید اریتروپویتین در کلیه", "high"),
        ("sc", lambda v: v > 1.3, "کراتینین سرم بالا (> 1.3 mg/dL)", "نشانه کاهش نرخ فیلتراسیون گلومرولی (GFR)", "high"),
        ("sg", lambda v: v <= 1.010, "وزن مخصوص ادرار پایین (≤ 1.010)", "احتمال کاهش توانایی تغلیظ ادرار توسط کلیه", "moderate"),
        ("al", lambda v: v >= 1, "آلبومین ادرار مثبت (≥ 1)", "نشانگر پروتئینوری و آسیب غشای گلومرولی", "high"),
        ("pcv", lambda v: v < 36, "هماتوکریت پایین (< 36%)", "کاهش حجم فشرده گلبول‌های قرمز", "moderate"),
        ("bgr", lambda v: v > 140, "قند خون تصادفی بالا (> 140 mg/dL)", "هایپرگلیسمی؛ ریسک نفروپاتی دیابتی", "moderate"),
        ("bu", lambda v: v > 45, "اوره خون بالا (> 45 mg/dL)", "تجمع مواد زائد نیتروژنی در خون", "high"),
        ("htn", lambda v: v == "yes", "پرفشاری خون (HTN = yes)", "عامل خطر اصلی آسیب عروقی کلیه", "high"),
        ("dm", lambda v: v == "yes", "دیابت شیرین (DM = yes)", "شایع‌ترین علت زمینه‌ای بیماری مزمن کلیه", "high"),
        ("rbc", lambda v: v == "abnormal", "گلبول قرمز ادرار غیرطبیعی", "نشانگر احتمالی هماتوری", "moderate"),
        ("pe", lambda v: v == "yes", "ادم (ورم) پا (PE = yes)", "احتباس مایعات و سدیم", "moderate"),
        ("ane", lambda v: v == "yes", "سابقه کم‌خونی (ANE = yes)", "مرتبط با پیشرفت CKD", "moderate"),
    ]

    for field, cond, title_fa, note_fa, severity in checks:
        if field not in provided_keys:
            continue
        val = values.get(field)
        if val is None:
            continue
        try:
            triggered = bool(cond(val))
        except Exception:
            triggered = False
        if triggered:
            alerts_fa.append(title_fa)
            key_flags.append(
                {
                    "feature": field,
                    "value": val,
                    "label_fa": title_fa,
                    "note_fa": note_fa,
                    "severity": severity,
                }
            )

    return alerts_fa, key_flags


@app.get("/")
def serve_index() -> FileResponse:
    index_path = WEB_STATIC_DIR / "index.html"
    if not index_path.exists():
        raise HTTPException(status_code=404, detail="index.html not found.")
    return FileResponse(str(index_path))


# Convenience routes so relative asset URLs in index.html work identically via FastAPI and file://
@app.get("/styles.css")
def serve_styles() -> FileResponse:
    return FileResponse(str(WEB_STATIC_DIR / "styles.css"), media_type="text/css")


@app.get("/app.js")
def serve_app_js() -> FileResponse:
    return FileResponse(str(WEB_STATIC_DIR / "app.js"), media_type="application/javascript")


@app.get("/data/{filename}")
def serve_data_file(filename: str) -> FileResponse:
    allowed = {"dashboard_bundle.json", "bundle.js"}
    if filename not in allowed:
        raise HTTPException(status_code=404, detail="Data file not found.")
    target = WEB_DATA_DIR / filename
    if not target.exists():
        raise HTTPException(status_code=404, detail="Data artifact not generated yet.")
    media = "application/javascript" if filename.endswith(".js") else "application/json"
    return FileResponse(str(target), media_type=media)


@app.get("/vendor/{filename}")
def serve_vendor_file(filename: str) -> FileResponse:
    allowed = {"chart.umd.min.js"}
    if filename not in allowed:
        raise HTTPException(status_code=404, detail="Vendor asset not found.")
    target = WEB_STATIC_DIR / "vendor" / filename
    if not target.exists():
        raise HTTPException(status_code=404, detail="Vendor asset missing.")
    return FileResponse(str(target), media_type="application/javascript")


@app.get("/api/health")
def health_check() -> dict[str, Any]:
    if state.model is None:
        _load_artifacts()
    return {
        "status": "ok" if state.model is not None else "degraded",
        "model_loaded": state.model is not None,
        "best_model_key": state.metadata.get("best_model_key"),
        "best_model": state.metadata.get("best_model_name"),
        "bundle_loaded": bool(state.bundle),
    }


@app.get("/api/results")
def get_results() -> JSONResponse:
    if not state.bundle:
        _load_artifacts()
    if not state.bundle:
        raise HTTPException(status_code=503, detail="Dashboard metrics bundle is not available yet.")
    return JSONResponse(content=state.bundle)


@app.post("/api/predict")
def predict_ckd(payload: PredictionRequest) -> dict[str, Any]:
    if state.model is None or not state.metadata:
        _load_artifacts()
    if state.model is None or not state.metadata:
        raise HTTPException(status_code=503, detail="Trained CKD model is not loaded.")

    provided = payload.model_dump(exclude_none=True)
    provided_keys = set(provided.keys())

    defaults: dict[str, Any] = {
        **state.metadata.get("train_medians", {}),
        **state.metadata.get("train_modes", {}),
    }

    row_values: dict[str, Any] = {}
    used_defaults_count = 0
    for col in ALL_FEATURE_COLS:
        if col in provided:
            row_values[col] = provided[col]
        else:
            row_values[col] = defaults[col]
            used_defaults_count += 1

    input_df = pd.DataFrame([row_values])[ALL_FEATURE_COLS]
    pred = int(state.model.predict(input_df)[0])
    proba = float(state.model.predict_proba(input_df)[0, 1])

    if proba >= 0.70:
        risk_level = "high"
        risk_level_fa = "ریسک بالا"
    elif proba >= 0.35:
        risk_level = "moderate"
        risk_level_fa = "مرزی / نیازمند بررسی بیشتر"
    else:
        risk_level = "low"
        risk_level_fa = "ریسک پایین"

    label_fa = (
        "مشکوک به بیماری مزمن کلیه (CKD)"
        if pred == 1
        else "عدم ابتلا به بیماری مزمن کلیه (NOT_CKD)"
    )

    alerts_fa, key_flags = _evaluate_clinical_alerts(row_values, provided_keys)

    return {
        "prediction": pred,
        "prediction_label": "ckd" if pred == 1 else "notckd",
        "label_fa": label_fa,
        "ckd_probability": round(proba, 4),
        "ckd_probability_pct": round(proba * 100.0, 2),
        "healthy_probability_pct": round((1.0 - proba) * 100.0, 2),
        "risk_level": risk_level,
        "risk_level_fa": risk_level_fa,
        "alerts_fa": alerts_fa,
        "key_flags": key_flags,
        "used_defaults_count": used_defaults_count,
        "provided_fields_count": len(provided_keys),
        "total_features": len(ALL_FEATURE_COLS),
        "model_key": state.metadata.get("best_model_key"),
        "model_name": state.metadata.get("best_model_name"),
    }
