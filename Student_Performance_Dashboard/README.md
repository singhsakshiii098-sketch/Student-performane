# Student Performance and Attendance Dashboard

**HCL Training – Data Analyst Domain | Project Number: 12 | Domain: HR and Education**

> **Data Privacy Notice:** All student records in `data/raw/` are 100% synthetic demonstration data (`SYNTHETIC_DEMONSTRATION_DATA`). No real student PII is included.

## 1. Project Introduction & Objectives
An end-to-end academic analytics solution transforming raw examination marks and attendance logs into verified insights across **Python**, **Oracle SQL & PL/SQL**, **Power BI**, and a live **React + TypeScript** companion dashboard.

## 2. Technology Stack
- **Python (3.11+/3.14):** Pandas, NumPy, Matplotlib, Seaborn, OpenPyXL, unittest/pytest
- **Database:** Oracle SQL (DDL, Constraints, Views, Window Functions) & PL/SQL Procedures
- **BI:** Microsoft Power BI Desktop, DAX Measures, Synchronized Slicers, Drill-Down & Drill-Through
- **Companion Web App:** React, TypeScript, Express, Tailwind CSS, Recharts

## 3. Setup & Execution (VS Code)
```bash
cd Student_Performance_Dashboard
python -m venv .venv
pip install -r requirements.txt
python python/data_cleaning.py
python python/data_analysis.py
python python/visualization.py
python tests/test_project.py
```

## 4. Oracle Database Setup
Run sequentially in Oracle SQL Developer:
1. `@sql/01_create_tables.sql`
2. `@sql/02_constraints.sql`
3. Import `data/processed/cleaned_student_data.csv` into `STG_CLEANED_STUDENT_DATA` and load normalized tables
4. `@sql/03_views.sql`
5. `@sql/05_plsql_procedures.sql`
6. `@sql/04_analysis_queries.sql` & `@sql/06_validation_queries.sql`

## 5. Power BI Setup
Follow [`powerbi/DASHBOARD_GUIDE.md`](powerbi/DASHBOARD_GUIDE.md) and [`powerbi/DAX_MEASURES.md`](powerbi/DAX_MEASURES.md) in Microsoft Power BI Desktop on Windows.

## 6. Verified Results (`477` Cleaned Rows, `120` Students, `16` Subjects)
- **Overall Pass Rate:** **97.40%** (`450/462` eligible exams; `10` Absent & `5` Incomplete tracked separately)
- **Highest Average Marks Department:** **CSE** (`73.76` avg marks, `99.14%` pass rate)
- **Lowest Pass-Rate Subject:** **EC202 – Signals & Systems** (`89.66%` pass rate, `64.69` avg marks)
- **Best Attendance Department:** **IT** (`82.43%` avg attendance)
- **Students Below 75% Attendance:** **37 / 120**
- **Tied Overall Toppers (Rank #1):** **Kabir Verma (`STU001`, CSE)** & **Simran Joshi (`STU031`, IT)** (`93.00` avg)
- **Attendance–Marks Correlation:** **r = 0.3729** (positive association, not direct causation)
- **HCL Validation Suite:** **8 / 8 Test Cases PASSED** (see `reports/test_results.md`)
