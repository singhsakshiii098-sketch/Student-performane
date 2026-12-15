"""
Attendance Analysis Module.
HCL Training - Data Analyst Domain (Project Number: 12)
"""

from __future__ import annotations

from typing import Any, Dict

import pandas as pd

from config import DEFAULT_ATTENDANCE_THRESHOLD


def analyze_attendance(df: pd.DataFrame, threshold: float = DEFAULT_ATTENDANCE_THRESHOLD) -> Dict[str, Any]:
    valid_df = df[df["Attendance_Valid"] == True].copy()

    student_att = (
        valid_df.groupby(["Student_ID", "Student_Name", "Department", "Semester"], as_index=False)
        .agg(
            Total_Classes=("Total_Classes", "sum"),
            Attended_Classes=("Attended_Classes", "sum"),
            Subjects_Tracked=("Subject_ID", "count"),
        )
    )
    student_att["Attendance_Percentage"] = ((student_att["Attended_Classes"] / student_att["Total_Classes"]) * 100.0).round(2)
    student_att["Attendance_Status"] = student_att["Attendance_Percentage"].apply(
        lambda pct: f"Below {threshold:g}%" if pct < threshold else f"Meets {threshold:g}%+"
    )

    low_att_students = student_att[student_att["Attendance_Percentage"] < threshold].sort_values(
        by=["Attendance_Percentage", "Student_ID"]
    ).reset_index(drop=True)
    adequate_att_students = student_att[student_att["Attendance_Percentage"] >= threshold].sort_values(
        by=["Attendance_Percentage", "Student_ID"], ascending=[False, True]
    ).reset_index(drop=True)

    dept_att = (
        valid_df.groupby("Department", as_index=False)
        .agg(
            Avg_Attendance=("Attendance_Percentage", "mean"),
            Total_Classes=("Total_Classes", "sum"),
            Attended_Classes=("Attended_Classes", "sum"),
            Student_Count=("Student_ID", "nunique"),
        )
    )
    dept_att["Weighted_Attendance"] = ((dept_att["Attended_Classes"] / dept_att["Total_Classes"]) * 100.0).round(2)
    dept_att["Avg_Attendance"] = dept_att["Avg_Attendance"].round(2)
    dept_att = dept_att.sort_values(by="Avg_Attendance", ascending=False).reset_index(drop=True)

    sub_att = (
        valid_df.groupby(["Subject_ID", "Subject_Name", "Department"], as_index=False)
        .agg(
            Avg_Attendance=("Attendance_Percentage", "mean"),
            Low_Attendance_Count=("Attendance_Percentage", lambda s: int((s < threshold).sum())),
            Record_Count=("Student_ID", "count"),
        )
    )
    sub_att["Avg_Attendance"] = sub_att["Avg_Attendance"].round(2)
    sub_att = sub_att.sort_values(by="Avg_Attendance", ascending=True).reset_index(drop=True)

    lowest_10_students = student_att.sort_values(by=["Attendance_Percentage", "Student_ID"]).head(10).reset_index(drop=True)

    return {
        "threshold": threshold,
        "average_attendance": round(float(valid_df["Attendance_Percentage"].mean()), 2) if len(valid_df) else 0.0,
        "student_attendance": student_att,
        "low_attendance_students": low_att_students,
        "adequate_attendance_students": adequate_att_students,
        "department_attendance": dept_att,
        "subject_attendance": sub_att,
        "lowest_attendance_students": lowest_10_students,
    }
