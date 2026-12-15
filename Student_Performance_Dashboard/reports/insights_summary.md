# Business & Academic Insights Summary

**Project:** Student Performance and Attendance Dashboard (HCL Project 12)
**Data Basis:** Calculated strictly from `data/processed/cleaned_student_data.csv` (Synthetic Demonstration Data)

## 1. Key Calculated Insights

- **Highest Average Marks Department:** **CSE** achieves the highest average score at **73.76** (Pass Rate: **99.14%**, n = 116 evaluated exams).
- **Lowest Pass-Rate Subject:** **EC202 (Signals & Systems)** in **ECE** records the lowest pass rate at **89.66%** (Average Marks: **64.69**).
- **Overall Pass Percentage:** **97.40%** (450 passed / 462 eligible evaluated exams). Overall Fail Rate is **2.60%** (12 failed). 10 Absent and 5 Incomplete records are excluded from the pass/fail denominator by policy.
- **Best Attendance Department:** **IT** leads institutional attendance with an average of **82.43%**.
- **Students Below 75% Attendance:** **37** out of **120** students fall below the 75% attendance requirement.
- **Overall Institutional Topper(s):** **Kabir Verma** (`STU001`, CSE, Avg 93.00), **Simran Joshi** (`STU031`, IT, Avg 93.00) (tied at Rank #1).
- **Attendance & Academic Performance Association:** Pearson correlation is **r = 0.3729** (statistical association, not proof of direct causation).

## 2. Top 10 Performers

| `RANK()` | `DENSE_RANK()` | Student ID | Student Name | Department | Total Marks | Average Marks | Weighted Attendance (%) |
| ---: | ---: | :--- | :--- | :--- | ---: | ---: | ---: |
| 1 | 1 | `STU001` | Kabir Verma | CSE | 372 | 93.00 | 96.67% |
| 1 | 1 | `STU031` | Simran Joshi | IT | 372 | 93.00 | 95.00% |
| 3 | 2 | `STU002` | Ishita Joshi | CSE | 356 | 89.00 | 91.67% |
| 3 | 2 | `STU061` | Bhavna Verma | ECE | 356 | 89.00 | 90.00% |
| 5 | 3 | `STU003` | Pranav Banerjee | CSE | 348 | 87.00 | 88.33% |
| 6 | 4 | `STU091` | Tanvi Bhatia | ME | 343 | 85.75 | 88.10% |
| 7 | 5 | `STU004` | Riya Sinha | CSE | 338 | 84.50 | 74.22% |
| 8 | 6 | `STU032` | Meera Gupta | IT | 336 | 84.00 | 77.27% |
| 9 | 7 | `STU062` | Siddharth Rastogi | ECE | 332 | 83.00 | 87.91% |
| 10 | 8 | `STU005` | Riya Agarwal | CSE | 328 | 82.00 | 73.81% |
