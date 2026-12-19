"""Central configuration, schema definitions, metadata, and Pal (2023) references."""

from __future__ import annotations

from pathlib import Path
from typing import Any

# Project directory paths
ROOT_DIR: Path = Path(__file__).resolve().parent.parent
DATA_RAW_DIR: Path = ROOT_DIR / "data" / "raw"
DATA_PROCESSED_DIR: Path = ROOT_DIR / "data" / "processed"
OUTPUTS_DIR: Path = ROOT_DIR / "outputs"
METRICS_DIR: Path = OUTPUTS_DIR / "metrics"
FIGURES_DIR: Path = OUTPUTS_DIR / "figures"
MODELS_DIR: Path = OUTPUTS_DIR / "models"
WEB_DIR: Path = ROOT_DIR / "web"
WEB_STATIC_DIR: Path = WEB_DIR / "static"
WEB_DATA_DIR: Path = WEB_STATIC_DIR / "data"
REPORTS_DIR: Path = ROOT_DIR / "reports"

RAW_CSV_PATH: Path = DATA_RAW_DIR / "kidney_disease.csv"
RAW_CSV_ALT_PATH: Path = DATA_RAW_DIR / "chronic_kidney_disease.csv"
CLEAN_CSV_PATH: Path = DATA_PROCESSED_DIR / "ckd_clean.csv"
CLEANING_REPORT_PATH: Path = DATA_PROCESSED_DIR / "cleaning_report.json"

# Reproducibility and evaluation protocol constants
RANDOM_STATE: int = 42
TEST_SIZE: float = 0.20
CV_FOLDS: int = 10
POS_LABEL: int = 1  # Clinical standard: 1 = CKD (positive/diseased), 0 = NOT_CKD (healthy)

# Schema definitions
TARGET_COL: str = "classification"

NUMERIC_COLS: list[str] = [
    "age",
    "bp",
    "sg",
    "al",
    "su",
    "bgr",
    "bu",
    "sc",
    "sod",
    "pot",
    "hemo",
    "pcv",
    "wc",
    "rc",
]

# True continuous numeric features vs ordinal lab features (subset of NUMERIC_COLS)
CONTINUOUS_NUMERIC_COLS: list[str] = [
    "age",
    "bp",
    "bgr",
    "bu",
    "sc",
    "sod",
    "pot",
    "hemo",
    "pcv",
    "wc",
    "rc",
]

ORDINAL_NUMERIC_COLS: list[str] = ["sg", "al", "su"]

CATEGORICAL_COLS: list[str] = [
    "rbc",
    "pc",
    "pcc",
    "ba",
    "htn",
    "dm",
    "cad",
    "appet",
    "pe",
    "ane",
]

ALL_FEATURE_COLS: list[str] = NUMERIC_COLS + CATEGORICAL_COLS

COLUMN_ALIASES: dict[str, str] = {
    "wbcc": "wc",
    "rbcc": "rc",
    "class": "classification",
}

EXPECTED_CATEGORIES: dict[str, set[str]] = {
    "rbc": {"normal", "abnormal"},
    "pc": {"normal", "abnormal"},
    "pcc": {"present", "notpresent"},
    "ba": {"present", "notpresent"},
    "htn": {"yes", "no"},
    "dm": {"yes", "no"},
    "cad": {"yes", "no"},
    "appet": {"good", "poor"},
    "pe": {"yes", "no"},
    "ane": {"yes", "no"},
}

TARGET_MAP: dict[str, int] = {
    "ckd": 1,
    "notckd": 0,
}

# Top 12 clinical biomarkers exposed in the interactive web predictor form
WEB_FORM_FIELDS: list[str] = [
    "hemo",
    "sc",
    "sg",
    "al",
    "pcv",
    "bgr",
    "bu",
    "htn",
    "dm",
    "rbc",
    "pe",
    "ane",
]

