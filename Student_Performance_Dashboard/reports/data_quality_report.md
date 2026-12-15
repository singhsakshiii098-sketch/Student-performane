# Data Quality Report

**Project:** Student Performance and Attendance Dashboard (HCL Project 12)
**Data Origin:** `SYNTHETIC_DEMONSTRATION_DATA` (Fictional academic dataset for demonstration)
**Validation Status:** **PASSED**

## 1. Executive Summary Metrics

| Metric | Count |
| :--- | ---: |
| Raw Marks Records (`student_marks.csv`) | 489 |
| Raw Attendance Records (`student_attendance.csv`) | 485 |
| Total Raw Input Records | 974 |
| Final Cleaned Merged Records (`cleaned_student_data.csv`) | 477 |
| Validated Unique Students | 120 |
| Validated Unique Subjects | 16 |
| Duplicate Records Detected & Removed | 10 (6 marks, 4 attendance) |
| Absent Exam Records Preserved (Not Converted to 0) | 10 |
| Non-Absent Missing Marks Flagged as `Incomplete` (`INC`) | 5 |
| Out-of-Range Marks Excluded | 3 |
| Malformed / Orphan Student IDs Excluded | 2 |
| Invalid Subject IDs Excluded | 2 |
| Invalid Attendance Records Flagged (Div-by-Zero / >100%) | 4 |
| Stale Attendance Percentages Recalculated & Corrected | 4 |

## 2. Excluded Records & Reasons

| Source File | Student_ID | Subject_ID | Exclusion Reason |
| :--- | :--- | :--- | :--- |
| `student_marks.csv` | `STU001` | `CS201` | Duplicate student-subject-exam key (2025-11-10) |
| `student_marks.csv` | `STU011` | `CS203` | Duplicate student-subject-exam key (2025-11-15) |
| `student_marks.csv` | `STU032` | `IT202` | Duplicate student-subject-exam key (2025-11-12) |
| `student_marks.csv` | `STU053` | `IT203` | Duplicate student-subject-exam key (2025-11-15) |
| `student_marks.csv` | `STU079` | `EC204` | Duplicate student-subject-exam key (2025-11-19) |
| `student_marks.csv` | `STU106` | `ME201` | Duplicate student-subject-exam key (2025-11-11) |
| `student_attendance.csv` | `STU002` | `CS202` | Duplicate student-subject attendance key |
| `student_attendance.csv` | `STU023` | `CS201` | Duplicate student-subject attendance key |
| `student_attendance.csv` | `STU048` | `IT203` | Duplicate student-subject attendance key |
| `student_attendance.csv` | `STU086` | `EC201` | Duplicate student-subject attendance key |
| `student_marks.csv` | `STU010` | `SUB999` | Invalid Subject_ID 'SUB999' not in master SUBJECT catalog |
| `student_marks.csv` | `STU040` | `XX101` | Invalid Subject_ID 'XX101' not in master SUBJECT catalog |
| `student_marks.csv` | `INVALID_ID` | `CS201` | Malformed Student_ID (does not match STU### pattern) |
| `student_attendance.csv` | `STU999` | `CS201` | Orphan Student_ID or invalid Subject_ID with no matching enrollment in marks |
| `student_marks.csv` | `STU022` | `CS203` | Out-of-bounds marks (Internal=35.0, External=57.0; valid 0-30 / 0-70) |
| `student_marks.csv` | `STU055` | `IT204` | Out-of-bounds marks (Internal=27.0, External=78.0; valid 0-30 / 0-70) |
| `student_marks.csv` | `STU083` | `EC203` | Out-of-bounds marks (Internal=17.0, External=-5.0; valid 0-30 / 0-70) |

## 3. Corrections & Audit Actions Log

| Action | Student_ID | Subject_ID | Detail |
| :--- | :--- | :--- | :--- |
| Recalculated Attendance_Percentage | `STU008` | `CS201` | Corrected stale raw value 86.06% -> 95.56% |
| Attendance Division-by-Zero Guard | `STU027` | `CS202` | Total_Classes=0 prevented division-by-zero; Attendance_Percentage set to blank |
| Recalculated Attendance_Percentage | `STU036` | `IT202` | Corrected stale raw value 72.5% -> 82.0% |
| Attendance Out-of-Range Guard | `STU049` | `IT201` | Attended_Classes (55.0) exceeds Total_Classes (50.0); Attendance_Percentage set to blank |
| Recalculated Attendance_Percentage | `STU066` | `EC201` | Corrected stale raw value 70.5% -> 80.0% |
| Attendance Division-by-Zero Guard | `STU074` | `EC204` | Total_Classes=0 prevented division-by-zero; Attendance_Percentage set to blank |
| Recalculated Attendance_Percentage | `STU095` | `ME203` | Corrected stale raw value 90.5% -> 100.0% |
| Attendance Out-of-Range Guard | `STU103` | `ME202` | Attended_Classes (48.0) exceeds Total_Classes (45.0); Attendance_Percentage set to blank |
| Flagged Incomplete | `STU018` | `CS201` | Missing Internal or External mark on non-absent record; preserved as blank and classified Incomplete (INC) |
| Flagged Incomplete | `STU044` | `IT202` | Missing Internal or External mark on non-absent record; preserved as blank and classified Incomplete (INC) |
| Flagged Incomplete | `STU071` | `EC203` | Missing Internal or External mark on non-absent record; preserved as blank and classified Incomplete (INC) |
| Flagged Incomplete | `STU098` | `ME203` | Missing Internal or External mark on non-absent record; preserved as blank and classified Incomplete (INC) |
| Flagged Incomplete | `STU109` | `ME204` | Missing Internal or External mark on non-absent record; preserved as blank and classified Incomplete (INC) |
