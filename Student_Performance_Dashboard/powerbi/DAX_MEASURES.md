# Power BI DAX Measures Specification

**Project:** Student Performance and Attendance Dashboard (HCL Project 12)  
**Dashboard Title:** `STUDENT PERFORMANCE & ATTENDANCE ANALYTICS`

> **Disclosure:** Binary `.pbix` compilation requires Microsoft Power BI Desktop on Windows. All DAX measures below are synchronized with `python/data_analysis.py` and `sql/03_views.sql` so every visual and KPI responds dynamically to slicers.

## 1. Configurable Attendance Threshold Parameter
```dax
Attendance Threshold Value = SELECTEDVALUE('Attendance Threshold'[Attendance Threshold], 75)
```

## 2. Core KPI Measures (Page 1: Overview)
```dax
Total Students = DISTINCTCOUNT(CleanedStudentData[Student_ID])

Total Subjects = DISTINCTCOUNT(CleanedStudentData[Subject_ID])

Eligible Exam Records =
CALCULATE(COUNTROWS(CleanedStudentData), CleanedStudentData[Result] IN { "Pass", "Fail" })

Passed Records =
CALCULATE(COUNTROWS(CleanedStudentData), CleanedStudentData[Result] = "Pass")

Failed Records =
CALCULATE(COUNTROWS(CleanedStudentData), CleanedStudentData[Result] = "Fail")

Absent Records =
CALCULATE(COUNTROWS(CleanedStudentData), CleanedStudentData[Result] = "Absent")

Average Marks =
CALCULATE(AVERAGE(CleanedStudentData[Total_Marks]), CleanedStudentData[Result] IN { "Pass", "Fail" })

Overall Pass Rate = DIVIDE([Passed Records], [Eligible Exam Records], 0)

Overall Fail Rate = DIVIDE([Failed Records], [Eligible Exam Records], 0)
```

## 3. Attendance Measures (Page 3: Attendance Analysis)
```dax
Average Attendance =
CALCULATE(AVERAGE(CleanedStudentData[Attendance_Percentage]), CleanedStudentData[Attendance_Valid] = TRUE()) / 100

Weighted Attendance % =
VAR Attended = CALCULATE(SUM(CleanedStudentData[Attended_Classes]), CleanedStudentData[Attendance_Valid] = TRUE())
VAR TotalCls = CALCULATE(SUM(CleanedStudentData[Total_Classes]), CleanedStudentData[Attendance_Valid] = TRUE())
RETURN DIVIDE(Attended, TotalCls, BLANK())

Students Below Threshold =
VAR ThresholdPct = [Attendance Threshold Value] / 100
RETURN COUNTROWS(FILTER(VALUES(CleanedStudentData[Student_ID]), NOT ISBLANK([Weighted Attendance %]) && [Weighted Attendance %] < ThresholdPct))

Students Meeting Threshold =
VAR ThresholdPct = [Attendance Threshold Value] / 100
RETURN COUNTROWS(FILTER(VALUES(CleanedStudentData[Student_ID]), NOT ISBLANK([Weighted Attendance %]) && [Weighted Attendance %] >= ThresholdPct))
```

## 4. Ranking Measures (Page 2 & Page 4)
```dax
Overall Student Rank =
VAR CurrentStudent = SELECTEDVALUE(CleanedStudentData[Student_ID])
VAR EnrolledCount = COUNTROWS(CleanedStudentData)
VAR EvaluatedCount = [Eligible Exam Records]
RETURN
IF(
    ISBLANK(CurrentStudent) || EnrolledCount <> EvaluatedCount || EvaluatedCount = 0,
    BLANK(),
    RANKX(
        FILTER(ALLSELECTED(CleanedStudentData[Student_ID]), CALCULATE(COUNTROWS(CleanedStudentData)) = CALCULATE([Eligible Exam Records]) && CALCULATE([Eligible Exam Records]) > 0),
        [Average Marks], , DESC, SKIP
    )
)

Overall Student Dense Rank =
VAR CurrentStudent = SELECTEDVALUE(CleanedStudentData[Student_ID])
VAR EnrolledCount = COUNTROWS(CleanedStudentData)
VAR EvaluatedCount = [Eligible Exam Records]
RETURN
IF(
    ISBLANK(CurrentStudent) || EnrolledCount <> EvaluatedCount || EvaluatedCount = 0,
    BLANK(),
    RANKX(
        FILTER(ALLSELECTED(CleanedStudentData[Student_ID]), CALCULATE(COUNTROWS(CleanedStudentData)) = CALCULATE([Eligible Exam Records]) && CALCULATE([Eligible Exam Records]) > 0),
        [Average Marks], , DESC, DENSE
    )
)
```
