# Problem Statement & Formal KPI Definitions

**Project:** Student Performance and Attendance Dashboard (HCL Project 12 — HR & Education)

## 1. Problem Statement
Academic institutions collect examination scores and subject-level attendance registers in disconnected files that frequently contain duplicate entries, missing marks, out-of-range scores, division-by-zero attendance errors, and ambiguous handling of absent students. This project implements a unified, auditable analytics pipeline across Python, Oracle SQL/PLSQL, and Power BI to convert raw records into accurate academic KPIs, low-attendance alerts, tie-aware rankings, and actionable institutional insights.

## 2. Formal KPI Definitions
- **Total Students:** `COUNT(DISTINCT Student_ID)` across validated students.
- **Average Marks:** Mean of `Total_Marks` strictly across evaluated exams (`Result IN ('Pass', 'Fail')`).
- **Overall Pass Rate (%):** `(Passed_Exams / Eligible_Exams) × 100` (excludes Absent & Incomplete).
- **Overall Fail Rate (%):** `(Failed_Exams / Eligible_Exams) × 100` (`Pass Rate + Fail Rate = 100%`).
- **Weighted Attendance (%):** `(SUM(Attended_Classes) / SUM(Total_Classes)) × 100` over valid registers (`Total_Classes > 0`, `Attended <= Total`).
- **Students Below Threshold:** Students with weighted attendance strictly below the configurable threshold (default `75%`).
- **Overall Rank / Dense Rank:** `RANK()` and `DENSE_RANK()` over full-load evaluated students ordered by `Average_Marks DESC`.
