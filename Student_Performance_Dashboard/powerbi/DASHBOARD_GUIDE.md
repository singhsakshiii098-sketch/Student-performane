# Microsoft Power BI Desktop Dashboard Build & Validation Guide

**Dashboard Title:** `STUDENT PERFORMANCE & ATTENDANCE ANALYTICS`  
**Project Reference:** HCL Training – Data Analyst Domain (Project Number: 12)

> **Transparency Disclosure:** Microsoft Power BI Desktop (`.pbix`) is a Windows desktop binary format. No fabricated `.pbix` is included; follow these steps in Power BI Desktop using `data/processed/cleaned_student_data.csv` (or Oracle views `VW_STUDENT_PERFORMANCE_DASHBOARD`) to assemble and save `Student_Performance_Dashboard.pbix`.

## 1. Data Import & Relationships
1. **Home -> Get Data -> Text/CSV** -> Select `data/processed/cleaned_student_data.csv` (or **Oracle Database** -> import normalized tables & views).
2. Keep blank cells in `Total_Marks` and `Attendance_Percentage` as `null` (never coerce Absent/Incomplete to `0`).
3. Add all measures from `powerbi/DAX_MEASURES.md` and create a Numeric Range What-If Parameter `Attendance Threshold` (50 to 95, default 75).

## 2. Synchronized Slicers Across Pages 1–4
- Department (`Department`)
- Subject (`Subject_Name`)
- Semester (`Semester`)
- Result (`Result`)
- Attendance Category (`Attendance Category`)

## 3. Four Dashboard Pages
- **Page 1 — Overview:** 7 KPI Cards (`Total Students`, `Average Marks`, `Overall Pass Rate`, `Overall Fail Rate`, `Average Attendance`, `Total Subjects`, `Students Below Threshold`) + Department Marks & Attendance Clustered Column Chart (Drill-Down: `Department -> Semester -> Subject_Name`) + Attendance vs Marks Scatter Chart.
- **Page 2 — Academic Performance:** Subject-wise Average Marks Bar Chart, Department Average Marks Column Chart, Pass/Fail/Absent Donut Chart, Grade Distribution Column Chart, and Top 10 Leaderboard Table (`Overall Student Rank`, `Overall Student Dense Rank`).
- **Page 3 — Attendance Analysis:** Attendance KPIs, Distribution Buckets Column Chart, Subject & Department Attendance Bar Charts with 75% Constant Reference Line, Low-Attendance Student Table, and Lowest 10 Attendance Bar Chart.
- **Page 4 — Student Details:** Searchable Student-Level Table with **Drill-Through** configured on `Student_ID`.

## 4. Validation Checklist (HCL Test Case 7)
Confirm with all slicers cleared:
- `Total Students = 120`, `Total Subjects = 16`
- `Overall Pass Rate = 97.40%`, `Overall Fail Rate = 2.60%`
- `Students Below Threshold (75%) = 37`
- `STU001` & `STU031` tied `#1`, `STU002` & `STU061` tied `#3 (RANK) / #2 (DENSE)`, `STU003 = #5 (RANK) / #3 (DENSE)`
