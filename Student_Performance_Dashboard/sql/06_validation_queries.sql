-- ============================================================================
-- File: 06_validation_queries.sql
-- Project: Student Performance and Attendance Dashboard (HCL Project 12)
-- Database: Oracle Database 19c / 21c / 23ai
-- ============================================================================

-- TC-01: Absent Marks Verification
SELECT COUNT(*) AS total_absent_records,
       SUM(CASE WHEN total_marks IS NOT NULL OR result_status <> 'Absent' OR grade <> 'AB' THEN 1 ELSE 0 END) AS rule_violations
FROM STUDENT_MARKS WHERE is_absent = 'Y';

-- TC-02: Low Attendance Boundary Verification (STU015=75%, STU016=74%)
SELECT student_id, student_name, weighted_attendance_pct
FROM VW_STUDENT_OVERALL_RANKING
WHERE student_id IN ('STU015', 'STU016', 'STU119', 'STU120')
ORDER BY student_id;

-- TC-03: Tied Rankings Verification (RANK vs DENSE_RANK)
SELECT student_id, student_name, department_id, average_marks, overall_rank, overall_dense_rank
FROM VW_STUDENT_OVERALL_RANKING
WHERE student_id IN ('STU001', 'STU031', 'STU002', 'STU061', 'STU003')
ORDER BY overall_rank, student_id;

-- TC-04: 20-Record Manual Grade Verification Sample
SELECT student_id, subject_id, internal_marks, external_marks, total_marks, is_absent, grade, result_status
FROM STUDENT_MARKS ORDER BY student_id, subject_id FETCH FIRST 20 ROWS ONLY;

-- TC-05: Pass Rate Formula Verification
SELECT SUM(CASE WHEN result_status = 'Pass' THEN 1 ELSE 0 END) AS passed_count,
       SUM(CASE WHEN result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END) AS eligible_count,
       ROUND((SUM(CASE WHEN result_status = 'Pass' THEN 1 ELSE 0 END) / NULLIF(SUM(CASE WHEN result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END), 0)) * 100, 2) AS verified_pass_rate_pct
FROM STUDENT_MARKS;

-- TC-06: Topper & Top 10 Verification
SELECT * FROM VW_TOP_10_STUDENTS;

-- TC-07: Cross-System Consistency Summary
SELECT (SELECT COUNT(*) FROM STUDENT) AS unique_students,
       (SELECT COUNT(*) FROM STUDENT_MARKS) AS total_mark_rows,
       (SELECT ROUND(AVG(total_marks), 2) FROM STUDENT_MARKS WHERE result_status IN ('Pass', 'Fail')) AS avg_marks,
       (SELECT ROUND(AVG(attendance_percentage), 2) FROM STUDENT_ATTENDANCE WHERE attendance_valid = 'Y') AS avg_attendance_pct,
       (SELECT COUNT(*) FROM VW_LOW_ATTENDANCE_STUDENTS) AS low_attendance_students
FROM DUAL;

-- TC-08: Zero Duplicate Key Verification
SELECT student_id, subject_id, exam_date, COUNT(*) AS dup_count
FROM STUDENT_MARKS GROUP BY student_id, subject_id, exam_date HAVING COUNT(*) > 1;