# Rich bilingual feature metadata for EDA, plots, model metadata, and web UI
FEATURE_METADATA: dict[str, dict[str, Any]] = {
    "age": {
        "name_en": "Age",
        "name_fa": "سن",
        "unit": "سال",
        "kind": "numeric",
        "normal_range_fa": "بزرگسالان: ۱۸ تا ۹۰ سال",
        "min": 2,
        "max": 100,
        "step": 1,
    },
    "bp": {
        "name_en": "Blood Pressure",
        "name_fa": "فشار خون دیاستولیک",
        "unit": "mm/Hg",
        "kind": "numeric",
        "normal_range_fa": "۶۰ تا ۸۰ میلی‌متر جیوه",
        "min": 40,
        "max": 180,
        "step": 1,
    },
    "sg": {
        "name_en": "Specific Gravity",
        "name_fa": "وزن مخصوص ادرار",
        "unit": "",
        "kind": "ordinal",
        "options": [1.005, 1.010, 1.015, 1.020, 1.025],
        "normal_range_fa": "۱.۰۱۵ تا ۱.۰۲۵",
        "min": 1.005,
        "max": 1.025,
        "step": 0.005,
    },
    "al": {
        "name_en": "Albumin",
        "name_fa": "آلبومین ادرار",
        "unit": "مقیاس ۰ تا ۵",
        "kind": "ordinal",
        "options": [0, 1, 2, 3, 4, 5],
        "normal_range_fa": "۰ (منفی / طبیعی)",
        "min": 0,
        "max": 5,
        "step": 1,
    },
    "su": {
        "name_en": "Sugar",
        "name_fa": "قند ادرار",
        "unit": "مقیاس ۰ تا ۵",
        "kind": "ordinal",
        "options": [0, 1, 2, 3, 4, 5],
        "normal_range_fa": "۰ (منفی / طبیعی)",
        "min": 0,
        "max": 5,
        "step": 1,
    },
    "rbc": {
        "name_en": "Red Blood Cells",
        "name_fa": "گلبول قرمز ادرار",
        "unit": "",
        "kind": "categorical",
        "options": ["normal", "abnormal"],
        "options_fa": {"normal": "طبیعی (normal)", "abnormal": "غیرطبیعی (abnormal)"},
        "normal_range_fa": "طبیعی (normal)",
    },
    "pc": {
        "name_en": "Pus Cell",
        "name_fa": "سلول چرکی ادرار",
        "unit": "",
        "kind": "categorical",
        "options": ["normal", "abnormal"],
        "options_fa": {"normal": "طبیعی (normal)", "abnormal": "غیرطبیعی (abnormal)"},
        "normal_range_fa": "طبیعی (normal)",
    },
    "pcc": {
        "name_en": "Pus Cell Clumps",
        "name_fa": "توده سلول‌های چرکی",
        "unit": "",
        "kind": "categorical",
        "options": ["notpresent", "present"],
        "options_fa": {"notpresent": "ندارد (notpresent)", "present": "دارد (present)"},
        "normal_range_fa": "ندارد (notpresent)",
    },
    "ba": {
        "name_en": "Bacteria",
        "name_fa": "باکتری ادرار",
        "unit": "",
        "kind": "categorical",
        "options": ["notpresent", "present"],
        "options_fa": {"notpresent": "ندارد (notpresent)", "present": "دارد (present)"},
        "normal_range_fa": "ندارد (notpresent)",
    },
    "bgr": {
        "name_en": "Blood Glucose Random",
        "name_fa": "قند خون تصادفی",
        "unit": "mg/dL",
        "kind": "numeric",
        "normal_range_fa": "۷۰ تا ۱۴۰ mg/dL",
        "min": 20,
        "max": 500,
        "step": 1,
    },
    "bu": {
        "name_en": "Blood Urea",
        "name_fa": "اوره خون",
        "unit": "mg/dL",
        "kind": "numeric",
        "normal_range_fa": "۱۵ تا ۴۵ mg/dL",
        "min": 1,
        "max": 400,
        "step": 1,
    },
    "sc": {
        "name_en": "Serum Creatinine",
        "name_fa": "کراتینین سرم",
        "unit": "mg/dL",
        "kind": "numeric",
        "normal_range_fa": "۰.۶ تا ۱.۳ mg/dL",
        "min": 0.1,
        "max": 25.0,
        "step": 0.1,
    },
    "sod": {
        "name_en": "Sodium",
        "name_fa": "سدیم سرم",
        "unit": "mEq/L",
        "kind": "numeric",
        "normal_range_fa": "۱۳۵ تا ۱۴۵ mEq/L",
        "min": 100,
        "max": 165,
        "step": 1,
    },
    "pot": {
        "name_en": "Potassium",
        "name_fa": "پتاسیم سرم",
        "unit": "mEq/L",
        "kind": "numeric",
        "normal_range_fa": "۳.۵ تا ۵.۰ mEq/L",
        "min": 2.0,
        "max": 12.0,
        "step": 0.1,
    },
    "hemo": {
        "name_en": "Hemoglobin",
        "name_fa": "هموگلوبین",
        "unit": "g/dL",
        "kind": "numeric",
        "normal_range_fa": "۱۲.۵ تا ۱۷.۵ g/dL",
        "min": 3.0,
        "max": 20.0,
        "step": 0.1,
    },
    "pcv": {
        "name_en": "Packed Cell Volume",
        "name_fa": "هماتوکریت (PCV)",
        "unit": "%",
        "kind": "numeric",
        "normal_range_fa": "۳۸ تا ۵۲ درصد",
        "min": 9,
        "max": 60,
        "step": 1,
    },
    "wc": {
        "name_en": "White Blood Cell Count",
        "name_fa": "شمارش گلبول سفید",
        "unit": "cells/cmm",
        "kind": "numeric",
        "normal_range_fa": "۴۵۰۰ تا ۱۱۰۰۰ cells/cmm",
        "min": 2000,
        "max": 27000,
        "step": 100,
    },
    "rc": {
        "name_en": "Red Blood Cell Count",
        "name_fa": "شمارش گلبول قرمز",
        "unit": "millions/cmm",
        "kind": "numeric",
        "normal_range_fa": "۴.۲ تا ۵.۹ میلیون/cmm",
        "min": 2.0,
        "max": 8.0,
        "step": 0.1,
    },
    "htn": {
        "name_en": "Hypertension",
        "name_fa": "پرفشاری خون",
        "unit": "",
        "kind": "categorical",
        "options": ["no", "yes"],
        "options_fa": {"no": "خیر (no)", "yes": "بله (yes)"},
        "normal_range_fa": "خیر (no)",
    },
    "dm": {
        "name_en": "Diabetes Mellitus",
        "name_fa": "دیابت شیرین",
        "unit": "",
        "kind": "categorical",
        "options": ["no", "yes"],
        "options_fa": {"no": "خیر (no)", "yes": "بله (yes)"},
        "normal_range_fa": "خیر (no)",
    },
    "cad": {
        "name_en": "Coronary Artery Disease",
        "name_fa": "بیماری عروق کرونر",
        "unit": "",
        "kind": "categorical",
        "options": ["no", "yes"],
        "options_fa": {"no": "خیر (no)", "yes": "بله (yes)"},
        "normal_range_fa": "خیر (no)",
    },
    "appet": {
        "name_en": "Appetite",
        "name_fa": "وضعیت اشتها",
        "unit": "",
        "kind": "categorical",
        "options": ["good", "poor"],
        "options_fa": {"good": "خوب (good)", "poor": "ضعیف (poor)"},
        "normal_range_fa": "خوب (good)",
    },
    "pe": {
        "name_en": "Pedal Edema",
        "name_fa": "ادم (ورم) پا",
        "unit": "",
        "kind": "categorical",
        "options": ["no", "yes"],
        "options_fa": {"no": "خیر (no)", "yes": "بله (yes)"},
        "normal_range_fa": "خیر (no)",
    },
    "ane": {
        "name_en": "Anemia",
        "name_fa": "کم‌خونی",
        "unit": "",
        "kind": "categorical",
        "options": ["no", "yes"],
        "options_fa": {"no": "خیر (no)", "yes": "بله (yes)"},
        "normal_range_fa": "خیر (no)",
    },
}

