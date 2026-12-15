"""
Main Academic Performance Analysis Orchestrator.
HCL Training - Data Analyst Domain (Project Number: 12)
"""

from __future__ import annotations

from typing import Any, Dict

import numpy as np
import pandas as pd

from attendance_analysis import analyze_attendance
from config import DEFAULT_ATTENDANCE_THRESHOLD, PASSING_MARKS
from data_cleaning import clean_datasets
from ranking_analysis import compute_overall_rankings, compute_subject_ranks


def run_full_analysis(
    attendance_threshold: float = DEFAULT_ATTENDANCE_THRESHOLD,
    passing_marks: float = PASSING_MARKS,
) -> Dict[str, Any]:
    cleaned_df, quality_summary = clean_datasets(passing_marks=passing_marks)
    ranked_df = compute_subject_ranks(cleaned_df)
    ranking_results = compute_overall_rankings(ranked_df)
    attendance_results = analyze_attendance(ranked_df, threshold=attendance_threshold)

    eligible_df = ranked_df[ranked_df["Result"].isin(["Pass", "Fail"])].copy()
    passed_count = int((eligible_df["Result"] == "Pass").sum())
    failed_count = int((eligible_df["Result"] == "Fail").sum())
    absent_count = int((ranked_df["Result"] == "Absent").sum())
    incomplete_count = int((ranked_df["Result"] == "Incomplete").sum())
    eligible_count = len(eligible_df)

    pass_rate = round((passed_count / eligible_count) * 100.0, 2) if eligible_count else 0.0
    fail_rate = round((failed_count / eligible_count) * 100.0, 2) if eligible_count else 0.0
    avg_marks = round(float(eligible_df["Total_Marks"].mean()), 2) if eligible_count else 0.0

    dept_perf = (
        eligible_df.groupby("Department", as_index=False)
        .agg(
            Avg_Marks=("Total_Marks", "mean"),
            Pass_Count=("Result", lambda s: int((s == "Pass").sum())),
            Eligible_Count=("Result", "count"),
            Student_Count=("Student_ID", "nunique"),
        )
    )
    dept_perf["Avg_Marks"] = dept_perf["Avg_Marks"].round(2)
    dept_perf["Pass_Rate"] = ((dept_perf["Pass_Count"] / dept_perf["Eligible_Count"]) * 100.0).round(2)
    dept_perf = dept_perf.sort_values(by="Avg_Marks", ascending=False).reset_index(drop=True)

    sub_perf = (
        eligible_df.groupby(["Subject_ID", "Subject_Name", "Department"], as_index=False)
        .agg(
            Avg_Marks=("Total_Marks", "mean"),
            Pass_Count=("Result", lambda s: int((s == "Pass").sum())),
            Eligible_Count=("Result", "count"),
        )
    )
    sub_perf["Avg_Marks"] = sub_perf["Avg_Marks"].round(2)
    sub_perf["Pass_Rate"] = ((sub_perf["Pass_Count"] / sub_perf["Eligible_Count"]) * 100.0).round(2)
    sub_perf = sub_perf.sort_values(by="Pass_Rate", ascending=True).reset_index(drop=True)

    corr_df = eligible_df[eligible_df["Attendance_Valid"] == True].dropna(
        subset=["Attendance_Percentage", "Total_Marks"]
    )
    pearson_r = round(float(np.corrcoef(corr_df["Attendance_Percentage"], corr_df["Total_Marks"])[0, 1]), 4) if len(corr_df) > 2 else 0.0

    return {
        "cleaned_df": ranked_df,
        "quality_summary": quality_summary,
        "kpis": {
            "total_students": int(ranked_df["Student_ID"].nunique()),
            "total_subjects": int(ranked_df["Subject_ID"].nunique()),
            "eligible_exam_records": eligible_count,
            "passed_records": passed_count,
            "failed_records": failed_count,
            "absent_records": absent_count,
            "incomplete_records": incomplete_count,
            "average_marks": avg_marks,
            "overall_pass_rate": pass_rate,
            "overall_fail_rate": fail_rate,
            "average_attendance": attendance_results["average_attendance"],
            "students_below_threshold": int(len(attendance_results["low_attendance_students"])),
            "attendance_marks_pearson_r": pearson_r,
        },
        "department_performance": dept_perf,
        "subject_performance": sub_perf,
        "attendance": attendance_results,
        "rankings": ranking_results,
    }


if __name__ == "__main__":
    results = run_full_analysis()
    for k, v in results["kpis"].items():
        print(f"{k}: {v}")
