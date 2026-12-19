window.CKD_DASHBOARD_DATA = {
  "generated_at": "2026-12-19T16:27:47.782019+00:00",
  "paper": {
    "metadata": {
      "title": "Chronic Kidney Disease Prediction Using Machine Learning Techniques",
      "author": "Saurabh Pal",
      "affiliation": "Department of Computer Applications, VBS Purvanchal University, Jaunpur, India",
      "journal": "Biomedical Materials & Devices (2023) 1:534–540",
      "year": 2023,
      "doi": "10.1007/s44174-022-00027-y",
      "dataset": "UCI Machine Learning Repository — Chronic Kidney Disease (ID 336)"
    },
    "table_3_base": [
      {
        "model": "LR",
        "display_name": "Logistic Regression (LR)",
        "precision": 0.96,
        "recall": 0.96,
        "f1": 0.96,
        "accuracy_pct": 93.28
      },
      {
        "model": "DT",
        "display_name": "Decision Tree (DT)",
        "precision": 0.99,
        "recall": 0.98,
        "f1": 0.98,
        "accuracy_pct": 95.92
      },
      {
        "model": "SVM",
        "display_name": "Support Vector Machines (SVM)",
        "precision": 0.96,
        "recall": 0.96,
        "f1": 0.96,
        "accuracy_pct": 94.8
      }
    ],
    "table_4_bagging": [
      {
        "model": "Bagging_LR",
        "base_model": "LR",
        "display_name": "Bagging (LR)",
        "accuracy_pct": 94.53
      },
      {
        "model": "Bagging_DT",
        "base_model": "DT",
        "display_name": "Bagging (DT)",
        "accuracy_pct": 97.23
      },
      {
        "model": "Bagging_SVM",
        "base_model": "SVM",
        "display_name": "Bagging (SVM)",
        "accuracy_pct": 95.7
      }
    ],
    "table_5_literature": [
      {
        "reference": "Krishnamurthy [27]",
        "accuracy_pct": 78.2,
        "precision": 0.46,
        "recall": 0.48,
        "f1": 0.47,
        "is_proposed": false,
        "note_fa": "مطالعه پیشین"
      },
      {
        "reference": "Rehman [28]",
        "accuracy_pct": 88.3,
        "precision": 0.66,
        "recall": 0.86,
        "f1": 0.74,
        "is_proposed": false,
        "note_fa": "موضوع نامرتبط: تومور مغزی MRI"
      },
      {
        "reference": "Gazi [26]",
        "accuracy_pct": 71.0,
        "precision": 0.72,
        "recall": 0.72,
        "f1": 0.71,
        "is_proposed": false,
        "note_fa": "مطالعه پیشین"
      },
      {
        "reference": "Rady [30]",
        "accuracy_pct": 77.29,
        "precision": 0.44,
        "recall": 0.13,
        "f1": 0.21,
        "is_proposed": false,
        "note_fa": "مطالعه پیشین"
      },
      {
        "reference": "Han [29]",
        "accuracy_pct": 87.79,
        "precision": 0.1,
        "recall": 0.87,
        "f1": null,
        "is_proposed": false,
        "note_fa": "مقدار F-score در مقاله خالی است"
      },
      {
        "reference": "Dong [31]",
        "accuracy_pct": 76.8,
        "precision": 0.86,
        "recall": 0.68,
        "f1": 0.74,
        "is_proposed": false,
        "note_fa": "مطالعه پیشین"
      },
      {
        "reference": "HU [20]",
        "accuracy_pct": 57.9,
        "precision": 0.59,
        "recall": 0.6,
        "f1": 0.58,
        "is_proposed": false,
        "note_fa": "موضوع نامرتبط: CT کووید-۱۹"
      },
      {
        "reference": "Proposed LR (Pal 2023)",
        "accuracy_pct": 93.28,
        "precision": 0.96,
        "recall": 0.96,
        "f1": 0.96,
        "is_proposed": true,
        "note_fa": "مدل پایه مقاله"
      },
      {
        "reference": "Proposed DT (Pal 2023)",
        "accuracy_pct": 95.92,
        "precision": 0.99,
        "recall": 0.98,
        "f1": 0.98,
        "is_proposed": true,
        "note_fa": "بهترین مدل پایه مقاله"
      },
      {
        "reference": "Proposed SVM (Pal 2023)",
        "accuracy_pct": 94.8,
        "precision": 0.96,
        "recall": 0.96,
        "f1": 0.96,
        "is_proposed": true,
        "note_fa": "مدل پایه مقاله"
      }
    ],
    "fig_2_approx": {
      "LR": {
        "median": 0.931,
        "outlier_low": 0.908
      },
      "DT": {
        "median": 0.959,
        "whisker_low": 0.94,
        "whisker_high": 0.98
      },
      "SVM": {
        "median": 0.946,
        "whisker_low": 0.924,
        "whisker_high": 0.974
      }
    },
    "best_reported_accuracy_pct": 97.23
  },
  "audit_findings": [
    {
      "id": "audit-1",
      "severity": "high_risk",
      "severity_label_fa": "خطر بالای نشت داده",
      "title_fa": "حضور ستون شناسه Id در جدول ویژگی‌ها (Data Leakage)",
      "location_fa": "جدول ۱ مقاله",
      "detail_fa": "در جدول ۱ مقاله، ستون Id (با ۴۰۰ مقدار غیرخالی از نوع int64) به‌عنوان بخشی از دیتاست گزارش شده است. در نسخه خام UCI CKD، ردیف‌های ۰ تا ۲۴۹ مربوط به بیماران ckd و ردیف‌های ۲۵۰ تا ۳۹۹ مربوط به افراد notckd هستند؛ بنابراین نگه داشتن Id باعث نشت مستقیم برچسب و دقت کاذب ۱۰۰٪ می‌شود. در پیاده‌سازی ما، این ستون پیش از هر تقسیم‌بندی به‌صورت قطعی حذف شده است."
    },
    {
      "id": "audit-2",
      "severity": "method_gap",
      "severity_label_fa": "شکاف روش‌شناسی",
      "title_fa": "ادعای محاسبه CKD_EPI / eGFR بدون پیاده‌سازی و داده لازم",
      "location_fa": "مقدمه (صفحه ۵۳۵)",
      "detail_fa": "نویسنده در مقدمه ادعا می‌کند پس از تشخیص ابتلا، مقدار eGFR با فرمول CKD_EPI محاسبه می‌شود. با این حال، فرمول CKD_EPI نیازمند متغیر بیولوژیک جنس (Sex/Gender) است که در دیتاست UCI CKD اصلاً وجود ندارد و هیچ‌گونه محاسبه یا نتیجه‌ای از eGFR در بخش‌های روش‌شناسی یا نتایج مقاله ارائه نشده است."
    },
    {
      "id": "audit-3",
      "severity": "method_gap",
      "severity_label_fa": "شکاف روش‌شناسی",
      "title_fa": "عدم گزارش جزئیات پیش‌پردازش، نرمال‌سازی و ابرپارامترها",
      "location_fa": "بخش روش‌شناسی",
      "detail_fa": "دیتاست UCI CKD دارای مقادیر گمشده قابل‌توجه (مانند rbc با حدود ۳۸٪ و rc با حدود ۳۲.۵٪ مقدار گمشده) و رشته‌های خراب حاوی کاراکتر Tab و علامت سؤال است. مقاله روش جایگزینی مقادیر گمشده، کدگذاری متغیرهای کیفی، مقیاس‌بندی ویژگی‌ها (حیاتی برای LR و SVM) و ابرپارامترهای مدل‌ها را مشخص نکرده که بازتولید دقیق را ناممکن می‌سازد."
    },
    {
      "id": "audit-4",
      "severity": "editorial",
      "severity_label_fa": "خطای ویرایشی و مقایسه نامعتبر",
      "title_fa": "خطای کپی‌پیست «Phishing URLs» و مقایسه با مقالات نامرتبط",
      "location_fa": "صفحه ۵۳۸ و جدول ۵",
      "detail_fa": "در تعریف اجزای ماتریس درهم‌ریختگی (TP/TN/FP/FN)، متن مقاله به‌اشتباه از عبارت «Phishing URLs» به‌جای بیماری مزمن کلیه استفاده کرده است. همچنین در جدول ۵، دقت مدل CKD با پژوهش‌هایی در دامنه‌های کاملاً متفاوت مانند MRI تومور مغزی [28] و CT کووید-۱۹ [20] مقایسه شده که از نظر علمی مقایسه معتبری محسوب نمی‌شود."
    },
    {
      "id": "audit-5",
      "severity": "method_gap",
      "severity_label_fa": "عدم انطباق استاندارد بالینی",
      "title_fa": "وارونه‌سازی برچسب هدف (Target Label Inversion)",
      "location_fa": "صفحه ۵۳۶",
      "detail_fa": "در متن مقاله مقدار «1» به افراد سالم (normal) و مقدار «0» به بیماران (sickness) نسبت داده شده است. در استانداردهای یادگیری ماشین پزشکی، کلاس مثبت (1) باید بیماری (ckd) باشد تا حساسیت (Recall/Sensitivity) نشان‌دهنده نرخ شناسایی درست بیماران باشد. در پروژه ما برچسب به‌صورت استاندارد ckd=1 و notckd=0 تعریف شده است."
    },
    {
      "id": "audit-6",
      "severity": "editorial",
      "severity_label_fa": "ناهماهنگی آماری و جدولی",
      "title_fa": "خطاهای جدول ۱ و تناقض شاخص‌های جدول ۳",
      "location_fa": "جدول‌های ۱ و ۳",
      "detail_fa": "در جدول ۱، متغیر عددی فشار خون (bp) زیر مجموعه ویژگی‌های کیفی فهرست شده و ستون هدف (classification) در هر دو نیمه جدول تکرار شده است. همچنین در جدول ۳، مقادیر Precision/Recall/F1 مدل LR (۰.۹۶) بالاتر از Accuracy گزارش‌شده آن (۹۳.۲۸٪) هستند که احتمالاً ناشی از ترکیب گزارش Holdout با میانگین اعتبارسنجی متقابل است."
    }
  ],
  "summary_kpis": {
    "dataset_rows": 400,
    "dataset_features": 24,
    "ckd_count": 250,
    "notckd_count": 150,
    "paper_best_accuracy_pct": 97.23,
    "our_baseline_best_cv_model": "LR",
    "our_best_model_key": "Tuned_SVM",
    "our_best_model_name": "Tuned SVM",
    "our_best_cv_accuracy_pct": 100.0,
    "our_best_holdout_accuracy_pct": 100.0,
    "our_best_holdout_roc_auc": 1.0,
    "our_best_holdout_recall": 1.0,
    "selected_original_feature_count": 24,
    "selected_transformed_feature_count": 34
  },
  "eda": {
    "n_rows": 400,
    "n_features": 24,
    "n_numeric_features": 14,
    "n_categorical_features": 10,
    "id_column_present": false,
    "class_distribution": {
      "ckd_1": 250,
      "ckd_pct": 62.5,
      "notckd_0": 150,
      "notckd_pct": 37.5
    },
    "total_feature_cells": 9600,
    "total_missing_cells": 1012,
    "overall_missing_pct": 10.54,
    "complete_cases_count": 158,
    "complete_cases_pct": 39.5,
    "duplicate_rows_full": 0,
    "duplicate_rows_features": 0,
    "missing_by_column": [
      {
        "column": "rbc",
        "name_en": "Red Blood Cells",
        "name_fa": "گلبول قرمز ادرار",
        "kind": "categorical",
        "missing_count": 152,
        "missing_pct": 38.0,
        "missing_ckd_count": 143,
        "missing_ckd_pct": 57.2,
        "missing_notckd_count": 9,
        "missing_notckd_pct": 6.0
      },
      {
        "column": "rc",
        "name_en": "Red Blood Cell Count",
        "name_fa": "شمارش گلبول قرمز",
        "kind": "numeric",
        "missing_count": 131,
        "missing_pct": 32.75,
        "missing_ckd_count": 124,
        "missing_ckd_pct": 49.6,
        "missing_notckd_count": 7,
        "missing_notckd_pct": 4.67
      },
      {
        "column": "wc",
        "name_en": "White Blood Cell Count",
        "name_fa": "شمارش گلبول سفید",
        "kind": "numeric",
        "missing_count": 106,
        "missing_pct": 26.5,
        "missing_ckd_count": 99,
        "missing_ckd_pct": 39.6,
        "missing_notckd_count": 7,
        "missing_notckd_pct": 4.67
      },
      {
        "column": "pot",
        "name_en": "Potassium",
        "name_fa": "پتاسیم سرم",
        "kind": "numeric",
        "missing_count": 88,
        "missing_pct": 22.0,
        "missing_ckd_count": 83,
        "missing_ckd_pct": 33.2,
        "missing_notckd_count": 5,
        "missing_notckd_pct": 3.33
      },
      {
        "column": "sod",
        "name_en": "Sodium",
        "name_fa": "سدیم سرم",
        "kind": "numeric",
        "missing_count": 87,
        "missing_pct": 21.75,
        "missing_ckd_count": 82,
        "missing_ckd_pct": 32.8,
        "missing_notckd_count": 5,
        "missing_notckd_pct": 3.33
      },
      {
        "column": "pcv",
        "name_en": "Packed Cell Volume",
        "name_fa": "هماتوکریت (PCV)",
        "kind": "numeric",
        "missing_count": 71,
        "missing_pct": 17.75,
        "missing_ckd_count": 67,
        "missing_ckd_pct": 26.8,
        "missing_notckd_count": 4,
        "missing_notckd_pct": 2.67
      },
      {
        "column": "pc",
        "name_en": "Pus Cell",
        "name_fa": "سلول چرکی ادرار",
        "kind": "categorical",
        "missing_count": 65,
        "missing_pct": 16.25,
        "missing_ckd_count": 56,
        "missing_ckd_pct": 22.4,
        "missing_notckd_count": 9,
        "missing_notckd_pct": 6.0
      },
      {
        "column": "hemo",
        "name_en": "Hemoglobin",
        "name_fa": "هموگلوبین",
        "kind": "numeric",
        "missing_count": 52,
        "missing_pct": 13.0,
        "missing_ckd_count": 46,
        "missing_ckd_pct": 18.4,
        "missing_notckd_count": 6,
        "missing_notckd_pct": 4.0
      },
      {
        "column": "su",
        "name_en": "Sugar",
        "name_fa": "قند ادرار",
        "kind": "numeric",
        "missing_count": 49,
        "missing_pct": 12.25,
        "missing_ckd_count": 44,
        "missing_ckd_pct": 17.6,
        "missing_notckd_count": 5,
        "missing_notckd_pct": 3.33
      },
      {
        "column": "sg",
        "name_en": "Specific Gravity",
        "name_fa": "وزن مخصوص ادرار",
        "kind": "numeric",
        "missing_count": 47,
        "missing_pct": 11.75,
        "missing_ckd_count": 42,
        "missing_ckd_pct": 16.8,
        "missing_notckd_count": 5,
        "missing_notckd_pct": 3.33
      },
      {
        "column": "al",
        "name_en": "Albumin",
        "name_fa": "آلبومین ادرار",
        "kind": "numeric",
        "missing_count": 46,
        "missing_pct": 11.5,
        "missing_ckd_count": 41,
        "missing_ckd_pct": 16.4,
        "missing_notckd_count": 5,
        "missing_notckd_pct": 3.33
      },
      {
        "column": "bgr",
        "name_en": "Blood Glucose Random",
        "name_fa": "قند خون تصادفی",
        "kind": "numeric",
        "missing_count": 44,
        "missing_pct": 11.0,
        "missing_ckd_count": 38,
        "missing_ckd_pct": 15.2,
        "missing_notckd_count": 6,
        "missing_notckd_pct": 4.0
      },
      {
        "column": "bu",
        "name_en": "Blood Urea",
        "name_fa": "اوره خون",
        "kind": "numeric",
        "missing_count": 19,
        "missing_pct": 4.75,
        "missing_ckd_count": 13,
        "missing_ckd_pct": 5.2,
        "missing_notckd_count": 6,
        "missing_notckd_pct": 4.0
      },
      {
        "column": "sc",
        "name_en": "Serum Creatinine",
        "name_fa": "کراتینین سرم",
        "kind": "numeric",
        "missing_count": 17,
        "missing_pct": 4.25,
        "missing_ckd_count": 12,
        "missing_ckd_pct": 4.8,
        "missing_notckd_count": 5,
        "missing_notckd_pct": 3.33
      },
      {
        "column": "bp",
        "name_en": "Blood Pressure",
        "name_fa": "فشار خون دیاستولیک",
        "kind": "numeric",
        "missing_count": 12,
        "missing_pct": 3.0,
        "missing_ckd_count": 10,
        "missing_ckd_pct": 4.0,
        "missing_notckd_count": 2,
        "missing_notckd_pct": 1.33
      },
      {
        "column": "age",
        "name_en": "Age",
        "name_fa": "سن",
        "kind": "numeric",
        "missing_count": 9,
        "missing_pct": 2.25,
        "missing_ckd_count": 8,
        "missing_ckd_pct": 3.2,
        "missing_notckd_count": 1,
        "missing_notckd_pct": 0.67
      },
      {
        "column": "ba",
        "name_en": "Bacteria",
        "name_fa": "باکتری ادرار",
        "kind": "categorical",
        "missing_count": 4,
        "missing_pct": 1.0,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 4,
        "missing_notckd_pct": 2.67
      },
      {
        "column": "pcc",
        "name_en": "Pus Cell Clumps",
        "name_fa": "توده سلول‌های چرکی",
        "kind": "categorical",
        "missing_count": 4,
        "missing_pct": 1.0,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 4,
        "missing_notckd_pct": 2.67
      },
      {
        "column": "cad",
        "name_en": "Coronary Artery Disease",
        "name_fa": "بیماری عروق کرونر",
        "kind": "categorical",
        "missing_count": 2,
        "missing_pct": 0.5,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 2,
        "missing_notckd_pct": 1.33
      },
      {
        "column": "dm",
        "name_en": "Diabetes Mellitus",
        "name_fa": "دیابت شیرین",
        "kind": "categorical",
        "missing_count": 2,
        "missing_pct": 0.5,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 2,
        "missing_notckd_pct": 1.33
      },
      {
        "column": "htn",
        "name_en": "Hypertension",
        "name_fa": "پرفشاری خون",
        "kind": "categorical",
        "missing_count": 2,
        "missing_pct": 0.5,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 2,
        "missing_notckd_pct": 1.33
      },
      {
        "column": "ane",
        "name_en": "Anemia",
        "name_fa": "کم‌خونی",
        "kind": "categorical",
        "missing_count": 1,
        "missing_pct": 0.25,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 1,
        "missing_notckd_pct": 0.67
      },
      {
        "column": "appet",
        "name_en": "Appetite",
        "name_fa": "وضعیت اشتها",
        "kind": "categorical",
        "missing_count": 1,
        "missing_pct": 0.25,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 1,
        "missing_notckd_pct": 0.67
      },
      {
        "column": "pe",
        "name_en": "Pedal Edema",
        "name_fa": "ادم (ورم) پا",
        "kind": "categorical",
        "missing_count": 1,
        "missing_pct": 0.25,
        "missing_ckd_count": 0,
        "missing_ckd_pct": 0.0,
        "missing_notckd_count": 1,
        "missing_notckd_pct": 0.67
      }
    ],
    "numeric_stats": {
      "age": {
        "count": 391,
        "missing": 9,
        "mean": 51.4834,
        "median": 55.0,
        "std": 17.1697,
        "min": 2.0,
        "q25": 42.0,
        "q75": 64.5,
        "max": 90.0,
        "median_ckd": 59.0,
        "median_notckd": 46.0
      },
      "bp": {
        "count": 388,
        "missing": 12,
        "mean": 76.4691,
        "median": 80.0,
        "std": 13.6836,
        "min": 50.0,
        "q25": 70.0,
        "q75": 80.0,
        "max": 180.0,
        "median_ckd": 80.0,
        "median_notckd": 70.0
      },
      "sg": {
        "count": 353,
        "missing": 47,
        "mean": 1.0174,
        "median": 1.02,
        "std": 0.0057,
        "min": 1.005,
        "q25": 1.01,
        "q75": 1.02,
        "max": 1.025,
        "median_ckd": 1.015,
        "median_notckd": 1.02
      },
      "al": {
        "count": 354,
        "missing": 46,
        "mean": 1.0169,
        "median": 0.0,
        "std": 1.3527,
        "min": 0.0,
        "q25": 0.0,
        "q75": 2.0,
        "max": 5.0,
        "median_ckd": 2.0,
        "median_notckd": 0.0
      },
      "su": {
        "count": 351,
        "missing": 49,
        "mean": 0.4501,
        "median": 0.0,
        "std": 1.0992,
        "min": 0.0,
        "q25": 0.0,
        "q75": 0.0,
        "max": 5.0,
        "median_ckd": 0.0,
        "median_notckd": 0.0
      },
      "bgr": {
        "count": 356,
        "missing": 44,
        "mean": 148.0365,
        "median": 121.0,
        "std": 79.2817,
        "min": 22.0,
        "q25": 99.0,
        "q75": 163.0,
        "max": 490.0,
        "median_ckd": 143.5,
        "median_notckd": 107.5
      },
      "bu": {
        "count": 381,
        "missing": 19,
        "mean": 57.4257,
        "median": 42.0,
        "std": 50.503,
        "min": 1.5,
        "q25": 27.0,
        "q75": 66.0,
        "max": 391.0,
        "median_ckd": 53.0,
        "median_notckd": 33.0
      },
      "sc": {
        "count": 383,
        "missing": 17,
        "mean": 3.0725,
        "median": 1.3,
        "std": 5.7411,
        "min": 0.4,
        "q25": 0.9,
        "q75": 2.8,
        "max": 76.0,
        "median_ckd": 2.25,
        "median_notckd": 0.9
      },
      "sod": {
        "count": 313,
        "missing": 87,
        "mean": 137.5288,
        "median": 138.0,
        "std": 10.4088,
        "min": 4.5,
        "q25": 135.0,
        "q75": 142.0,
        "max": 163.0,
        "median_ckd": 136.0,
        "median_notckd": 141.0
      },
      "pot": {
        "count": 312,
        "missing": 88,
        "mean": 4.6272,
        "median": 4.4,
        "std": 3.1939,
        "min": 2.5,
        "q25": 3.8,
        "q75": 4.9,
        "max": 47.0,
        "median_ckd": 4.3,
        "median_notckd": 4.5
      },
      "hemo": {
        "count": 348,
        "missing": 52,
        "mean": 12.5264,
        "median": 12.65,
        "std": 2.9126,
        "min": 3.1,
        "q25": 10.3,
        "q75": 15.0,
        "max": 17.8,
        "median_ckd": 10.9,
        "median_notckd": 15.0
      },
      "pcv": {
        "count": 329,
        "missing": 71,
        "mean": 38.8845,
        "median": 40.0,
        "std": 8.9901,
        "min": 9.0,
        "q25": 32.0,
        "q75": 45.0,
        "max": 54.0,
        "median_ckd": 33.0,
        "median_notckd": 46.0
      },
      "wc": {
        "count": 294,
        "missing": 106,
        "mean": 8406.1224,
        "median": 8000.0,
        "std": 2944.4742,
        "min": 2200.0,
        "q25": 6500.0,
        "q75": 9800.0,
        "max": 26400.0,
        "median_ckd": 8800.0,
        "median_notckd": 7500.0
      },
      "rc": {
        "count": 269,
        "missing": 131,
        "mean": 4.7074,
        "median": 4.8,
        "std": 1.0253,
        "min": 2.1,
        "q25": 3.9,
        "q75": 5.4,
        "max": 8.0,
        "median_ckd": 3.9,
        "median_notckd": 5.3
      }
    },
    "categorical_stats": {
      "rbc": {
        "non_null": 248,
        "missing": 152,
        "counts": {
          "normal": 201,
          "missing": 152,
          "abnormal": 47
        }
      },
      "pc": {
        "non_null": 335,
        "missing": 65,
        "counts": {
          "normal": 259,
          "abnormal": 76,
          "missing": 65
        }
      },
      "pcc": {
        "non_null": 396,
        "missing": 4,
        "counts": {
          "notpresent": 354,
          "present": 42,
          "missing": 4
        }
      },
      "ba": {
        "non_null": 396,
        "missing": 4,
        "counts": {
          "notpresent": 374,
          "present": 22,
          "missing": 4
        }
      },
      "htn": {
        "non_null": 398,
        "missing": 2,
        "counts": {
          "no": 251,
          "yes": 147,
          "missing": 2
        }
      },
      "dm": {
        "non_null": 398,
        "missing": 2,
        "counts": {
          "no": 261,
          "yes": 137,
          "missing": 2
        }
      },
      "cad": {
        "non_null": 398,
        "missing": 2,
        "counts": {
          "no": 364,
          "yes": 34,
          "missing": 2
        }
      },
      "appet": {
        "non_null": 399,
        "missing": 1,
        "counts": {
          "good": 317,
          "poor": 82,
          "missing": 1
        }
      },
      "pe": {
        "non_null": 399,
        "missing": 1,
        "counts": {
          "no": 323,
          "yes": 76,
          "missing": 1
        }
      },
      "ane": {
        "non_null": 399,
        "missing": 1,
        "counts": {
          "no": 339,
          "yes": 60,
          "missing": 1
        }
      }
    },
    "cleaning_report": {
      "raw_shape": [
        400,
        25
      ],
      "raw_columns": [
        "age",
        "bp",
        "sg",
        "al",
        "su",
        "rbc",
        "pc",
        "pcc",
        "ba",
        "bgr",
        "bu",
        "sc",
        "sod",
        "pot",
        "hemo",
        "pcv",
        "wbcc",
        "rbcc",
        "htn",
        "dm",
        "cad",
        "appet",
        "pe",
        "ane",
        "class"
      ],
      "clean_shape": [
        400,
        25
      ],
      "dropped_id_columns": [],
      "class_counts": {
        "0": 150,
        "1": 250
      },
      "target_mapping": {
        "ckd": 1,
        "notckd": 0
      },
      "anomalies_detected": {
        "tab_char_cells": 3,
        "question_mark_cells": 0,
        "whitespace_dirty_cells": 3,
        "numeric_coercion_new_nans": {},
        "raw_target_value_counts": {
          "'ckd'": 248,
          "'notckd'": 150,
          "'ckd\\t'": 2
        }
      },
      "total_missing_cells": 1012,
      "complete_cases_count": 158,
      "source": "ucimlrepo:id=336"
    }
  },
  "baseline": {
    "protocol": {
      "random_state": 42,
      "test_size": 0.2,
      "cv_folds": 10,
      "n_total": 400,
      "n_train": 320,
      "n_test": 80,
      "pos_label": 1,
      "pos_label_meaning": "ckd (diseased)",
      "id_dropped": true,
      "bagging_n_estimators": 50,
      "preprocessing": {
        "numeric": "SimpleImputer(strategy='median') + StandardScaler (for LR/SVM)",
        "categorical": "SimpleImputer(strategy='most_frequent') + OneHotEncoder(handle_unknown='ignore')"
      }
    },
    "paper_reference": {
      "table_3_base": [
        {
          "model": "LR",
          "display_name": "Logistic Regression (LR)",
          "precision": 0.96,
          "recall": 0.96,
          "f1": 0.96,
          "accuracy_pct": 93.28
        },
        {
          "model": "DT",
          "display_name": "Decision Tree (DT)",
          "precision": 0.99,
          "recall": 0.98,
          "f1": 0.98,
          "accuracy_pct": 95.92
        },
        {
          "model": "SVM",
          "display_name": "Support Vector Machines (SVM)",
          "precision": 0.96,
          "recall": 0.96,
          "f1": 0.96,
          "accuracy_pct": 94.8
        }
      ],
      "table_4_bagging": [
        {
          "model": "Bagging_LR",
          "base_model": "LR",
          "display_name": "Bagging (LR)",
          "accuracy_pct": 94.53
        },
        {
          "model": "Bagging_DT",
          "base_model": "DT",
          "display_name": "Bagging (DT)",
          "accuracy_pct": 97.23
        },
        {
          "model": "Bagging_SVM",
          "base_model": "SVM",
          "display_name": "Bagging (SVM)",
          "accuracy_pct": 95.7
        }
      ],
      "fig_2_approx": {
        "LR": {
          "median": 0.931,
          "outlier_low": 0.908
        },
        "DT": {
          "median": 0.959,
          "whisker_low": 0.94,
          "whisker_high": 0.98
        },
        "SVM": {
          "median": 0.946,
          "whisker_low": 0.924,
          "whisker_high": 0.974
        }
      }
    },
    "models": {
      "LR": {
        "key": "LR",
        "display_name": "Logistic Regression (LR)",
        "group": "base",
        "base_model": "LR",
        "scaled_numeric": true,
        "cv_train": {
          "accuracy_folds": [
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 1.0,
          "accuracy_std": 0.0,
          "accuracy_pct_mean": 100.0,
          "accuracy_pct_std": 0.0,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 1.0,
          "recall_std": 0.0,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 1.0,
          "f1_std": 0.0,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "cv_full_reference": {
          "accuracy_folds": [
            1.0,
            0.975,
            1.0,
            1.0,
            1.0,
            0.95,
            0.975,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            97.5,
            100.0,
            100.0,
            100.0,
            95.0,
            97.5,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.99,
          "accuracy_std": 0.0175,
          "accuracy_pct_mean": 99.0,
          "accuracy_pct_std": 1.75,
          "precision_mean": 0.9962,
          "precision_std": 0.0122,
          "recall_mean": 0.988,
          "recall_std": 0.027,
          "specificity_mean": 0.9933,
          "specificity_std": 0.0211,
          "f1_mean": 0.9918,
          "f1_std": 0.0144,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "holdout_test": {
          "accuracy": 0.9875,
          "accuracy_pct": 98.75,
          "precision": 1.0,
          "recall": 0.98,
          "sensitivity": 0.98,
          "specificity": 1.0,
          "f1": 0.9899,
          "roc_auc": 1.0,
          "confusion_matrix": {
            "tp": 49,
            "tn": 30,
            "fp": 0,
            "fn": 1,
            "matrix": [
              [
                30,
                0
              ],
              [
                1,
                49
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              1.0
            ],
            "tpr": [
              0.0,
              0.02,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.4008,
              0.00032
            ],
            "auc": 1.0
          }
        }
      },
      "DT": {
        "key": "DT",
        "display_name": "Decision Tree (DT)",
        "group": "base",
        "base_model": "DT",
        "scaled_numeric": false,
        "cv_train": {
          "accuracy_folds": [
            1.0,
            0.9688,
            0.9375,
            0.9688,
            0.9688,
            0.9375,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            96.88,
            93.75,
            96.88,
            96.88,
            93.75,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9781,
          "accuracy_std": 0.0257,
          "accuracy_pct_mean": 97.81,
          "accuracy_pct_std": 2.57,
          "precision_mean": 0.9852,
          "precision_std": 0.0238,
          "recall_mean": 0.98,
          "recall_std": 0.0258,
          "specificity_mean": 0.975,
          "specificity_std": 0.0403,
          "f1_mean": 0.9824,
          "f1_std": 0.0206,
          "roc_auc_mean": 0.9775,
          "roc_auc_std": 0.0275
        },
        "cv_full_reference": {
          "accuracy_folds": [
            0.975,
            1.0,
            1.0,
            1.0,
            0.975,
            0.975,
            0.95,
            1.0,
            1.0,
            0.975
          ],
          "accuracy_pct_folds": [
            97.5,
            100.0,
            100.0,
            100.0,
            97.5,
            97.5,
            95.0,
            100.0,
            100.0,
            97.5
          ],
          "accuracy_mean": 0.985,
          "accuracy_std": 0.0175,
          "accuracy_pct_mean": 98.5,
          "accuracy_pct_std": 1.75,
          "precision_mean": 0.9811,
          "precision_std": 0.0265,
          "recall_mean": 0.996,
          "recall_std": 0.0126,
          "specificity_mean": 0.9667,
          "specificity_std": 0.0471,
          "f1_mean": 0.9882,
          "f1_std": 0.0136,
          "roc_auc_mean": 0.9813,
          "roc_auc_std": 0.0228
        },
        "holdout_test": {
          "accuracy": 0.975,
          "accuracy_pct": 97.5,
          "precision": 1.0,
          "recall": 0.96,
          "sensitivity": 0.96,
          "specificity": 1.0,
          "f1": 0.9796,
          "roc_auc": 0.98,
          "confusion_matrix": {
            "tp": 48,
            "tn": 30,
            "fp": 0,
            "fn": 2,
            "matrix": [
              [
                30,
                0
              ],
              [
                2,
                48
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              1.0
            ],
            "tpr": [
              0.0,
              0.96,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.0
            ],
            "auc": 0.98
          }
        }
      },
      "SVM": {
        "key": "SVM",
        "display_name": "Support Vector Machine (SVM)",
        "group": "base",
        "base_model": "SVM",
        "scaled_numeric": true,
        "cv_train": {
          "accuracy_folds": [
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 1.0,
          "accuracy_std": 0.0,
          "accuracy_pct_mean": 100.0,
          "accuracy_pct_std": 0.0,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 1.0,
          "recall_std": 0.0,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 1.0,
          "f1_std": 0.0,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "cv_full_reference": {
          "accuracy_folds": [
            1.0,
            0.975,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            97.5,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9975,
          "accuracy_std": 0.0079,
          "accuracy_pct_mean": 99.75,
          "accuracy_pct_std": 0.79,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 0.996,
          "recall_std": 0.0126,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 0.998,
          "f1_std": 0.0065,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "holdout_test": {
          "accuracy": 1.0,
          "accuracy_pct": 100.0,
          "precision": 1.0,
          "recall": 1.0,
          "sensitivity": 1.0,
          "specificity": 1.0,
          "f1": 1.0,
          "roc_auc": 1.0,
          "confusion_matrix": {
            "tp": 50,
            "tn": 30,
            "fp": 0,
            "fn": 0,
            "matrix": [
              [
                30,
                0
              ],
              [
                0,
                50
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              1.0
            ],
            "tpr": [
              0.0,
              0.02,
              0.8,
              0.84,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.99639,
              0.99589,
              0.53004,
              0.00025
            ],
            "auc": 1.0
          }
        }
      },
      "Bagging_LR": {
        "key": "Bagging_LR",
        "display_name": "Bagging (LR)",
        "group": "bagging",
        "base_model": "LR",
        "scaled_numeric": true,
        "cv_train": {
          "accuracy_folds": [
            1.0,
            1.0,
            1.0,
            1.0,
            0.9688,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            100.0,
            100.0,
            100.0,
            96.88,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9969,
          "accuracy_std": 0.0099,
          "accuracy_pct_mean": 99.69,
          "accuracy_pct_std": 0.99,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 0.995,
          "recall_std": 0.0158,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 0.9974,
          "f1_std": 0.0081,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "cv_full_reference": {
          "accuracy_folds": [
            1.0,
            0.975,
            1.0,
            1.0,
            1.0,
            0.975,
            0.975,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            97.5,
            100.0,
            100.0,
            100.0,
            97.5,
            97.5,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9925,
          "accuracy_std": 0.0121,
          "accuracy_pct_mean": 99.25,
          "accuracy_pct_std": 1.21,
          "precision_mean": 0.9962,
          "precision_std": 0.0122,
          "recall_mean": 0.992,
          "recall_std": 0.0169,
          "specificity_mean": 0.9933,
          "specificity_std": 0.0211,
          "f1_mean": 0.994,
          "f1_std": 0.0097,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "holdout_test": {
          "accuracy": 0.9875,
          "accuracy_pct": 98.75,
          "precision": 1.0,
          "recall": 0.98,
          "sensitivity": 0.98,
          "specificity": 1.0,
          "f1": 0.9899,
          "roc_auc": 1.0,
          "confusion_matrix": {
            "tp": 49,
            "tn": 30,
            "fp": 0,
            "fn": 1,
            "matrix": [
              [
                30,
                0
              ],
              [
                1,
                49
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              1.0
            ],
            "tpr": [
              0.0,
              0.02,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.386,
              0.00034
            ],
            "auc": 1.0
          }
        }
      },
      "Bagging_DT": {
        "key": "Bagging_DT",
        "display_name": "Bagging (DT)",
        "group": "bagging",
        "base_model": "DT",
        "scaled_numeric": false,
        "cv_train": {
          "accuracy_folds": [
            0.9688,
            1.0,
            0.9688,
            1.0,
            0.9688,
            0.9062,
            0.9688,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            96.88,
            100.0,
            96.88,
            100.0,
            96.88,
            90.62,
            96.88,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9781,
          "accuracy_std": 0.0296,
          "accuracy_pct_mean": 97.81,
          "accuracy_pct_std": 2.96,
          "precision_mean": 0.9805,
          "precision_std": 0.0253,
          "recall_mean": 0.985,
          "recall_std": 0.0337,
          "specificity_mean": 0.9667,
          "specificity_std": 0.043,
          "f1_mean": 0.9824,
          "f1_std": 0.0242,
          "roc_auc_mean": 0.9931,
          "roc_auc_std": 0.0142
        },
        "cv_full_reference": {
          "accuracy_folds": [
            0.975,
            1.0,
            1.0,
            1.0,
            0.975,
            0.95,
            0.95,
            0.975,
            1.0,
            0.975
          ],
          "accuracy_pct_folds": [
            97.5,
            100.0,
            100.0,
            100.0,
            97.5,
            95.0,
            95.0,
            97.5,
            100.0,
            97.5
          ],
          "accuracy_mean": 0.98,
          "accuracy_std": 0.0197,
          "accuracy_pct_mean": 98.0,
          "accuracy_pct_std": 1.97,
          "precision_mean": 0.9809,
          "precision_std": 0.0267,
          "recall_mean": 0.988,
          "recall_std": 0.0193,
          "specificity_mean": 0.9667,
          "specificity_std": 0.0471,
          "f1_mean": 0.9842,
          "f1_std": 0.0155,
          "roc_auc_mean": 0.9937,
          "roc_auc_std": 0.0162
        },
        "holdout_test": {
          "accuracy": 0.9875,
          "accuracy_pct": 98.75,
          "precision": 1.0,
          "recall": 0.98,
          "sensitivity": 0.98,
          "specificity": 1.0,
          "f1": 0.9899,
          "roc_auc": 0.9993,
          "confusion_matrix": {
            "tp": 49,
            "tn": 30,
            "fp": 0,
            "fn": 1,
            "matrix": [
              [
                30,
                0
              ],
              [
                1,
                49
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.03333,
              0.03333,
              0.1,
              1.0
            ],
            "tpr": [
              0.0,
              0.72,
              0.76,
              0.86,
              0.88,
              0.92,
              0.98,
              0.98,
              1.0,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.96,
              0.94,
              0.92,
              0.88,
              0.74,
              0.44,
              0.36,
              0.04,
              0.0
            ],
            "auc": 0.9993
          }
        }
      },
      "Bagging_SVM": {
        "key": "Bagging_SVM",
        "display_name": "Bagging (SVM)",
        "group": "bagging",
        "base_model": "SVM",
        "scaled_numeric": true,
        "cv_train": {
          "accuracy_folds": [
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 1.0,
          "accuracy_std": 0.0,
          "accuracy_pct_mean": 100.0,
          "accuracy_pct_std": 0.0,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 1.0,
          "recall_std": 0.0,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 1.0,
          "f1_std": 0.0,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "cv_full_reference": {
          "accuracy_folds": [
            1.0,
            0.975,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            97.5,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9975,
          "accuracy_std": 0.0079,
          "accuracy_pct_mean": 99.75,
          "accuracy_pct_std": 0.79,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 0.996,
          "recall_std": 0.0126,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 0.998,
          "f1_std": 0.0065,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "holdout_test": {
          "accuracy": 1.0,
          "accuracy_pct": 100.0,
          "precision": 1.0,
          "recall": 1.0,
          "sensitivity": 1.0,
          "specificity": 1.0,
          "f1": 1.0,
          "roc_auc": 1.0,
          "confusion_matrix": {
            "tp": 50,
            "tn": 30,
            "fp": 0,
            "fn": 0,
            "matrix": [
              [
                30,
                0
              ],
              [
                0,
                50
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              1.0
            ],
            "tpr": [
              0.0,
              0.02,
              0.76,
              0.8,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.99748,
              0.99572,
              0.57363,
              0.00023
            ],
            "auc": 1.0
          }
        }
      }
    }
  },
  "improved": {
    "protocol": {
      "random_state": 42,
      "test_size": 0.2,
      "cv_folds": 10,
      "selection_criterion": "CV ROC-AUC -> CV Accuracy -> CV Recall -> Lower Complexity (train split only)",
      "id_dropped": true,
      "gridsearch_scoring": "roc_auc"
    },
    "best_model_key": "Tuned_SVM",
    "best_model_name": "Tuned SVM",
    "ablation_feature_selection": [
      {
        "model": "LR",
        "imputer": "median",
        "k": "6",
        "accuracy_pct_mean": 97.5,
        "accuracy_pct_std": 2.47,
        "recall_mean": 0.98,
        "specificity_mean": 0.9667,
        "f1_mean": 0.9801,
        "roc_auc_mean": 0.9958,
        "roc_auc_std": 0.0083
      },
      {
        "model": "LR",
        "imputer": "median",
        "k": "10",
        "accuracy_pct_mean": 98.44,
        "accuracy_pct_std": 1.65,
        "recall_mean": 0.99,
        "specificity_mean": 0.975,
        "f1_mean": 0.9876,
        "roc_auc_mean": 0.9963,
        "roc_auc_std": 0.008
      },
      {
        "model": "LR",
        "imputer": "median",
        "k": "14",
        "accuracy_pct_mean": 98.12,
        "accuracy_pct_std": 2.19,
        "recall_mean": 0.98,
        "specificity_mean": 0.9833,
        "f1_mean": 0.9847,
        "roc_auc_mean": 0.9992,
        "roc_auc_std": 0.0026
      },
      {
        "model": "LR",
        "imputer": "median",
        "k": "all",
        "accuracy_pct_mean": 100.0,
        "accuracy_pct_std": 0.0,
        "recall_mean": 1.0,
        "specificity_mean": 1.0,
        "f1_mean": 1.0,
        "roc_auc_mean": 1.0,
        "roc_auc_std": 0.0
      },
      {
        "model": "LR",
        "imputer": "knn",
        "k": "6",
        "accuracy_pct_mean": 97.81,
        "accuracy_pct_std": 3.31,
        "recall_mean": 0.98,
        "specificity_mean": 0.975,
        "f1_mean": 0.9823,
        "roc_auc_mean": 0.995,
        "roc_auc_std": 0.013
      },
      {
        "model": "LR",
        "imputer": "knn",
        "k": "10",
        "accuracy_pct_mean": 98.75,
        "accuracy_pct_std": 2.19,
        "recall_mean": 0.985,
        "specificity_mean": 0.9917,
        "f1_mean": 0.9897,
        "roc_auc_mean": 0.9954,
        "roc_auc_std": 0.0131
      },
      {
        "model": "LR",
        "imputer": "knn",
        "k": "14",
        "accuracy_pct_mean": 99.06,
        "accuracy_pct_std": 2.11,
        "recall_mean": 0.985,
        "specificity_mean": 1.0,
        "f1_mean": 0.9922,
        "roc_auc_mean": 0.9979,
        "roc_auc_std": 0.0066
      },
      {
        "model": "LR",
        "imputer": "knn",
        "k": "all",
        "accuracy_pct_mean": 99.69,
        "accuracy_pct_std": 0.99,
        "recall_mean": 0.995,
        "specificity_mean": 1.0,
        "f1_mean": 0.9974,
        "roc_auc_mean": 0.9988,
        "roc_auc_std": 0.004
      },
      {
        "model": "DT",
        "imputer": "median",
        "k": "6",
        "accuracy_pct_mean": 97.19,
        "accuracy_pct_std": 3.74,
        "recall_mean": 0.98,
        "specificity_mean": 0.9583,
        "f1_mean": 0.9775,
        "roc_auc_mean": 0.9692,
        "roc_auc_std": 0.0405
      },
      {
        "model": "DT",
        "imputer": "median",
        "k": "10",
        "accuracy_pct_mean": 97.81,
        "accuracy_pct_std": 2.11,
        "recall_mean": 0.985,
        "specificity_mean": 0.9667,
        "f1_mean": 0.9826,
        "roc_auc_mean": 0.9758,
        "roc_auc_std": 0.0237
      },
      {
        "model": "DT",
        "imputer": "median",
        "k": "14",
        "accuracy_pct_mean": 98.12,
        "accuracy_pct_std": 2.64,
        "recall_mean": 0.985,
        "specificity_mean": 0.975,
        "f1_mean": 0.9849,
        "roc_auc_mean": 0.98,
        "roc_auc_std": 0.0267
      },
      {
        "model": "DT",
        "imputer": "median",
        "k": "all",
        "accuracy_pct_mean": 97.81,
        "accuracy_pct_std": 2.57,
        "recall_mean": 0.98,
        "specificity_mean": 0.975,
        "f1_mean": 0.9824,
        "roc_auc_mean": 0.9775,
        "roc_auc_std": 0.0275
      },
      {
        "model": "DT",
        "imputer": "knn",
        "k": "6",
        "accuracy_pct_mean": 96.25,
        "accuracy_pct_std": 3.23,
        "recall_mean": 0.97,
        "specificity_mean": 0.95,
        "f1_mean": 0.9699,
        "roc_auc_mean": 0.96,
        "roc_auc_std": 0.0331
      },
      {
        "model": "DT",
        "imputer": "knn",
        "k": "10",
        "accuracy_pct_mean": 95.94,
        "accuracy_pct_std": 3.62,
        "recall_mean": 0.97,
        "specificity_mean": 0.9417,
        "f1_mean": 0.9675,
        "roc_auc_mean": 0.9558,
        "roc_auc_std": 0.0389
      },
      {
        "model": "DT",
        "imputer": "knn",
        "k": "14",
        "accuracy_pct_mean": 95.31,
        "accuracy_pct_std": 2.66,
        "recall_mean": 0.965,
        "specificity_mean": 0.9333,
        "f1_mean": 0.9624,
        "roc_auc_mean": 0.9492,
        "roc_auc_std": 0.0262
      },
      {
        "model": "DT",
        "imputer": "knn",
        "k": "all",
        "accuracy_pct_mean": 96.88,
        "accuracy_pct_std": 3.29,
        "recall_mean": 0.975,
        "specificity_mean": 0.9583,
        "f1_mean": 0.9749,
        "roc_auc_mean": 0.9667,
        "roc_auc_std": 0.0338
      },
      {
        "model": "SVM",
        "imputer": "median",
        "k": "6",
        "accuracy_pct_mean": 97.81,
        "accuracy_pct_std": 2.57,
        "recall_mean": 0.985,
        "specificity_mean": 0.9667,
        "f1_mean": 0.9827,
        "roc_auc_mean": 0.9975,
        "roc_auc_std": 0.0045
      },
      {
        "model": "SVM",
        "imputer": "median",
        "k": "10",
        "accuracy_pct_mean": 98.12,
        "accuracy_pct_std": 2.19,
        "recall_mean": 0.985,
        "specificity_mean": 0.975,
        "f1_mean": 0.985,
        "roc_auc_mean": 0.9988,
        "roc_auc_std": 0.0028
      },
      {
        "model": "SVM",
        "imputer": "median",
        "k": "14",
        "accuracy_pct_mean": 98.12,
        "accuracy_pct_std": 2.19,
        "recall_mean": 0.985,
        "specificity_mean": 0.975,
        "f1_mean": 0.985,
        "roc_auc_mean": 0.9996,
        "roc_auc_std": 0.0013
      },
      {
        "model": "SVM",
        "imputer": "median",
        "k": "all",
        "accuracy_pct_mean": 100.0,
        "accuracy_pct_std": 0.0,
        "recall_mean": 1.0,
        "specificity_mean": 1.0,
        "f1_mean": 1.0,
        "roc_auc_mean": 1.0,
        "roc_auc_std": 0.0
      },
      {
        "model": "SVM",
        "imputer": "knn",
        "k": "6",
        "accuracy_pct_mean": 97.81,
        "accuracy_pct_std": 3.31,
        "recall_mean": 0.98,
        "specificity_mean": 0.975,
        "f1_mean": 0.9823,
        "roc_auc_mean": 0.9958,
        "roc_auc_std": 0.0106
      },
      {
        "model": "SVM",
        "imputer": "knn",
        "k": "10",
        "accuracy_pct_mean": 98.75,
        "accuracy_pct_std": 2.19,
        "recall_mean": 0.985,
        "specificity_mean": 0.9917,
        "f1_mean": 0.9897,
        "roc_auc_mean": 0.9958,
        "roc_auc_std": 0.0118
      },
      {
        "model": "SVM",
        "imputer": "knn",
        "k": "14",
        "accuracy_pct_mean": 99.06,
        "accuracy_pct_std": 1.51,
        "recall_mean": 0.99,
        "specificity_mean": 0.9917,
        "f1_mean": 0.9924,
        "roc_auc_mean": 0.9975,
        "roc_auc_std": 0.0066
      },
      {
        "model": "SVM",
        "imputer": "knn",
        "k": "all",
        "accuracy_pct_mean": 99.38,
        "accuracy_pct_std": 1.32,
        "recall_mean": 0.995,
        "specificity_mean": 0.9917,
        "f1_mean": 0.995,
        "roc_auc_mean": 0.9992,
        "roc_auc_std": 0.0026
      },
      {
        "model": "Bagging_DT",
        "imputer": "median",
        "k": "6",
        "accuracy_pct_mean": 98.75,
        "accuracy_pct_std": 3.02,
        "recall_mean": 0.99,
        "specificity_mean": 0.9833,
        "f1_mean": 0.9899,
        "roc_auc_mean": 0.9969,
        "roc_auc_std": 0.0099
      },
      {
        "model": "Bagging_DT",
        "imputer": "median",
        "k": "10",
        "accuracy_pct_mean": 98.12,
        "accuracy_pct_std": 3.36,
        "recall_mean": 0.985,
        "specificity_mean": 0.975,
        "f1_mean": 0.9849,
        "roc_auc_mean": 0.9935,
        "roc_auc_std": 0.0144
      },
      {
        "model": "Bagging_DT",
        "imputer": "median",
        "k": "14",
        "accuracy_pct_mean": 98.44,
        "accuracy_pct_std": 3.04,
        "recall_mean": 0.99,
        "specificity_mean": 0.975,
        "f1_mean": 0.9874,
        "roc_auc_mean": 0.9896,
        "roc_auc_std": 0.02
      },
      {
        "model": "Bagging_DT",
        "imputer": "median",
        "k": "all",
        "accuracy_pct_mean": 97.81,
        "accuracy_pct_std": 2.96,
        "recall_mean": 0.985,
        "specificity_mean": 0.9667,
        "f1_mean": 0.9824,
        "roc_auc_mean": 0.9931,
        "roc_auc_std": 0.0142
      },
      {
        "model": "Bagging_DT",
        "imputer": "knn",
        "k": "6",
        "accuracy_pct_mean": 97.5,
        "accuracy_pct_std": 2.47,
        "recall_mean": 0.99,
        "specificity_mean": 0.95,
        "f1_mean": 0.9802,
        "roc_auc_mean": 0.9977,
        "roc_auc_std": 0.0042
      },
      {
        "model": "Bagging_DT",
        "imputer": "knn",
        "k": "10",
        "accuracy_pct_mean": 97.19,
        "accuracy_pct_std": 2.31,
        "recall_mean": 0.985,
        "specificity_mean": 0.95,
        "f1_mean": 0.9777,
        "roc_auc_mean": 0.9975,
        "roc_auc_std": 0.0045
      },
      {
        "model": "Bagging_DT",
        "imputer": "knn",
        "k": "14",
        "accuracy_pct_mean": 97.5,
        "accuracy_pct_std": 2.47,
        "recall_mean": 0.985,
        "specificity_mean": 0.9583,
        "f1_mean": 0.9801,
        "roc_auc_mean": 0.9975,
        "roc_auc_std": 0.0045
      },
      {
        "model": "Bagging_DT",
        "imputer": "knn",
        "k": "all",
        "accuracy_pct_mean": 98.12,
        "accuracy_pct_std": 2.19,
        "recall_mean": 0.995,
        "specificity_mean": 0.9583,
        "f1_mean": 0.9854,
        "roc_auc_mean": 0.9979,
        "roc_auc_std": 0.0035
      }
    ],
    "tuned_models": {
      "Tuned_LR": {
        "key": "Tuned_LR",
        "display_name": "Tuned Logistic Regression",
        "base_model": "LR",
        "complexity_rank": 1,
        "best_grid_roc_auc": 1.0,
        "best_params": {
          "clf__C": 0.1,
          "preprocessor__num__imputer": "SimpleImputer",
          "selector__k": "all"
        },
        "imputer_used": "SimpleImputer",
        "selector_k": "all",
        "selected_transformed_count": 34,
        "selected_transformed_features": [
          "num__age",
          "num__bp",
          "num__sg",
          "num__al",
          "num__su",
          "num__bgr",
          "num__bu",
          "num__sc",
          "num__sod",
          "num__pot",
          "num__hemo",
          "num__pcv",
          "num__wc",
          "num__rc",
          "cat__rbc_abnormal",
          "cat__rbc_normal",
          "cat__pc_abnormal",
          "cat__pc_normal",
          "cat__pcc_notpresent",
          "cat__pcc_present",
          "cat__ba_notpresent",
          "cat__ba_present",
          "cat__htn_no",
          "cat__htn_yes",
          "cat__dm_no",
          "cat__dm_yes",
          "cat__cad_no",
          "cat__cad_yes",
          "cat__appet_good",
          "cat__appet_poor",
          "cat__pe_no",
          "cat__pe_yes",
          "cat__ane_no",
          "cat__ane_yes"
        ],
        "selected_original_features": [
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
          "rbc",
          "pc",
          "pcc",
          "ba",
          "htn",
          "dm",
          "cad",
          "appet",
          "pe",
          "ane"
        ],
        "cv_train": {
          "accuracy_folds": [
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            0.9688,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            96.88,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9969,
          "accuracy_std": 0.0099,
          "accuracy_pct_mean": 99.69,
          "accuracy_pct_std": 0.99,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 0.995,
          "recall_std": 0.0158,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 0.9974,
          "f1_std": 0.0081,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "holdout_test": {
          "accuracy": 0.9875,
          "accuracy_pct": 98.75,
          "precision": 1.0,
          "recall": 0.98,
          "sensitivity": 0.98,
          "specificity": 1.0,
          "f1": 0.9899,
          "roc_auc": 1.0,
          "confusion_matrix": {
            "tp": 49,
            "tn": 30,
            "fp": 0,
            "fn": 1,
            "matrix": [
              [
                30,
                0
              ],
              [
                1,
                49
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              1.0
            ],
            "tpr": [
              0.0,
              0.02,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.39784,
              0.01126
            ],
            "auc": 1.0
          }
        }
      },
      "Tuned_DT": {
        "key": "Tuned_DT",
        "display_name": "Tuned Decision Tree",
        "base_model": "DT",
        "complexity_rank": 2,
        "best_grid_roc_auc": 0.9973,
        "best_params": {
          "clf__criterion": "entropy",
          "clf__max_depth": 3,
          "clf__min_samples_leaf": 1,
          "preprocessor__num__imputer": "SimpleImputer",
          "selector__k": 10
        },
        "imputer_used": "SimpleImputer",
        "selector_k": "10",
        "selected_transformed_count": 10,
        "selected_transformed_features": [
          "num__sg",
          "num__al",
          "num__sc",
          "num__sod",
          "num__hemo",
          "num__pcv",
          "num__rc",
          "cat__htn_no",
          "cat__htn_yes",
          "cat__dm_no"
        ],
        "selected_original_features": [
          "sg",
          "al",
          "sc",
          "sod",
          "hemo",
          "pcv",
          "rc",
          "htn",
          "dm"
        ],
        "cv_train": {
          "accuracy_folds": [
            0.9688,
            1.0,
            0.9688,
            1.0,
            0.9062,
            0.9688,
            0.9688,
            1.0,
            1.0,
            0.9688
          ],
          "accuracy_pct_folds": [
            96.88,
            100.0,
            96.88,
            100.0,
            90.62,
            96.88,
            96.88,
            100.0,
            100.0,
            96.88
          ],
          "accuracy_mean": 0.975,
          "accuracy_std": 0.0287,
          "accuracy_pct_mean": 97.5,
          "accuracy_pct_std": 2.87,
          "precision_mean": 0.9709,
          "precision_std": 0.0251,
          "recall_mean": 0.99,
          "recall_std": 0.0316,
          "specificity_mean": 0.95,
          "specificity_std": 0.043,
          "f1_mean": 0.9801,
          "f1_std": 0.0234,
          "roc_auc_mean": 0.9973,
          "roc_auc_std": 0.0046
        },
        "holdout_test": {
          "accuracy": 0.9875,
          "accuracy_pct": 98.75,
          "precision": 0.9804,
          "recall": 1.0,
          "sensitivity": 1.0,
          "specificity": 0.9667,
          "f1": 0.9901,
          "roc_auc": 0.9993,
          "confusion_matrix": {
            "tp": 50,
            "tn": 29,
            "fp": 1,
            "fn": 0,
            "matrix": [
              [
                29,
                1
              ],
              [
                0,
                50
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.03333,
              1.0
            ],
            "tpr": [
              0.0,
              0.96,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.54545,
              0.0
            ],
            "auc": 0.9993
          }
        }
      },
      "Tuned_SVM": {
        "key": "Tuned_SVM",
        "display_name": "Tuned SVM",
        "base_model": "SVM",
        "complexity_rank": 3,
        "best_grid_roc_auc": 1.0,
        "best_params": {
          "clf__estimator__C": 0.5,
          "clf__estimator__kernel": "rbf",
          "preprocessor__num__imputer": "SimpleImputer",
          "selector__k": "all"
        },
        "imputer_used": "SimpleImputer",
        "selector_k": "all",
        "selected_transformed_count": 34,
        "selected_transformed_features": [
          "num__age",
          "num__bp",
          "num__sg",
          "num__al",
          "num__su",
          "num__bgr",
          "num__bu",
          "num__sc",
          "num__sod",
          "num__pot",
          "num__hemo",
          "num__pcv",
          "num__wc",
          "num__rc",
          "cat__rbc_abnormal",
          "cat__rbc_normal",
          "cat__pc_abnormal",
          "cat__pc_normal",
          "cat__pcc_notpresent",
          "cat__pcc_present",
          "cat__ba_notpresent",
          "cat__ba_present",
          "cat__htn_no",
          "cat__htn_yes",
          "cat__dm_no",
          "cat__dm_yes",
          "cat__cad_no",
          "cat__cad_yes",
          "cat__appet_good",
          "cat__appet_poor",
          "cat__pe_no",
          "cat__pe_yes",
          "cat__ane_no",
          "cat__ane_yes"
        ],
        "selected_original_features": [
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
          "rbc",
          "pc",
          "pcc",
          "ba",
          "htn",
          "dm",
          "cad",
          "appet",
          "pe",
          "ane"
        ],
        "cv_train": {
          "accuracy_folds": [
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0,
            100.0
          ],
          "accuracy_mean": 1.0,
          "accuracy_std": 0.0,
          "accuracy_pct_mean": 100.0,
          "accuracy_pct_std": 0.0,
          "precision_mean": 1.0,
          "precision_std": 0.0,
          "recall_mean": 1.0,
          "recall_std": 0.0,
          "specificity_mean": 1.0,
          "specificity_std": 0.0,
          "f1_mean": 1.0,
          "f1_std": 0.0,
          "roc_auc_mean": 1.0,
          "roc_auc_std": 0.0
        },
        "holdout_test": {
          "accuracy": 1.0,
          "accuracy_pct": 100.0,
          "precision": 1.0,
          "recall": 1.0,
          "sensitivity": 1.0,
          "specificity": 1.0,
          "f1": 1.0,
          "roc_auc": 1.0,
          "confusion_matrix": {
            "tp": 50,
            "tn": 30,
            "fp": 0,
            "fn": 0,
            "matrix": [
              [
                30,
                0
              ],
              [
                0,
                50
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              1.0
            ],
            "tpr": [
              0.0,
              0.02,
              0.8,
              0.84,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.99764,
              0.99668,
              0.59908,
              0.00017
            ],
            "auc": 1.0
          }
        }
      },
      "Tuned_Bagging_DT": {
        "key": "Tuned_Bagging_DT",
        "display_name": "Tuned Bagging (DT)",
        "base_model": "Bagging_DT",
        "complexity_rank": 4,
        "best_grid_roc_auc": 0.9985,
        "best_params": {
          "clf__estimator__max_depth": 5,
          "clf__max_samples": 1.0,
          "clf__n_estimators": 100,
          "preprocessor__num__imputer": "KNNImputer",
          "selector__k": "all"
        },
        "imputer_used": "KNNImputer",
        "selector_k": "all",
        "selected_transformed_count": 34,
        "selected_transformed_features": [
          "num__age",
          "num__bp",
          "num__sg",
          "num__al",
          "num__su",
          "num__bgr",
          "num__bu",
          "num__sc",
          "num__sod",
          "num__pot",
          "num__hemo",
          "num__pcv",
          "num__wc",
          "num__rc",
          "cat__rbc_abnormal",
          "cat__rbc_normal",
          "cat__pc_abnormal",
          "cat__pc_normal",
          "cat__pcc_notpresent",
          "cat__pcc_present",
          "cat__ba_notpresent",
          "cat__ba_present",
          "cat__htn_no",
          "cat__htn_yes",
          "cat__dm_no",
          "cat__dm_yes",
          "cat__cad_no",
          "cat__cad_yes",
          "cat__appet_good",
          "cat__appet_poor",
          "cat__pe_no",
          "cat__pe_yes",
          "cat__ane_no",
          "cat__ane_yes"
        ],
        "selected_original_features": [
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
          "rbc",
          "pc",
          "pcc",
          "ba",
          "htn",
          "dm",
          "cad",
          "appet",
          "pe",
          "ane"
        ],
        "cv_train": {
          "accuracy_folds": [
            0.9688,
            1.0,
            0.9688,
            1.0,
            1.0,
            0.9375,
            1.0,
            0.9688,
            1.0,
            1.0
          ],
          "accuracy_pct_folds": [
            96.88,
            100.0,
            96.88,
            100.0,
            100.0,
            93.75,
            100.0,
            96.88,
            100.0,
            100.0
          ],
          "accuracy_mean": 0.9844,
          "accuracy_std": 0.0221,
          "accuracy_pct_mean": 98.44,
          "accuracy_pct_std": 2.21,
          "precision_mean": 0.9814,
          "precision_std": 0.0322,
          "recall_mean": 0.995,
          "recall_std": 0.0158,
          "specificity_mean": 0.9667,
          "specificity_std": 0.0583,
          "f1_mean": 0.9878,
          "f1_std": 0.0171,
          "roc_auc_mean": 0.9985,
          "roc_auc_std": 0.0034
        },
        "holdout_test": {
          "accuracy": 0.9625,
          "accuracy_pct": 96.25,
          "precision": 1.0,
          "recall": 0.94,
          "sensitivity": 0.94,
          "specificity": 1.0,
          "f1": 0.9691,
          "roc_auc": 0.9967,
          "confusion_matrix": {
            "tp": 47,
            "tn": 30,
            "fp": 0,
            "fn": 3,
            "matrix": [
              [
                30,
                0
              ],
              [
                3,
                47
              ]
            ]
          },
          "roc_curve": {
            "fpr": [
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.0,
              0.03333,
              0.03333,
              0.1,
              0.1,
              0.13333,
              0.2,
              0.23333,
              0.3,
              1.0
            ],
            "tpr": [
              0.0,
              0.62,
              0.64,
              0.68,
              0.72,
              0.76,
              0.82,
              0.86,
              0.94,
              0.94,
              0.98,
              0.98,
              1.0,
              1.0,
              1.0,
              1.0,
              1.0,
              1.0
            ],
            "thresholds": [
              null,
              1.0,
              0.99,
              0.97,
              0.958,
              0.95,
              0.90009,
              0.9,
              0.61,
              0.46808,
              0.35009,
              0.26008,
              0.13009,
              0.08017,
              0.05017,
              0.02017,
              0.01017,
              0.00017
            ],
            "auc": 0.9967
          }
        }
      }
    }
  },
  "feature_importance": {
    "computed_on": "training_split_only (n=320)",
    "aggregation_note": "Mutual Information uses max over one-hot columns to avoid double-counting binary features; Bagging-DT impurity importance uses sum over one-hot columns; Permutation importance (ROC-AUC drop) is computed out-of-fold across 10 stratified CV folds.",
    "ranked_features": [
      {
        "feature": "hemo",
        "name_en": "Hemoglobin",
        "name_fa": "هموگلوبین",
        "unit": "g/dL",
        "kind": "numeric",
        "mutual_info": 0.453,
        "tree_importance": 0.6516,
        "perm_auc_mean": 0.0222,
        "perm_auc_std": 0.0163,
        "combined_score": 91.53,
        "rank": 1
      },
      {
        "feature": "sg",
        "name_en": "Specific Gravity",
        "name_fa": "وزن مخصوص ادرار",
        "unit": "",
        "kind": "numeric",
        "mutual_info": 0.2956,
        "tree_importance": 0.1079,
        "perm_auc_mean": 0.0335,
        "perm_auc_std": 0.0122,
        "combined_score": 56.9,
        "rank": 2
      },
      {
        "feature": "pcv",
        "name_en": "Packed Cell Volume",
        "name_fa": "هماتوکریت (PCV)",
        "unit": "%",
        "kind": "numeric",
        "mutual_info": 0.4459,
        "tree_importance": 0.1078,
        "perm_auc_mean": 0.0033,
        "perm_auc_std": 0.0056,
        "combined_score": 47.66,
        "rank": 3
      },
      {
        "feature": "rc",
        "name_en": "Red Blood Cell Count",
        "name_fa": "شمارش گلبول قرمز",
        "unit": "millions/cmm",
        "kind": "numeric",
        "mutual_info": 0.3868,
        "tree_importance": 0.0336,
        "perm_auc_mean": 0.005,
        "perm_auc_std": 0.0066,
        "combined_score": 39.67,
        "rank": 4
      },
      {
        "feature": "sc",
        "name_en": "Serum Creatinine",
        "name_fa": "کراتینین سرم",
        "unit": "mg/dL",
        "kind": "numeric",
        "mutual_info": 0.3528,
        "tree_importance": 0.0141,
        "perm_auc_mean": 0.0061,
        "perm_auc_std": 0.0116,
        "combined_score": 36.5,
        "rank": 5
      },
      {
        "feature": "htn",
        "name_en": "Hypertension",
        "name_fa": "پرفشاری خون",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.2434,
        "tree_importance": 0.0185,
        "perm_auc_mean": 0.0021,
        "perm_auc_std": 0.0046,
        "combined_score": 24.04,
        "rank": 6
      },
      {
        "feature": "al",
        "name_en": "Albumin",
        "name_fa": "آلبومین ادرار",
        "unit": "مقیاس ۰ تا ۵",
        "kind": "numeric",
        "mutual_info": 0.2423,
        "tree_importance": 0.0261,
        "perm_auc_mean": -0.0,
        "perm_auc_std": 0.0001,
        "combined_score": 22.8,
        "rank": 7
      },
      {
        "feature": "sod",
        "name_en": "Sodium",
        "name_fa": "سدیم سرم",
        "unit": "mEq/L",
        "kind": "numeric",
        "mutual_info": 0.2122,
        "tree_importance": 0.0046,
        "perm_auc_mean": 0.0014,
        "perm_auc_std": 0.0029,
        "combined_score": 20.02,
        "rank": 8
      },
      {
        "feature": "dm",
        "name_en": "Diabetes Mellitus",
        "name_fa": "دیابت شیرین",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.1967,
        "tree_importance": 0.0112,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0007,
        "combined_score": 17.98,
        "rank": 9
      },
      {
        "feature": "bu",
        "name_en": "Blood Urea",
        "name_fa": "اوره خون",
        "unit": "mg/dL",
        "kind": "numeric",
        "mutual_info": 0.1663,
        "tree_importance": 0.0133,
        "perm_auc_mean": 0.0008,
        "perm_auc_std": 0.002,
        "combined_score": 15.96,
        "rank": 10
      },
      {
        "feature": "pot",
        "name_en": "Potassium",
        "name_fa": "پتاسیم سرم",
        "unit": "mEq/L",
        "kind": "numeric",
        "mutual_info": 0.1746,
        "tree_importance": 0.0025,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 15.55,
        "rank": 11
      },
      {
        "feature": "wc",
        "name_en": "White Blood Cell Count",
        "name_fa": "شمارش گلبول سفید",
        "unit": "cells/cmm",
        "kind": "numeric",
        "mutual_info": 0.1512,
        "tree_importance": 0.0009,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 13.4,
        "rank": 12
      },
      {
        "feature": "bp",
        "name_en": "Blood Pressure",
        "name_fa": "فشار خون دیاستولیک",
        "unit": "mm/Hg",
        "kind": "numeric",
        "mutual_info": 0.1424,
        "tree_importance": 0.0004,
        "perm_auc_mean": -0.0,
        "perm_auc_std": 0.0,
        "combined_score": 12.6,
        "rank": 13
      },
      {
        "feature": "pc",
        "name_en": "Pus Cell",
        "name_fa": "سلول چرکی ادرار",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.139,
        "tree_importance": 0.0004,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 12.3,
        "rank": 14
      },
      {
        "feature": "bgr",
        "name_en": "Blood Glucose Random",
        "name_fa": "قند خون تصادفی",
        "unit": "mg/dL",
        "kind": "numeric",
        "mutual_info": 0.1333,
        "tree_importance": 0.0033,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 11.95,
        "rank": 15
      },
      {
        "feature": "appet",
        "name_en": "Appetite",
        "name_fa": "وضعیت اشتها",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.108,
        "tree_importance": 0.0009,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 9.58,
        "rank": 16
      },
      {
        "feature": "pe",
        "name_en": "Pedal Edema",
        "name_fa": "ادم (ورم) پا",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.102,
        "tree_importance": 0.0005,
        "perm_auc_mean": -0.0001,
        "perm_auc_std": 0.0002,
        "combined_score": 9.04,
        "rank": 17
      },
      {
        "feature": "ane",
        "name_en": "Anemia",
        "name_fa": "کم‌خونی",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.1019,
        "tree_importance": 0.0001,
        "perm_auc_mean": -0.0001,
        "perm_auc_std": 0.0002,
        "combined_score": 9.0,
        "rank": 18
      },
      {
        "feature": "rbc",
        "name_en": "Red Blood Cells",
        "name_fa": "گلبول قرمز ادرار",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.0854,
        "tree_importance": 0.0009,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 7.59,
        "rank": 19
      },
      {
        "feature": "cad",
        "name_en": "Coronary Artery Disease",
        "name_fa": "بیماری عروق کرونر",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.0725,
        "tree_importance": 0.0,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 6.4,
        "rank": 20
      },
      {
        "feature": "pcc",
        "name_en": "Pus Cell Clumps",
        "name_fa": "توده سلول‌های چرکی",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.0716,
        "tree_importance": 0.0,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 6.32,
        "rank": 21
      },
      {
        "feature": "su",
        "name_en": "Sugar",
        "name_fa": "قند ادرار",
        "unit": "مقیاس ۰ تا ۵",
        "kind": "numeric",
        "mutual_info": 0.0583,
        "tree_importance": 0.0009,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 5.2,
        "rank": 22
      },
      {
        "feature": "age",
        "name_en": "Age",
        "name_fa": "سن",
        "unit": "سال",
        "kind": "numeric",
        "mutual_info": 0.0352,
        "tree_importance": 0.0006,
        "perm_auc_mean": 0.0005,
        "perm_auc_std": 0.0016,
        "combined_score": 3.5,
        "rank": 23
      },
      {
        "feature": "ba",
        "name_en": "Bacteria",
        "name_fa": "باکتری ادرار",
        "unit": "",
        "kind": "categorical",
        "mutual_info": 0.0238,
        "tree_importance": 0.0,
        "perm_auc_mean": 0.0,
        "perm_auc_std": 0.0,
        "combined_score": 2.1,
        "rank": 24
      }
    ],
    "top_10_features": [
      "hemo",
      "sg",
      "pcv",
      "rc",
      "sc",
      "htn",
      "al",
      "sod",
      "dm",
      "bu"
    ],
    "top_12_features": [
      "hemo",
      "sg",
      "pcv",
      "rc",
      "sc",
      "htn",
      "al",
      "sod",
      "dm",
      "bu",
      "pot",
      "wc"
    ]
  },
  "model_metadata": {
    "best_model_key": "Tuned_SVM",
    "best_model_name": "Tuned SVM",
    "best_params": {
      "clf__estimator__C": 0.5,
      "clf__estimator__kernel": "rbf",
      "preprocessor__num__imputer": "SimpleImputer",
      "selector__k": "all"
    },
    "selector_k": "all",
    "imputer_used": "SimpleImputer",
    "selected_features": [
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
      "rbc",
      "pc",
      "pcc",
      "ba",
      "htn",
      "dm",
      "cad",
      "appet",
      "pe",
      "ane"
    ],
    "web_form_fields": [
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
      "ane"
    ],
    "train_medians": {
      "age": 54.0,
      "bp": 80.0,
      "sg": 1.02,
      "al": 0.0,
      "su": 0.0,
      "bgr": 120.5,
      "bu": 42.0,
      "sc": 1.2,
      "sod": 138.0,
      "pot": 4.3,
      "hemo": 12.6,
      "pcv": 40.0,
      "wc": 8100.0,
      "rc": 4.8
    },
    "train_modes": {
      "rbc": "normal",
      "pc": "normal",
      "pcc": "notpresent",
      "ba": "notpresent",
      "htn": "no",
      "dm": "no",
      "cad": "no",
      "appet": "good",
      "pe": "no",
      "ane": "no"
    },
    "feature_metadata": {
      "age": {
        "name_en": "Age",
        "name_fa": "سن",
        "unit": "سال",
        "kind": "numeric",
        "normal_range_fa": "بزرگسالان: ۱۸ تا ۹۰ سال",
        "min": 2,
        "max": 100,
        "step": 1
      },
      "bp": {
        "name_en": "Blood Pressure",
        "name_fa": "فشار خون دیاستولیک",
        "unit": "mm/Hg",
        "kind": "numeric",
        "normal_range_fa": "۶۰ تا ۸۰ میلی‌متر جیوه",
        "min": 40,
        "max": 180,
        "step": 1
      },
      "sg": {
        "name_en": "Specific Gravity",
        "name_fa": "وزن مخصوص ادرار",
        "unit": "",
        "kind": "ordinal",
        "options": [
          1.005,
          1.01,
          1.015,
          1.02,
          1.025
        ],
        "normal_range_fa": "۱.۰۱۵ تا ۱.۰۲۵",
        "min": 1.005,
        "max": 1.025,
        "step": 0.005
      },
      "al": {
        "name_en": "Albumin",
        "name_fa": "آلبومین ادرار",
        "unit": "مقیاس ۰ تا ۵",
        "kind": "ordinal",
        "options": [
          0,
          1,
          2,
          3,
          4,
          5
        ],
        "normal_range_fa": "۰ (منفی / طبیعی)",
        "min": 0,
        "max": 5,
        "step": 1
      },
      "su": {
        "name_en": "Sugar",
        "name_fa": "قند ادرار",
        "unit": "مقیاس ۰ تا ۵",
        "kind": "ordinal",
        "options": [
          0,
          1,
          2,
          3,
          4,
          5
        ],
        "normal_range_fa": "۰ (منفی / طبیعی)",
        "min": 0,
        "max": 5,
        "step": 1
      },
      "rbc": {
        "name_en": "Red Blood Cells",
        "name_fa": "گلبول قرمز ادرار",
        "unit": "",
        "kind": "categorical",
        "options": [
          "normal",
          "abnormal"
        ],
        "options_fa": {
          "normal": "طبیعی (normal)",
          "abnormal": "غیرطبیعی (abnormal)"
        },
        "normal_range_fa": "طبیعی (normal)"
      },
      "pc": {
        "name_en": "Pus Cell",
        "name_fa": "سلول چرکی ادرار",
        "unit": "",
        "kind": "categorical",
        "options": [
          "normal",
          "abnormal"
        ],
        "options_fa": {
          "normal": "طبیعی (normal)",
          "abnormal": "غیرطبیعی (abnormal)"
        },
        "normal_range_fa": "طبیعی (normal)"
      },
      "pcc": {
        "name_en": "Pus Cell Clumps",
        "name_fa": "توده سلول‌های چرکی",
        "unit": "",
        "kind": "categorical",
        "options": [
          "notpresent",
          "present"
        ],
        "options_fa": {
          "notpresent": "ندارد (notpresent)",
          "present": "دارد (present)"
        },
        "normal_range_fa": "ندارد (notpresent)"
      },
      "ba": {
        "name_en": "Bacteria",
        "name_fa": "باکتری ادرار",
        "unit": "",
        "kind": "categorical",
        "options": [
          "notpresent",
          "present"
        ],
        "options_fa": {
          "notpresent": "ندارد (notpresent)",
          "present": "دارد (present)"
        },
        "normal_range_fa": "ندارد (notpresent)"
      },
      "bgr": {
        "name_en": "Blood Glucose Random",
        "name_fa": "قند خون تصادفی",
        "unit": "mg/dL",
        "kind": "numeric",
        "normal_range_fa": "۷۰ تا ۱۴۰ mg/dL",
        "min": 20,
        "max": 500,
        "step": 1
      },
      "bu": {
        "name_en": "Blood Urea",
        "name_fa": "اوره خون",
        "unit": "mg/dL",
        "kind": "numeric",
        "normal_range_fa": "۱۵ تا ۴۵ mg/dL",
        "min": 1,
        "max": 400,
        "step": 1
      },
      "sc": {
        "name_en": "Serum Creatinine",
        "name_fa": "کراتینین سرم",
        "unit": "mg/dL",
        "kind": "numeric",
        "normal_range_fa": "۰.۶ تا ۱.۳ mg/dL",
        "min": 0.1,
        "max": 25.0,
        "step": 0.1
      },
      "sod": {
        "name_en": "Sodium",
        "name_fa": "سدیم سرم",
        "unit": "mEq/L",
        "kind": "numeric",
        "normal_range_fa": "۱۳۵ تا ۱۴۵ mEq/L",
        "min": 100,
        "max": 165,
        "step": 1
      },
      "pot": {
        "name_en": "Potassium",
        "name_fa": "پتاسیم سرم",
        "unit": "mEq/L",
        "kind": "numeric",
        "normal_range_fa": "۳.۵ تا ۵.۰ mEq/L",
        "min": 2.0,
        "max": 12.0,
        "step": 0.1
      },
      "hemo": {
        "name_en": "Hemoglobin",
        "name_fa": "هموگلوبین",
        "unit": "g/dL",
        "kind": "numeric",
        "normal_range_fa": "۱۲.۵ تا ۱۷.۵ g/dL",
        "min": 3.0,
        "max": 20.0,
        "step": 0.1
      },
      "pcv": {
        "name_en": "Packed Cell Volume",
        "name_fa": "هماتوکریت (PCV)",
        "unit": "%",
        "kind": "numeric",
        "normal_range_fa": "۳۸ تا ۵۲ درصد",
        "min": 9,
        "max": 60,
        "step": 1
      },
      "wc": {
        "name_en": "White Blood Cell Count",
        "name_fa": "شمارش گلبول سفید",
        "unit": "cells/cmm",
        "kind": "numeric",
        "normal_range_fa": "۴۵۰۰ تا ۱۱۰۰۰ cells/cmm",
        "min": 2000,
        "max": 27000,
        "step": 100
      },
      "rc": {
        "name_en": "Red Blood Cell Count",
        "name_fa": "شمارش گلبول قرمز",
        "unit": "millions/cmm",
        "kind": "numeric",
        "normal_range_fa": "۴.۲ تا ۵.۹ میلیون/cmm",
        "min": 2.0,
        "max": 8.0,
        "step": 0.1
      },
      "htn": {
        "name_en": "Hypertension",
        "name_fa": "پرفشاری خون",
        "unit": "",
        "kind": "categorical",
        "options": [
          "no",
          "yes"
        ],
        "options_fa": {
          "no": "خیر (no)",
          "yes": "بله (yes)"
        },
        "normal_range_fa": "خیر (no)"
      },
      "dm": {
        "name_en": "Diabetes Mellitus",
        "name_fa": "دیابت شیرین",
        "unit": "",
        "kind": "categorical",
        "options": [
          "no",
          "yes"
        ],
        "options_fa": {
          "no": "خیر (no)",
          "yes": "بله (yes)"
        },
        "normal_range_fa": "خیر (no)"
      },
      "cad": {
        "name_en": "Coronary Artery Disease",
        "name_fa": "بیماری عروق کرونر",
        "unit": "",
        "kind": "categorical",
        "options": [
          "no",
          "yes"
        ],
        "options_fa": {
          "no": "خیر (no)",
          "yes": "بله (yes)"
        },
        "normal_range_fa": "خیر (no)"
      },
      "appet": {
        "name_en": "Appetite",
        "name_fa": "وضعیت اشتها",
        "unit": "",
        "kind": "categorical",
        "options": [
          "good",
          "poor"
        ],
        "options_fa": {
          "good": "خوب (good)",
          "poor": "ضعیف (poor)"
        },
        "normal_range_fa": "خوب (good)"
      },
      "pe": {
        "name_en": "Pedal Edema",
        "name_fa": "ادم (ورم) پا",
        "unit": "",
        "kind": "categorical",
        "options": [
          "no",
          "yes"
        ],
        "options_fa": {
          "no": "خیر (no)",
          "yes": "بله (yes)"
        },
        "normal_range_fa": "خیر (no)"
      },
      "ane": {
        "name_en": "Anemia",
        "name_fa": "کم‌خونی",
        "unit": "",
        "kind": "categorical",
        "options": [
          "no",
          "yes"
        ],
        "options_fa": {
          "no": "خیر (no)",
          "yes": "بله (yes)"
        },
        "normal_range_fa": "خیر (no)"
      }
    },
    "presets": [
      {
        "id": "high_risk",
        "label_fa": "بیمار پرخطر CKD",
        "description_fa": "پروفایل آزمایشگاهی تیپیک بیماری مزمن کلیه (کم‌خونی، کراتینین بالا، پروتئینوری و پرفشاری خون).",
        "values": {
          "hemo": 9.2,
          "sc": 5.4,
          "sg": 1.01,
          "al": 3,
          "pcv": 28,
          "bgr": 215,
          "bu": 108,
          "htn": "yes",
          "dm": "yes",
          "rbc": "abnormal",
          "pe": "yes",
          "ane": "yes"
        },
        "expected_probability": 1.0,
        "expected_prediction": 1
      },
      {
        "id": "healthy",
        "label_fa": "فرد سالم",
        "description_fa": "شاخص‌های آزمایشگاهی در محدوده کاملاً طبیعی بدون سابقه فشار خون یا دیابت.",
        "values": {
          "hemo": 15.6,
          "sc": 0.9,
          "sg": 1.02,
          "al": 0,
          "pcv": 46,
          "bgr": 102,
          "bu": 28,
          "htn": "no",
          "dm": "no",
          "rbc": "normal",
          "pe": "no",
          "ane": "no"
        },
        "expected_probability": 0.0071,
        "expected_prediction": 0
      },
      {
        "id": "borderline",
        "label_fa": "مورد مرزی / نیازمند بررسی",
        "description_fa": "بیمار دارای دیابت و شاخص‌های لب‌مرزی (اوره و قند خون نزدیک سقف طبیعی) با عملکرد کلیوی ظاهراً حفظ‌شده.",
        "values": {
          "hemo": 14.8,
          "sc": 1.2,
          "sg": 1.02,
          "al": 0,
          "pcv": 43,
          "bgr": 135,
          "bu": 44,
          "htn": "no",
          "dm": "yes",
          "rbc": "normal",
          "pe": "no",
          "ane": "no"
        },
        "expected_probability": 0.5901,
        "expected_prediction": 1
      }
    ]
  }
};