# Verified exact reference tables from Pal (2023)
PAPER_METADATA: dict[str, Any] = {
    "title": "Chronic Kidney Disease Prediction Using Machine Learning Techniques",
    "author": "Saurabh Pal",
    "affiliation": "Department of Computer Applications, VBS Purvanchal University, Jaunpur, India",
    "journal": "Biomedical Materials & Devices (2023) 1:534–540",
    "year": 2023,
    "doi": "10.1007/s44174-022-00027-y",
    "dataset": "UCI Machine Learning Repository — Chronic Kidney Disease (ID 336)",
}

PAPER_TABLE_3_BASE: list[dict[str, Any]] = [
    {
        "model": "LR",
        "display_name": "Logistic Regression (LR)",
        "precision": 0.96,
        "recall": 0.96,
        "f1": 0.96,
        "accuracy_pct": 93.28,
    },
    {
        "model": "DT",
        "display_name": "Decision Tree (DT)",
        "precision": 0.99,
        "recall": 0.98,
        "f1": 0.98,
        "accuracy_pct": 95.92,
    },
    {
        "model": "SVM",
        "display_name": "Support Vector Machines (SVM)",
        "precision": 0.96,
        "recall": 0.96,
        "f1": 0.96,
        "accuracy_pct": 94.80,
    },
]

