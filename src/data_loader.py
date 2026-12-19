"""Resilient 3-tier loader and strict cleaner for the UCI Chronic Kidney Disease dataset."""

from __future__ import annotations

import io
import json
import logging
import re
import urllib.request
import zipfile
from typing import Any

import numpy as np
import pandas as pd

from src.config import (
    ALL_FEATURE_COLS,
    CATEGORICAL_COLS,
    CLEAN_CSV_PATH,
    CLEANING_REPORT_PATH,
    COLUMN_ALIASES,
    EXPECTED_CATEGORIES,
    NUMERIC_COLS,
    RAW_CSV_ALT_PATH,
    RAW_CSV_PATH,
    TARGET_COL,
    TARGET_MAP,
    ensure_project_dirs,
)

logger = logging.getLogger(__name__)
UCI_ARCHIVE_URL = "https://archive.ics.uci.edu/static/public/336/chronic+kidney+disease.zip"


def _parse_arff_text(text: str) -> pd.DataFrame:
    """Parse a UCI Chronic Kidney Disease ARFF file cleanly into a DataFrame."""
    columns: list[str] = []
    rows: list[list[str]] = []
    in_data = False

    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line or line.startswith("%"):
            continue
        if not in_data:
            lower = line.lower()
            if lower.startswith("@attribute"):
                match = re.match(r"@attribute\s+['\"]?([^'\"\s]+)['\"]?\s+", line, re.IGNORECASE)
                if match:
                    columns.append(match.group(1))
            elif lower.startswith("@data"):
                in_data = True
        else:
            # Handle trailing commas that occur on a couple of malformed UCI ARFF lines
            parts = [part.strip() for part in line.split(",")]
            if len(parts) > len(columns) and all(p == "" for p in parts[len(columns) :]):
                parts = parts[: len(columns)]
            if len(parts) == len(columns):
                rows.append(parts)

    if not columns or not rows:
        raise ValueError("Failed to parse ARFF content: missing attributes or data rows.")

    return pd.DataFrame(rows, columns=columns)


