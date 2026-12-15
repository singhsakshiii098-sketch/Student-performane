# HCL Validation & Test Results Report

**Project:** Student Performance and Attendance Dashboard (HCL Project 12)
**Execution Timestamp:** 2026-12-15 10:50:14
**Overall Suite Result:** **ALL 8 TEST CASES PASSED** (8 executed, 0 failed, 0 errors)

| Test Case | Expected Result | Actual Executed Result | Status |
| :--- | :--- | :--- | :---: |
| **Test Case 1: Absent Marks** | 10 absent rows preserved as Grade='AB', Result='Absent', Total=NULL; STU110 ME201=0 stays Fail/F | 10 absent rows preserved as AB/Absent; STU110 ME201=0 -> Fail/F | **PASS** |
| **Test Case 2: Low Attendance** | All students with weighted Attendance < 75.0% flagged; STU015 (75.0%) excluded; STU016 (74.0%) included | 37 students flagged below 75%; STU015=75.0% (OK), STU016=74.0% (Flagged) | **PASS** |
| **Test Case 3: Tied Rankings** | STU001/031 tie #1; STU002/061 tie #3 RANK / #2 DENSE; STU003 is #5 RANK / #3 DENSE | STU001/031=#1; STU002/061=#3/Dense #2; STU003=#5/Dense #3 | **PASS** |
| **Test Case 4: Grade Verification (20 Records)** | All 20 sampled student records match manual grade & result calculation 100% | 20 / 20 sampled records matched manual calculations identically | **PASS** |
| **Test Case 5: Pass Rate** | Pass Rate = (Passed / Eligible) * 100 excluding Absent & Incomplete; Pass + Fail = 100% | (450 / 462) * 100 = 97.40% (+ Fail 2.60% = 100.00%) | **PASS** |
| **Test Case 6: Topper Verification** | Topper(s) & Top 10 verified against source dataset | Toppers verified: STU001 & STU031 (Avg 93.00); Top 10 strictly ordered | **PASS** |
| **Test Case 7: Data Consistency** | Cleaned CSV on disk matches computed student count, records, marks, and KPIs | 477 cleaned records, 120 unique students verified identically | **PASS** |
| **Test Case 8: Missing & Duplicate Records** | All duplicates, missing marks, invalid bounds, bad IDs & invalid attendance logged | 10 duplicates, 5 incomplete, 3 invalid marks, 4 invalid att logged | **PASS** |

## 20-Record Manual vs. System Grade Verification

| # | Student ID | Subject ID | Internal | External | Total | Manual Grade | System Grade | Result | Match |
| ---: | :--- | :--- | ---: | ---: | ---: | :---: | :---: | :---: | :---: |
| 1 | `STU001` | `CS201` | 28 | 66 | 94 | `A+` | `A+` | Pass | MATCH |
| 2 | `STU001` | `CS202` | 29 | 64 | 93 | `A+` | `A+` | Pass | MATCH |
| 3 | `STU001` | `CS203` | 27 | 65 | 92 | `A+` | `A+` | Pass | MATCH |
| 4 | `STU001` | `CS204` | 28 | 65 | 93 | `A+` | `A+` | Pass | MATCH |
| 5 | `STU002` | `CS201` | 27 | 62 | 89 | `A+` | `A+` | Pass | MATCH |
| 6 | `STU002` | `CS202` | 26 | 63 | 89 | `A+` | `A+` | Pass | MATCH |
| 7 | `STU002` | `CS203` | 27 | 62 | 89 | `A+` | `A+` | Pass | MATCH |
| 8 | `STU002` | `CS204` | 26 | 63 | 89 | `A+` | `A+` | Pass | MATCH |
| 9 | `STU003` | `CS201` | 26 | 61 | 87 | `A+` | `A+` | Pass | MATCH |
| 10 | `STU003` | `CS202` | 26 | 61 | 87 | `A+` | `A+` | Pass | MATCH |
| 11 | `STU003` | `CS203` | 26 | 61 | 87 | `A+` | `A+` | Pass | MATCH |
| 12 | `STU003` | `CS204` | 26 | 61 | 87 | `A+` | `A+` | Pass | MATCH |
| 13 | `STU004` | `CS201` | 26 | 58 | 84 | `A+` | `A+` | Pass | MATCH |
| 14 | `STU004` | `CS202` | 26 | 59 | 85 | `A+` | `A+` | Pass | MATCH |
| 15 | `STU004` | `CS203` | 25 | 59 | 84 | `A+` | `A+` | Pass | MATCH |
| 16 | `STU004` | `CS204` | 26 | 59 | 85 | `A+` | `A+` | Pass | MATCH |
| 17 | `STU005` | `CS201` | 25 | 57 | 82 | `A+` | `A+` | Pass | MATCH |
| 18 | `STU005` | `CS202` | 25 | 57 | 82 | `A+` | `A+` | Pass | MATCH |
| 19 | `STU012` | `CS202` | NULL | NULL | NULL | `AB` | `AB` | Absent | MATCH |
| 20 | `STU018` | `CS201` | NULL | 57 | NULL | `INC` | `INC` | Incomplete | MATCH |