PAPER_TABLE_4_BAGGING: list[dict[str, Any]] = [
    {
        "model": "Bagging_LR",
        "base_model": "LR",
        "display_name": "Bagging (LR)",
        "accuracy_pct": 94.53,
    },
    {
        "model": "Bagging_DT",
        "base_model": "DT",
        "display_name": "Bagging (DT)",
        "accuracy_pct": 97.23,
    },
    {
        "model": "Bagging_SVM",
        "base_model": "SVM",
        "display_name": "Bagging (SVM)",
        "accuracy_pct": 95.70,
    },
]

PAPER_TABLE_5_LITERATURE: list[dict[str, Any]] = [
    {"reference": "Krishnamurthy [27]", "accuracy_pct": 78.20, "precision": 0.46, "recall": 0.48, "f1": 0.47, "is_proposed": False, "note_fa": "مطالعه پیشین"},
    {"reference": "Rehman [28]", "accuracy_pct": 88.30, "precision": 0.66, "recall": 0.86, "f1": 0.74, "is_proposed": False, "note_fa": "موضوع نامرتبط: تومور مغزی MRI"},
    {"reference": "Gazi [26]", "accuracy_pct": 71.00, "precision": 0.72, "recall": 0.72, "f1": 0.71, "is_proposed": False, "note_fa": "مطالعه پیشین"},
    {"reference": "Rady [30]", "accuracy_pct": 77.29, "precision": 0.44, "recall": 0.13, "f1": 0.21, "is_proposed": False, "note_fa": "مطالعه پیشین"},
    {"reference": "Han [29]", "accuracy_pct": 87.79, "precision": 0.10, "recall": 0.87, "f1": None, "is_proposed": False, "note_fa": "مقدار F-score در مقاله خالی است"},
    {"reference": "Dong [31]", "accuracy_pct": 76.80, "precision": 0.86, "recall": 0.68, "f1": 0.74, "is_proposed": False, "note_fa": "مطالعه پیشین"},
    {"reference": "HU [20]", "accuracy_pct": 57.90, "precision": 0.59, "recall": 0.60, "f1": 0.58, "is_proposed": False, "note_fa": "موضوع نامرتبط: CT کووید-۱۹"},
    {"reference": "Proposed LR (Pal 2023)", "accuracy_pct": 93.28, "precision": 0.96, "recall": 0.96, "f1": 0.96, "is_proposed": True, "note_fa": "مدل پایه مقاله"},
    {"reference": "Proposed DT (Pal 2023)", "accuracy_pct": 95.92, "precision": 0.99, "recall": 0.98, "f1": 0.98, "is_proposed": True, "note_fa": "بهترین مدل پایه مقاله"},
    {"reference": "Proposed SVM (Pal 2023)", "accuracy_pct": 94.80, "precision": 0.96, "recall": 0.96, "f1": 0.96, "is_proposed": True, "note_fa": "مدل پایه مقاله"},
]

PAPER_FIG2_APPROX: dict[str, dict[str, float]] = {
    "LR": {"median": 0.931, "outlier_low": 0.908},
    "DT": {"median": 0.959, "whisker_low": 0.940, "whisker_high": 0.980},
    "SVM": {"median": 0.946, "whisker_low": 0.924, "whisker_high": 0.974},
}

