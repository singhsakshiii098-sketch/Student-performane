-- ============================================================================
-- File: 04_analysis_queries.sql
-- Project: Student Performance and Attendance Dashboard (HCL Project 12)
-- Database: Oracle Database 19c / 21c / 23ai
-- ============================================================================

-- 1. Executive KPI Summary
SELECT
    (SELECT COUNT(*) FROM STUDENT) AS total_students,
    (SELECT COUNT(*) FROM SUBJECT) AS total_subjects,
    SUM(CASE WHEN result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END) AS eligible_exam_records,
    SUM(CASE WHEN result_status = 'Pass' THEN 1 ELSE 0 END) AS passed_records,
    SUM(CASE WHEN result_status = 'Fail' THEN 1 ELSE 0 END) AS failed_records,
    SUM(CASE WHEN result_status = 'Absent' THEN 1 ELSE 0 END) AS absent_records,
    ROUND(AVG(CASE WHEN result_status IN ('Pass', 'Fail') THEN total_marks END), 2) AS overall_avg_marks,
    ROUND((SUM(CASE WHEN result_status = 'Pass' THEN 1 ELSE 0 END) / NULLIF(SUM(CASE WHEN result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END), 0)) * 100, 2) AS overall_pass_rate_pct
FROM STUDENT_MARKS;

-- 2. Department Performance
SELECT * FROM VW_DEPARTMENT_SUMMARY ORDER BY avg_marks DESC;

-- 3. Subject Performance Ordered by Lowest Pass Rate
SELECT * FROM VW_SUBJECT_SUMMARY ORDER BY pass_rate_pct ASC, avg_marks ASC;

-- 4. Grade Distribution
SELECT grade, result_status, COUNT(*) AS record_count,
       ROUND(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER (), 2) AS share_pct
FROM STUDENT_MARKS
GROUP BY grade, result_status
ORDER BY CASE grade WHEN 'A+' THEN 1 WHEN 'A' THEN 2 WHEN 'B' THEN 3 WHEN 'C' THEN 4 WHEN 'D' THEN 5 WHEN 'F' THEN 6 WHEN 'AB' THEN 7 ELSE 8 END;

-- 5. Tied Overall Topper(s) via Subquery
SELECT overall_rank, overall_dense_rank, student_id, student_name, department_id, average_marks
FROM VW_STUDENT_OVERALL_RANKING
WHERE overall_rank = (SELECT MIN(overall_rank) FROM VW_STUDENT_OVERALL_RANKING WHERE overall_rank IS NOT NULL);

-- 6. Top 10 Leaderboard
SELECT * FROM VW_TOP_10_STUDENTS;

-- 7. Low Attendance Students (<75%) via GROUP BY & HAVING
SELECT s.student_id, s.student_name, s.department_id,
       SUM(a.attended_classes) AS attended_classes, SUM(a.total_classes) AS total_classes,
       ROUND((SUM(a.attended_classes) / NULLIF(SUM(a.total_classes), 0)) * 100, 2) AS weighted_attendance_pct
FROM STUDENT s
JOIN STUDENT_ATTENDANCE a ON s.student_id = a.student_id
WHERE a.attendance_valid = 'Y'
GROUP BY s.student_id, s.student_name, s.department_id
HAVING (SUM(a.attended_classes) / NULLIF(SUM(a.total_classes), 0)) * 100 < 75
ORDER BY weighted_attendance_pct ASC, s.student_id ASC;

-- 8. Pearson Correlation (Oracle CORR)
SELECT ROUND(CORR(attendance_percentage, total_marks), 4) AS pearson_r_attendance_marks, COUNT(*) AS valid_pairs
FROM VW_STUDENT_PERFORMANCE_DASHBOARD
WHERE result_status IN ('Pass', 'Fail') AND attendance_valid = 'Y';
