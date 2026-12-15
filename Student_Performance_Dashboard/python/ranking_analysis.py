"""
Student Ranking & Topper Analysis Module.
HCL Training - Data Analyst Domain (Project Number: 12)
"""

from __future__ import annotations

from typing import Dict

import numpy as np
import pandas as pd


def compute_subject_ranks(df: pd.DataFrame) -> pd.DataFrame:
    out = df.copy()
    eligible = out["Result"].isin(["Pass", "Fail"]) & out["Total_Marks"].notna()
    out["Subject_Rank"] = np.nan
    out["Subject_Dense_Rank"] = np.nan

    if eligible.any():
        elig_df = out.loc[eligible]
        out.loc[eligible, "Subject_Rank"] = elig_df.groupby("Subject_ID")["Total_Marks"].rank(method="min", ascending=False).astype(int)
        out.loc[eligible, "Subject_Dense_Rank"] = elig_df.groupby("Subject_ID")["Total_Marks"].rank(method="dense", ascending=False).astype(int)

    out["Subject_Rank"] = out["Subject_Rank"].astype("Int64")
    out["Subject_Dense_Rank"] = out["Subject_Dense_Rank"].astype("Int64")
    return out


def compute_overall_rankings(df: pd.DataFrame) -> Dict[str, pd.DataFrame]:
    student_meta = (
        df.groupby(["Student_ID", "Student_Name", "Department", "Semester"], as_index=False)
        .agg(
            Enrolled_Subjects=("Subject_ID", "count"),
            Evaluated_Subjects=("Result", lambda s: int(s.isin(["Pass", "Fail"]).sum())),
            Passed_Subjects=("Result", lambda s: int((s == "Pass").sum())),
            Failed_Subjects=("Result", lambda s: int((s == "Fail").sum())),
            Absent_Subjects=("Result", lambda s: int((s == "Absent").sum())),
            Incomplete_Subjects=("Result", lambda s: int((s == "Incomplete").sum())),
            Total_Marks_Sum=("Total_Marks", "sum"),
            Average_Marks=("Total_Marks", "mean"),
            Avg_Attendance=("Attendance_Percentage", "mean"),
        )
    )
    student_meta["Average_Marks"] = student_meta["Average_Marks"].round(2)
    student_meta["Total_Marks_Sum"] = student_meta["Total_Marks_Sum"].round(2)
    student_meta["Avg_Attendance"] = student_meta["Avg_Attendance"].round(2)
    student_meta["Full_Rank_Eligible"] = (
        (student_meta["Evaluated_Subjects"] == student_meta["Enrolled_Subjects"])
        & (student_meta["Evaluated_Subjects"] > 0)
    )

    student_meta["Overall_Rank"] = pd.Series([pd.NA] * len(student_meta), dtype="Int64")
    student_meta["Overall_Dense_Rank"] = pd.Series([pd.NA] * len(student_meta), dtype="Int64")

    elig = student_meta["Full_Rank_Eligible"]
    if elig.any():
        student_meta.loc[elig, "Overall_Rank"] = student_meta.loc[elig, "Average_Marks"].rank(method="min", ascending=False).astype("Int64")
        student_meta.loc[elig, "Overall_Dense_Rank"] = student_meta.loc[elig, "Average_Marks"].rank(method="dense", ascending=False).astype("Int64")

    student_meta = student_meta.sort_values(
        by=["Overall_Rank", "Average_Marks", "Student_ID"],
        ascending=[True, False, True],
        na_position="last",
    ).reset_index(drop=True)

    return {
        "overall_rankings": student_meta,
        "toppers": student_meta[student_meta["Overall_Rank"] == 1].copy(),
        "top_10": student_meta[student_meta["Overall_Rank"].notna()].head(10).copy(),
    }