# Verified 6 scientific & editorial audit findings in Persian
PAPER_AUDIT_FINDINGS: list[dict[str, str]] = [
    {
        "id": "audit-1",
        "severity": "high_risk",
        "severity_label_fa": "خطر بالای نشت داده",
        "title_fa": "حضور ستون شناسه Id در جدول ویژگی‌ها (Data Leakage)",
        "location_fa": "جدول ۱ مقاله",
        "detail_fa": "در جدول ۱ مقاله، ستون Id (با ۴۰۰ مقدار غیرخالی از نوع int64) به‌عنوان بخشی از دیتاست گزارش شده است. در نسخه خام UCI CKD، ردیف‌های ۰ تا ۲۴۹ مربوط به بیماران ckd و ردیف‌های ۲۵۰ تا ۳۹۹ مربوط به افراد notckd هستند؛ بنابراین نگه داشتن Id باعث نشت مستقیم برچسب و دقت کاذب ۱۰۰٪ می‌شود. در پیاده‌سازی ما، این ستون پیش از هر تقسیم‌بندی به‌صورت قطعی حذف شده است.",
    },
    {
        "id": "audit-2",
        "severity": "method_gap",
        "severity_label_fa": "شکاف روش‌شناسی",
        "title_fa": "ادعای محاسبه CKD_EPI / eGFR بدون پیاده‌سازی و داده لازم",
        "location_fa": "مقدمه (صفحه ۵۳۵)",
        "detail_fa": "نویسنده در مقدمه ادعا می‌کند پس از تشخیص ابتلا، مقدار eGFR با فرمول CKD_EPI محاسبه می‌شود. با این حال، فرمول CKD_EPI نیازمند متغیر بیولوژیک جنس (Sex/Gender) است که در دیتاست UCI CKD اصلاً وجود ندارد و هیچ‌گونه محاسبه یا نتیجه‌ای از eGFR در بخش‌های روش‌شناسی یا نتایج مقاله ارائه نشده است.",
    },
    {
        "id": "audit-3",
        "severity": "method_gap",
        "severity_label_fa": "شکاف روش‌شناسی",
        "title_fa": "عدم گزارش جزئیات پیش‌پردازش، نرمال‌سازی و ابرپارامترها",
        "location_fa": "بخش روش‌شناسی",
        "detail_fa": "دیتاست UCI CKD دارای مقادیر گمشده قابل‌توجه (مانند rbc با حدود ۳۸٪ و rc با حدود ۳۲.۵٪ مقدار گمشده) و رشته‌های خراب حاوی کاراکتر Tab و علامت سؤال است. مقاله روش جایگزینی مقادیر گمشده، کدگذاری متغیرهای کیفی، مقیاس‌بندی ویژگی‌ها (حیاتی برای LR و SVM) و ابرپارامترهای مدل‌ها را مشخص نکرده که بازتولید دقیق را ناممکن می‌سازد.",
    },
    {
        "id": "audit-4",
        "severity": "editorial",
        "severity_label_fa": "خطای ویرایشی و مقایسه نامعتبر",
        "title_fa": "خطای کپی‌پیست «Phishing URLs» و مقایسه با مقالات نامرتبط",
        "location_fa": "صفحه ۵۳۸ و جدول ۵",
        "detail_fa": "در تعریف اجزای ماتریس درهم‌ریختگی (TP/TN/FP/FN)، متن مقاله به‌اشتباه از عبارت «Phishing URLs» به‌جای بیماری مزمن کلیه استفاده کرده است. همچنین در جدول ۵، دقت مدل CKD با پژوهش‌هایی در دامنه‌های کاملاً متفاوت مانند MRI تومور مغزی [28] و CT کووید-۱۹ [20] مقایسه شده که از نظر علمی مقایسه معتبری محسوب نمی‌شود.",
    },
    {
        "id": "audit-5",
        "severity": "method_gap",
        "severity_label_fa": "عدم انطباق استاندارد بالینی",
        "title_fa": "وارونه‌سازی برچسب هدف (Target Label Inversion)",
        "location_fa": "صفحه ۵۳۶",
        "detail_fa": "در متن مقاله مقدار «1» به افراد سالم (normal) و مقدار «0» به بیماران (sickness) نسبت داده شده است. در استانداردهای یادگیری ماشین پزشکی، کلاس مثبت (1) باید بیماری (ckd) باشد تا حساسیت (Recall/Sensitivity) نشان‌دهنده نرخ شناسایی درست بیماران باشد. در پروژه ما برچسب به‌صورت استاندارد ckd=1 و notckd=0 تعریف شده است.",
    },
    {
        "id": "audit-6",
        "severity": "editorial",
        "severity_label_fa": "ناهماهنگی آماری و جدولی",
        "title_fa": "خطاهای جدول ۱ و تناقض شاخص‌های جدول ۳",
        "location_fa": "جدول‌های ۱ و ۳",
        "detail_fa": "در جدول ۱، متغیر عددی فشار خون (bp) زیر مجموعه ویژگی‌های کیفی فهرست شده و ستون هدف (classification) در هر دو نیمه جدول تکرار شده است. همچنین در جدول ۳، مقادیر Precision/Recall/F1 مدل LR (۰.۹۶) بالاتر از Accuracy گزارش‌شده آن (۹۳.۲۸٪) هستند که احتمالاً ناشی از ترکیب گزارش Holdout با میانگین اعتبارسنجی متقابل است.",
    },
]


def ensure_project_dirs() -> None:
    """Create all expected project directories if they do not already exist."""
    for directory in (
        DATA_RAW_DIR,
        DATA_PROCESSED_DIR,
        METRICS_DIR,
        FIGURES_DIR,
        MODELS_DIR,
        WEB_STATIC_DIR,
        WEB_DATA_DIR,
        REPORTS_DIR,
    ):
        directory.mkdir(parents=True, exist_ok=True)