def fetch_raw_dataset() -> tuple[pd.DataFrame, str]:
    """Load the raw UCI CKD dataset using a 3-tier resilient strategy."""
    ensure_project_dirs()

    # Tier 1: Local raw CSV file
    for local_path in (RAW_CSV_PATH, RAW_CSV_ALT_PATH):
        if local_path.exists() and local_path.stat().st_size > 0:
            logger.info("Tier 1: Loading local raw dataset from %s", local_path)
            df = pd.read_csv(local_path, dtype=str, keep_default_na=False)
            return df, f"local:{local_path.name}"

    # Tier 2: Official ucimlrepo package (UCI ID 336)
    try:
        from ucimlrepo import fetch_ucirepo

        logger.info("Tier 2: Fetching UCI CKD (ID=336) via ucimlrepo...")
        ckd = fetch_ucirepo(id=336)
        parts: list[pd.DataFrame] = []
        if ckd.data.ids is not None and len(ckd.data.ids.columns) > 0:
            parts.append(ckd.data.ids.reset_index(drop=True))
        parts.append(ckd.data.features.reset_index(drop=True))
        parts.append(ckd.data.targets.reset_index(drop=True))
        df = pd.concat(parts, axis=1)
        df.to_csv(RAW_CSV_PATH, index=False)
        logger.info("Saved raw copy to %s (shape=%s)", RAW_CSV_PATH, df.shape)
        return df, "ucimlrepo:id=336"
    except Exception as exc:
        logger.warning("Tier 2 (ucimlrepo) failed: %s", exc)

    # Tier 3a: scikit-learn OpenML mirror
    try:
        from sklearn.datasets import fetch_openml

        logger.info("Tier 3a: Fetching chronic_kidney_disease from OpenML...")
        bunch = fetch_openml(name="chronic_kidney_disease", as_frame=True, parser="auto")
        df = bunch.frame.copy()
        df.to_csv(RAW_CSV_PATH, index=False)
        logger.info("Saved raw copy from OpenML to %s (shape=%s)", RAW_CSV_PATH, df.shape)
        return df, "openml:chronic_kidney_disease"
    except Exception as exc:
        logger.warning("Tier 3a (OpenML) failed: %s", exc)

    # Tier 3b: Direct UCI archive ZIP download (ARFF)
    try:
        logger.info("Tier 3b: Downloading direct UCI archive from %s", UCI_ARCHIVE_URL)
        req = urllib.request.Request(UCI_ARCHIVE_URL, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            archive_bytes = resp.read()
        with zipfile.ZipFile(io.BytesIO(archive_bytes)) as zf:
            arff_candidates = [
                name for name in zf.namelist()
                if name.lower().endswith("chronic_kidney_disease.arff")
                and "full" not in name.lower()
            ]
            if not arff_candidates:
                arff_candidates = [name for name in zf.namelist() if name.lower().endswith(".arff")]
            if not arff_candidates:
                raise FileNotFoundError("No .arff file found inside UCI archive.")
            arff_text = zf.read(arff_candidates[0]).decode("utf-8", errors="replace")
        df = _parse_arff_text(arff_text)
        df.to_csv(RAW_CSV_PATH, index=False)
        logger.info("Saved raw copy from UCI ARFF to %s (shape=%s)", RAW_CSV_PATH, df.shape)
        return df, "uci_archive_arff:id=336"
    except Exception as exc:
        logger.warning("Tier 3b (UCI direct ARFF) failed: %s", exc)

    raise RuntimeError(
        "Unable to fetch the UCI Chronic Kidney Disease dataset automatically "
        "(offline or remote host unreachable). Please manually place "
        "'kidney_disease.csv' (or 'chronic_kidney_disease.csv') inside 'data/raw/' "
        "and re-run 'python -m src.data_loader'."
    )


def _clean_string_cell(val: Any) -> Any:
    """Strip whitespace/tabs and lowercase string values while preserving missingness."""
    if pd.isna(val):
        return np.nan
    s = str(val)
    s = s.replace("\t", "").replace("\r", "").replace("\n", "").strip().lower()
    if s in {"", "?", "nan", "none", "null", "<na>"}:
        return np.nan
    return s


def clean_ckd_dataframe(raw_df: pd.DataFrame) -> tuple[pd.DataFrame, dict[str, Any]]:
    """Clean raw UCI CKD DataFrame strictly according to project ML rigor rules."""
    df = raw_df.copy()
    raw_shape = list(df.shape)
    raw_columns = [str(c) for c in df.columns]

    # Track raw anomalies before cleaning
    tab_char_cells = 0
    question_mark_cells = 0
    whitespace_dirty_cells = 0
    for col in df.columns:
        series = df[col]
        for val in series:
            if pd.isna(val):
                continue
            s = str(val)
            if "\t" in s:
                tab_char_cells += 1
            if re.match(r"^\s*\?\s*$", s):
                question_mark_cells += 1
            if s != s.strip():
                whitespace_dirty_cells += 1

    # Normalize column names and aliases
    normalized_cols: list[str] = []
    for col in df.columns:
        c = str(col).replace("\t", "").strip().lower()
        c = COLUMN_ALIASES.get(c, c)
        normalized_cols.append(c)
    df.columns = normalized_cols

    # Deduplicate if an alias collided (keep first non-empty)
    if df.columns.duplicated().any():
        df = df.loc[:, ~df.columns.duplicated()]

    # Drop identifier columns immediately to prevent target leakage
    dropped_id_cols = [c for c in df.columns if c.lower() == "id"]
    if dropped_id_cols:
        logger.info("Dropping identifier column(s) to prevent target leakage: %s", dropped_id_cols)
        df = df.drop(columns=dropped_id_cols)
    assert "id" not in [c.lower() for c in df.columns], "Identifier column 'id' leaked into DataFrame!"

    # Verify required columns exist
    expected_all = set(ALL_FEATURE_COLS + [TARGET_COL])
    missing_cols = sorted(expected_all - set(df.columns))
    if missing_cols:
        raise ValueError(f"Missing expected columns after normalization: {missing_cols}")

    # Clean all string/object values uniformly
    dirty_target_values: dict[str, int] = {}
    if df[TARGET_COL].notna().any():
        raw_target_vals = df[TARGET_COL].dropna().astype(str).value_counts().to_dict()
        dirty_target_values = {repr(k): int(v) for k, v in raw_target_vals.items()}

    for col in ALL_FEATURE_COLS + [TARGET_COL]:
        if pd.api.types.is_object_dtype(df[col]) or isinstance(df[col].dtype, pd.CategoricalDtype) or pd.api.types.is_string_dtype(df[col]):
            df[col] = df[col].map(_clean_string_cell)
        else:
            # Ensure '?' strings didn't hide in mixed columns
            df[col] = df[col].replace(r"^\s*\?\s*$", np.nan, regex=True)

    # Coerce numeric & ordinal columns to float64
    numeric_coercion_nans: dict[str, int] = {}
    for col in NUMERIC_COLS:
        before_na = int(df[col].isna().sum())
        df[col] = pd.to_numeric(df[col], errors="coerce").astype("float64")
        after_na = int(df[col].isna().sum())
        if after_na > before_na:
            numeric_coercion_nans[col] = after_na - before_na

    # Validate nominal categorical columns
    for col in CATEGORICAL_COLS:
        observed = set(df[col].dropna().unique())
        allowed = EXPECTED_CATEGORIES[col]
        unexpected = observed - allowed
        if unexpected:
            raise ValueError(f"Unexpected categories in column '{col}': {sorted(unexpected)}")
        df[col] = df[col].astype("object")

    # Map target explicitly: ckd -> 1, notckd -> 0
    raw_clean_targets = set(df[TARGET_COL].dropna().unique())
    unexpected_targets = raw_clean_targets - set(TARGET_MAP.keys())
    if unexpected_targets:
        raise ValueError(f"Unexpected target values in '{TARGET_COL}': {sorted(unexpected_targets)}")
    df[TARGET_COL] = df[TARGET_COL].map(TARGET_MAP)
    if df[TARGET_COL].isna().any():
        raise ValueError(f"Target column '{TARGET_COL}' contains missing values after mapping.")
    df[TARGET_COL] = df[TARGET_COL].astype("int64")

    # Enforce deterministic column order
    df = df[ALL_FEATURE_COLS + [TARGET_COL]].copy()

    # Strict integrity assertions
    assert df.shape == (400, 25), f"Expected shape (400, 25), got {df.shape}"
    class_counts = df[TARGET_COL].value_counts().sort_index().to_dict()
    assert class_counts == {0: 150, 1: 250}, f"Unexpected class counts: {class_counts}"
    assert "id" not in [c.lower() for c in df.columns]

    report: dict[str, Any] = {
        "raw_shape": raw_shape,
        "raw_columns": raw_columns,
        "clean_shape": list(df.shape),
        "dropped_id_columns": dropped_id_cols,
        "class_counts": {str(k): int(v) for k, v in class_counts.items()},
        "target_mapping": {"ckd": 1, "notckd": 0},
        "anomalies_detected": {
            "tab_char_cells": int(tab_char_cells),
            "question_mark_cells": int(question_mark_cells),
            "whitespace_dirty_cells": int(whitespace_dirty_cells),
            "numeric_coercion_new_nans": numeric_coercion_nans,
            "raw_target_value_counts": dirty_target_values,
        },
        "total_missing_cells": int(df[ALL_FEATURE_COLS].isna().sum().sum()),
        "complete_cases_count": int(df.dropna().shape[0]),
    }
    return df, report


def load_or_prepare_clean_data(force_rebuild: bool = False) -> pd.DataFrame:
    """Return cleaned CKD DataFrame, building it if missing or requested."""
    ensure_project_dirs()
    if CLEAN_CSV_PATH.exists() and not force_rebuild:
        df = pd.read_csv(CLEAN_CSV_PATH)
        assert "id" not in [c.lower() for c in df.columns], "Identifier column found in clean CSV!"
        assert df.shape == (400, 25), f"Unexpected clean CSV shape: {df.shape}"
        for col in NUMERIC_COLS:
            df[col] = pd.to_numeric(df[col], errors="coerce").astype("float64")
        for col in CATEGORICAL_COLS:
            df[col] = df[col].where(df[col].notna(), np.nan).astype("object")
        df[TARGET_COL] = df[TARGET_COL].astype("int64")
        return df

    raw_df, source = fetch_raw_dataset()
    clean_df, report = clean_ckd_dataframe(raw_df)
    report["source"] = source
    clean_df.to_csv(CLEAN_CSV_PATH, index=False)
    CLEANING_REPORT_PATH.write_text(
        json.dumps(report, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )
    logger.info("Saved clean dataset to %s (shape=%s, source=%s)", CLEAN_CSV_PATH, clean_df.shape, source)
    logger.info("Saved cleaning report to %s", CLEANING_REPORT_PATH)
    return clean_df


def main() -> None:
    logging.basicConfig(level=logging.INFO, format="%(asctime)s | %(levelname)s | %(message)s")
    df = load_or_prepare_clean_data(force_rebuild=True)
    report = json.loads(CLEANING_REPORT_PATH.read_text(encoding="utf-8"))
    print("=== CKD Data Cleaning Complete ===")
    print(f"Source           : {report['source']}")
    print(f"Raw shape        : {tuple(report['raw_shape'])}")
    print(f"Clean shape      : {df.shape}")
    print(f"Dropped ID cols  : {report['dropped_id_columns']}")
    print(f"Class counts     : CKD(1)={(df[TARGET_COL]==1).sum()}, NOT_CKD(0)={(df[TARGET_COL]==0).sum()}")
    print(f"Complete cases   : {report['complete_cases_count']} / {len(df)}")
    print(f"Total missing    : {report['total_missing_cells']} cells")
    print(f"Anomalies found  : tabs={report['anomalies_detected']['tab_char_cells']}, "
          f"?={report['anomalies_detected']['question_mark_cells']}, "
          f"whitespace={report['anomalies_detected']['whitespace_dirty_cells']}")
    print(f"Dtypes valid     : numeric={all(df[c].dtype == 'float64' for c in NUMERIC_COLS)}, "
          f"target={df[TARGET_COL].dtype}")
    print(f"Output saved     : {CLEAN_CSV_PATH}")


if __name__ == "__main__":
    main()
