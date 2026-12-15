"""
Python Data-Cleaning Pipeline for Student Performance and Attendance Dashboard.
HCL Training - Data Analyst Domain (Project Number: 12)
"""

from __future__ import annotations

import json
import re
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Tuple

import numpy as np
import pandas as pd

from config import (
    CLEANED_DATA_FILE,
    DATASET_ORIGIN_LABEL,
    MAX_EXTERNAL_MARKS,
    MAX_INTERNAL_MARKS,
    MIN_MARKS,
    PASSING_MARKS,
    PROCESSED_DATA_DIR,
    RAW_ATTENDANCE_FILE,
    RAW_MARKS_FILE,
    REPORTS_DIR,
    VALID_DEPARTMENTS,
    VALID_SUBJECTS,
)
from grade_calculation import apply_grades_to_dataframe

REQUIRED_MARKS_COLUMNS = [
    "Student_ID", "Student_Name", "Department", "Semester",
    "Subject_ID", "Subject_Name", "Internal_Marks", "External_Marks",
    "Total_Marks", "Exam_Date", "Result", "Grade",
]
REQUIRED_ATTENDANCE_COLUMNS = [
    "Student_ID", "Subject_ID", "Subject_Name",
    "Total_Classes", "Attended_Classes", "Attendance_Percentage",
]
STUDENT_ID_PATTERN = re.compile(r"^STU\d{3,}$")


def validate_columns(df: pd.DataFrame, expected: List[str], dataset_name: str) -> None:
    missing = [col for col in expected if col not in df.columns]
    if missing:
        raise ValueError(f"{dataset_name} is missing required columns: {missing}")


