"""
Visualization & Excel Reporting Module (Matplotlib, Seaborn, OpenPyXL).
HCL Training - Data Analyst Domain (Project Number: 12)
"""

from __future__ import annotations

import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

from config import CHARTS_DIR, PROCESSED_DATA_DIR
from data_analysis import run_full_analysis


def generate_visualizations() -> None:
    results = run_full_analysis()
    df = results["cleaned_df"]
    dept_perf = results["department_performance"]
    sub_perf = results["subject_performance"]
    att_res = results["attendance"]

    CHARTS_DIR.mkdir(parents=True, exist_ok=True)
    sns.set_theme(style="whitegrid", palette="deep")

    plt.figure(figsize=(8, 5))
    ax = sns.barplot(data=dept_perf, x="Department", y="Avg_Marks", color="#1D4ED8")
    ax.set_title("Department-wise Average Marks", fontsize=13, fontweight="bold")
    ax.set_ylabel("Average Marks (out of 100)")
    ax.set_ylim(0, 100)
    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "department_average_marks.png", dpi=150)
    plt.close()

    plt.figure(figsize=(10, 6))
    sub_sorted = sub_perf.sort_values("Pass_Rate", ascending=True)
    ax = sns.barplot(data=sub_sorted, y="Subject_ID", x="Pass_Rate", color="#0F766E")
    ax.set_title("Subject-wise Pass Rate (%)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Pass Rate (%)")
    ax.set_xlim(0, 105)
    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "subject_pass_rate.png", dpi=150)
    plt.close()

    grade_order = ["A+", "A", "B", "C", "D", "F", "AB", "INC"]
    grade_counts = df["Grade"].value_counts().reindex(grade_order, fill_value=0)
    plt.figure(figsize=(8, 5))
    ax = sns.barplot(x=grade_counts.index, y=grade_counts.values, color="#334155")
    ax.set_title("Grade Distribution (Including Absent & Incomplete)", fontsize=13, fontweight="bold")
    ax.set_xlabel("Grade")
    ax.set_ylabel("Number of Exam Records")
    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "grade_distribution.png", dpi=150)
    plt.close()

    eligible = df[df["Result"].isin(["Pass", "Fail"]) & (df["Attendance_Valid"] == True)]
    plt.figure(figsize=(8, 5))
    ax = sns.scatterplot(data=eligible, x="Attendance_Percentage", y="Total_Marks", hue="Department", alpha=0.75)
    ax.axvline(att_res["threshold"], color="#B91C1C", linestyle="--", label=f"Threshold ({att_res['threshold']:g}%)")
    ax.set_title("Attendance Percentage vs. Total Marks", fontsize=13, fontweight="bold")
    plt.legend(bbox_to_anchor=(1.02, 1), loc="upper left")
    plt.tight_layout()
    plt.savefig(CHARTS_DIR / "attendance_vs_marks.png", dpi=150)
    plt.close()

    excel_path = PROCESSED_DATA_DIR / "student_analytics_summary.xlsx"
    with pd.ExcelWriter(excel_path, engine="openpyxl") as writer:
        df.to_excel(writer, sheet_name="Cleaned_Data", index=False)
        dept_perf.to_excel(writer, sheet_name="Department_Performance", index=False)
        sub_perf.to_excel(writer, sheet_name="Subject_Performance", index=False)
        att_res["low_attendance_students"].to_excel(writer, sheet_name="Low_Attendance", index=False)
        results["rankings"]["top_10"].to_excel(writer, sheet_name="Top_10_Students", index=False)


if __name__ == "__main__":
    generate_visualizations()