def clean_datasets(
    marks_path: Path = RAW_MARKS_FILE,
    attendance_path: Path = RAW_ATTENDANCE_FILE,
    output_path: Path = CLEANED_DATA_FILE,
    passing_marks: float = PASSING_MARKS,
) -> Tuple[pd.DataFrame, Dict[str, Any]]:
    raw_marks = pd.read_csv(marks_path, dtype={"Student_ID": str, "Subject_ID": str})
    raw_att = pd.read_csv(attendance_path, dtype={"Student_ID": str, "Subject_ID": str})

    validate_columns(raw_marks, REQUIRED_MARKS_COLUMNS, "student_marks.csv")
    validate_columns(raw_att, REQUIRED_ATTENDANCE_COLUMNS, "student_attendance.csv")

    audit_log: List[Dict[str, str]] = []
    excluded_records: List[Dict[str, str]] = []

    marks_df = raw_marks.copy()
    att_df = raw_att.copy()

    for col in ["Student_ID", "Student_Name", "Department", "Subject_ID", "Subject_Name", "Result", "Grade", "Exam_Date"]:
        marks_df[col] = marks_df[col].fillna("").astype(str).str.strip()
    for col in ["Student_ID", "Subject_ID", "Subject_Name"]:
        att_df[col] = att_df[col].fillna("").astype(str).str.strip()

    marks_dup_mask = marks_df.duplicated(subset=["Student_ID", "Subject_ID", "Exam_Date"], keep="first")
    marks_duplicates_count = int(marks_dup_mask.sum())
    for _, row in marks_df[marks_dup_mask].iterrows():
        excluded_records.append({
            "Source": "student_marks.csv",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Reason": f"Duplicate student-subject-exam key ({row['Exam_Date']})",
        })
    marks_df = marks_df[~marks_dup_mask].copy()

    att_dup_mask = att_df.duplicated(subset=["Student_ID", "Subject_ID"], keep="first")
    att_duplicates_count = int(att_dup_mask.sum())
    for _, row in att_df[att_dup_mask].iterrows():
        excluded_records.append({
            "Source": "student_attendance.csv",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Reason": "Duplicate student-subject attendance key",
        })
    att_df = att_df[~att_dup_mask].copy()

    invalid_sid_marks = ~marks_df["Student_ID"].str.match(STUDENT_ID_PATTERN)
    invalid_sid_marks_count = int(invalid_sid_marks.sum())
    for _, row in marks_df[invalid_sid_marks].iterrows():
        excluded_records.append({
            "Source": "student_marks.csv",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Reason": "Malformed Student_ID (does not match STU### pattern)",
        })
    marks_df = marks_df[~invalid_sid_marks].copy()

    invalid_sub_marks = ~marks_df["Subject_ID"].isin(VALID_SUBJECTS.keys())
    invalid_sub_marks_count = int(invalid_sub_marks.sum())
    for _, row in marks_df[invalid_sub_marks].iterrows():
        excluded_records.append({
            "Source": "student_marks.csv",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Reason": f"Invalid Subject_ID '{row['Subject_ID']}' not in master SUBJECT catalog",
        })
    marks_df = marks_df[~invalid_sub_marks].copy()

    invalid_dept_marks = ~marks_df["Department"].isin(VALID_DEPARTMENTS.keys())
    invalid_dept_count = int(invalid_dept_marks.sum())
    marks_df = marks_df[~invalid_dept_marks].copy()

    valid_student_ids = set(marks_df["Student_ID"].unique())
    orphan_att_mask = (~att_df["Student_ID"].isin(valid_student_ids)) | (~att_df["Subject_ID"].isin(VALID_SUBJECTS.keys()))
    orphan_att_count = int(orphan_att_mask.sum())
    for _, row in att_df[orphan_att_mask].iterrows():
        excluded_records.append({
            "Source": "student_attendance.csv",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Reason": "Orphan Student_ID or invalid Subject_ID with no matching enrollment in marks",
        })
    att_df = att_df[~orphan_att_mask].copy()

    marks_df["Internal_Marks"] = pd.to_numeric(marks_df["Internal_Marks"], errors="coerce")
    marks_df["External_Marks"] = pd.to_numeric(marks_df["External_Marks"], errors="coerce")
    marks_df["Semester"] = pd.to_numeric(marks_df["Semester"], errors="coerce").astype("Int64")

    marks_df["Is_Absent"] = (
        marks_df["Result"].str.lower().isin(["absent", "ab"])
        | marks_df["Grade"].str.upper().isin(["AB", "ABSENT"])
    )
    absent_count = int(marks_df["Is_Absent"].sum())
    marks_df.loc[marks_df["Is_Absent"], ["Internal_Marks", "External_Marks", "Total_Marks"]] = np.nan

    non_absent = ~marks_df["Is_Absent"]
    invalid_internal = non_absent & marks_df["Internal_Marks"].notna() & (
        (marks_df["Internal_Marks"] < MIN_MARKS) | (marks_df["Internal_Marks"] > MAX_INTERNAL_MARKS)
    )
    invalid_external = non_absent & marks_df["External_Marks"].notna() & (
        (marks_df["External_Marks"] < MIN_MARKS) | (marks_df["External_Marks"] > MAX_EXTERNAL_MARKS)
    )
    invalid_marks_mask = invalid_internal | invalid_external
    invalid_marks_count = int(invalid_marks_mask.sum())
    for _, row in marks_df[invalid_marks_mask].iterrows():
        excluded_records.append({
            "Source": "student_marks.csv",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Reason": f"Out-of-bounds marks (Internal={row['Internal_Marks']}, External={row['External_Marks']})",
        })
    marks_df = marks_df[~invalid_marks_mask].copy()

    missing_non_absent_mask = (~marks_df["Is_Absent"]) & (
        marks_df["Internal_Marks"].isna() | marks_df["External_Marks"].isna()
    )
    missing_marks_records_count = int(missing_non_absent_mask.sum())
    for _, row in marks_df[missing_non_absent_mask].iterrows():
        audit_log.append({
            "Action": "Flagged Incomplete",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Detail": "Missing Internal or External mark on non-absent record; classified Incomplete (INC)",
        })

    complete_mask = (~marks_df["Is_Absent"]) & (~missing_non_absent_mask)
    marks_df["Total_Marks"] = np.nan
    marks_df.loc[complete_mask, "Total_Marks"] = (
        marks_df.loc[complete_mask, "Internal_Marks"] + marks_df.loc[complete_mask, "External_Marks"]
    ).round(2)
    marks_df = apply_grades_to_dataframe(marks_df, passing_marks=passing_marks)

    att_df["Total_Classes"] = pd.to_numeric(att_df["Total_Classes"], errors="coerce")
    att_df["Attended_Classes"] = pd.to_numeric(att_df["Attended_Classes"], errors="coerce")
    att_df["Raw_Attendance_Percentage"] = pd.to_numeric(att_df["Attendance_Percentage"], errors="coerce")

    div_zero_mask = att_df["Total_Classes"].isna() | (att_df["Total_Classes"] <= 0)
    impossible_att_mask = (~div_zero_mask) & (
        att_df["Attended_Classes"].isna()
        | (att_df["Attended_Classes"] < 0)
        | (att_df["Attended_Classes"] > att_df["Total_Classes"])
    )
    invalid_att_mask = div_zero_mask | impossible_att_mask
    invalid_att_count = int(invalid_att_mask.sum())

    for _, row in att_df[div_zero_mask].iterrows():
        audit_log.append({
            "Action": "Attendance Division-by-Zero Guard",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Detail": f"Total_Classes={row['Total_Classes']} prevented division-by-zero; Attendance_Percentage set to NaN",
        })
    for _, row in att_df[impossible_att_mask].iterrows():
        audit_log.append({
            "Action": "Attendance Out-of-Range Guard",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Detail": f"Attended_Classes ({row['Attended_Classes']}) exceeds Total_Classes ({row['Total_Classes']}); set Attendance_Percentage to NaN",
        })

    att_df["Attendance_Valid"] = ~invalid_att_mask
    att_df["Attendance_Percentage"] = np.where(
        att_df["Attendance_Valid"],
        np.round((att_df["Attended_Classes"] / att_df["Total_Classes"]) * 100.0, 2),
        np.nan,
    )

    recalculated_mask = (
        att_df["Attendance_Valid"]
        & att_df["Raw_Attendance_Percentage"].notna()
        & (np.abs(att_df["Attendance_Percentage"] - att_df["Raw_Attendance_Percentage"]) > 0.05)
    )
    corrected_att_pct_count = int(recalculated_mask.sum())
    for _, row in att_df[recalculated_mask].iterrows():
        audit_log.append({
            "Action": "Recalculated Attendance_Percentage",
            "Student_ID": row["Student_ID"],
            "Subject_ID": row["Subject_ID"],
            "Detail": f"Corrected stale raw value {row['Raw_Attendance_Percentage']}% -> {row['Attendance_Percentage']}%",
        })

    merged_df = pd.merge(
        marks_df,
        att_df[["Student_ID", "Subject_ID", "Total_Classes", "Attended_Classes", "Attendance_Percentage", "Attendance_Valid"]],
        on=["Student_ID", "Subject_ID"],
        how="left",
    )
    merged_df["Subject_Name"] = merged_df["Subject_ID"].map(lambda sid: str(VALID_SUBJECTS[sid]["name"]))
    merged_df["Data_Origin"] = DATASET_ORIGIN_LABEL
    merged_df = merged_df.sort_values(by=["Student_ID", "Subject_ID"]).reset_index(drop=True)

    PROCESSED_DATA_DIR.mkdir(parents=True, exist_ok=True)
    export_cols = [
        "Student_ID", "Student_Name", "Department", "Semester",
        "Subject_ID", "Subject_Name", "Exam_Date",
        "Internal_Marks", "External_Marks", "Total_Marks",
        "Result", "Grade", "Is_Absent",
        "Total_Classes", "Attended_Classes", "Attendance_Percentage", "Attendance_Valid",
        "Data_Origin",
    ]
    merged_df[export_cols].to_csv(output_path, index=False)

    quality_summary: Dict[str, Any] = {
        "generated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "data_origin": DATASET_ORIGIN_LABEL,
        "raw_marks_records": int(len(raw_marks)),
        "raw_attendance_records": int(len(raw_att)),
        "total_raw_records": int(len(raw_marks) + len(raw_att)),
        "cleaned_records": int(len(merged_df)),
        "unique_students": int(merged_df["Student_ID"].nunique()),
        "unique_subjects": int(merged_df["Subject_ID"].nunique()),
        "marks_duplicates_removed": marks_duplicates_count,
        "attendance_duplicates_removed": att_duplicates_count,
        "total_duplicates_removed": marks_duplicates_count + att_duplicates_count,
        "incomplete_non_absent_records": missing_marks_records_count,
        "absent_records_preserved": absent_count,
        "invalid_marks_excluded": invalid_marks_count,
        "invalid_student_id_excluded": invalid_sid_marks_count,
        "invalid_subject_id_excluded": invalid_sub_marks_count,
        "invalid_department_excluded": invalid_dept_count,
        "orphan_attendance_excluded": orphan_att_count,
        "invalid_attendance_flagged": invalid_att_count,
        "corrected_attendance_percentages": corrected_att_pct_count,
        "total_excluded_records": len(excluded_records),
        "excluded_records": excluded_records,
        "audit_log": audit_log,
        "validation_status": "PASSED",
    }
    (PROCESSED_DATA_DIR / "data_quality_summary.json").write_text(json.dumps(quality_summary, indent=2), encoding="utf-8")
    return merged_df, quality_summary


if __name__ == "__main__":
    df_clean, summary = clean_datasets()
    print(f"Cleaning complete: {len(df_clean)} cleaned records written to {CLEANED_DATA_FILE}")
