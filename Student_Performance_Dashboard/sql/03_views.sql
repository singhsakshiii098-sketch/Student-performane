-- ============================================================================
-- File: 03_views.sql
-- Project: Student Performance and Attendance Dashboard (HCL Project 12)
-- Database: Oracle Database 19c / 21c / 23ai
-- ============================================================================

CREATE OR REPLACE VIEW VW_STUDENT_PERFORMANCE_DASHBOARD AS
SELECT
    s.student_id, s.student_name, d.department_id, d.department_name, s.semester,
    sub.subject_id, sub.subject_name, m.exam_date, m.internal_marks, m.external_marks,
    m.total_marks, m.is_absent, m.result_status, m.grade,
    CASE WHEN m.result_status IN ('Pass', 'Fail') THEN
        RANK() OVER (PARTITION BY m.subject_id, CASE WHEN m.result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END ORDER BY m.total_marks DESC)
    ELSE NULL END AS subject_rank,
    CASE WHEN m.result_status IN ('Pass', 'Fail') THEN
        DENSE_RANK() OVER (PARTITION BY m.subject_id, CASE WHEN m.result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END ORDER BY m.total_marks DESC)
    ELSE NULL END AS subject_dense_rank,
    a.total_classes, a.attended_classes, a.attendance_percentage, a.attendance_valid,
    CASE
        WHEN a.attendance_valid = 'N' OR a.attendance_percentage IS NULL THEN 'Invalid'
        WHEN a.attendance_percentage < 75 THEN 'Below 75%'
        ELSE '75% & Above'
    END AS attendance_category
FROM STUDENT s
JOIN DEPARTMENT d ON s.department_id = d.department_id
JOIN STUDENT_MARKS m ON s.student_id = m.student_id
JOIN SUBJECT sub ON m.subject_id = sub.subject_id
LEFT JOIN STUDENT_ATTENDANCE a ON m.student_id = a.student_id AND m.subject_id = a.subject_id;

CREATE OR REPLACE VIEW VW_STUDENT_OVERALL_RANKING AS
WITH student_agg AS (
    SELECT
        s.student_id, s.student_name, s.department_id, d.department_name, s.semester,
        COUNT(m.subject_id) AS enrolled_subjects,
        SUM(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END) AS evaluated_subjects,
        SUM(CASE WHEN m.result_status = 'Pass' THEN 1 ELSE 0 END) AS passed_subjects,
        SUM(CASE WHEN m.result_status = 'Fail' THEN 1 ELSE 0 END) AS failed_subjects,
        SUM(CASE WHEN m.result_status = 'Absent' THEN 1 ELSE 0 END) AS absent_subjects,
        SUM(CASE WHEN m.result_status = 'Incomplete' THEN 1 ELSE 0 END) AS incomplete_subjects,
        ROUND(NVL(SUM(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN m.total_marks END), 0), 2) AS total_marks_sum,
        ROUND(AVG(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN m.total_marks END), 2) AS average_marks,
        SUM(CASE WHEN a.attendance_valid = 'Y' THEN a.total_classes ELSE 0 END) AS total_classes,
        SUM(CASE WHEN a.attendance_valid = 'Y' THEN a.attended_classes ELSE 0 END) AS attended_classes
    FROM STUDENT s
    JOIN DEPARTMENT d ON s.department_id = d.department_id
    JOIN STUDENT_MARKS m ON s.student_id = m.student_id
    LEFT JOIN STUDENT_ATTENDANCE a ON m.student_id = a.student_id AND m.subject_id = a.subject_id
    GROUP BY s.student_id, s.student_name, s.department_id, d.department_name, s.semester
)
SELECT
    sa.*,
    CASE WHEN sa.total_classes > 0 THEN ROUND((sa.attended_classes / sa.total_classes) * 100, 2) ELSE NULL END AS weighted_attendance_pct,
    CASE WHEN sa.evaluated_subjects = sa.enrolled_subjects AND sa.evaluated_subjects > 0 THEN 'Y' ELSE 'N' END AS full_rank_eligible,
    CASE WHEN sa.evaluated_subjects = sa.enrolled_subjects AND sa.evaluated_subjects > 0 THEN
        RANK() OVER (PARTITION BY CASE WHEN sa.evaluated_subjects = sa.enrolled_subjects AND sa.evaluated_subjects > 0 THEN 1 ELSE 0 END ORDER BY sa.average_marks DESC)
    ELSE NULL END AS overall_rank,
    CASE WHEN sa.evaluated_subjects = sa.enrolled_subjects AND sa.evaluated_subjects > 0 THEN
        DENSE_RANK() OVER (PARTITION BY CASE WHEN sa.evaluated_subjects = sa.enrolled_subjects AND sa.evaluated_subjects > 0 THEN 1 ELSE 0 END ORDER BY sa.average_marks DESC)
    ELSE NULL END AS overall_dense_rank
FROM student_agg sa;

CREATE OR REPLACE VIEW VW_TOP_10_STUDENTS AS
SELECT overall_rank, overall_dense_rank, student_id, student_name, department_id, semester, evaluated_subjects, total_marks_sum, average_marks, weighted_attendance_pct
FROM VW_STUDENT_OVERALL_RANKING
WHERE overall_rank IS NOT NULL
ORDER BY overall_rank ASC, student_id ASC
FETCH FIRST 10 ROWS ONLY;

CREATE OR REPLACE VIEW VW_LOW_ATTENDANCE_STUDENTS AS
SELECT student_id, student_name, department_id, department_name, semester, total_classes, attended_classes, weighted_attendance_pct AS attendance_percentage, ROUND(75 - weighted_attendance_pct, 2) AS shortfall_pct
FROM VW_STUDENT_OVERALL_RANKING
WHERE weighted_attendance_pct < 75
ORDER BY weighted_attendance_pct ASC, student_id ASC;

CREATE OR REPLACE VIEW VW_DEPARTMENT_SUMMARY AS
SELECT
    d.department_id, d.department_name, COUNT(DISTINCT s.student_id) AS total_students,
    SUM(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END) AS eligible_exams,
    SUM(CASE WHEN m.result_status = 'Pass' THEN 1 ELSE 0 END) AS passed_exams,
    SUM(CASE WHEN m.result_status = 'Fail' THEN 1 ELSE 0 END) AS failed_exams,
    ROUND(AVG(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN m.total_marks END), 2) AS avg_marks,
    ROUND((SUM(CASE WHEN m.result_status = 'Pass' THEN 1 ELSE 0 END) / NULLIF(SUM(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END), 0)) * 100, 2) AS pass_rate_pct,
    ROUND(AVG(CASE WHEN a.attendance_valid = 'Y' THEN a.attendance_percentage END), 2) AS avg_attendance_pct
FROM DEPARTMENT d
JOIN STUDENT s ON d.department_id = s.department_id
JOIN STUDENT_MARKS m ON s.student_id = m.student_id
LEFT JOIN STUDENT_ATTENDANCE a ON m.student_id = a.student_id AND m.subject_id = a.subject_id
GROUP BY d.department_id, d.department_name;

CREATE OR REPLACE VIEW VW_SUBJECT_SUMMARY AS
SELECT
    sub.subject_id, sub.subject_name, sub.department_id, sub.semester,
    SUM(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END) AS eligible_exams,
    ROUND(AVG(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN m.total_marks END), 2) AS avg_marks,
    ROUND((SUM(CASE WHEN m.result_status = 'Pass' THEN 1 ELSE 0 END) / NULLIF(SUM(CASE WHEN m.result_status IN ('Pass', 'Fail') THEN 1 ELSE 0 END), 0)) * 100, 2) AS pass_rate_pct,
    ROUND(AVG(CASE WHEN a.attendance_valid = 'Y' THEN a.attendance_percentage END), 2) AS avg_attendance_pct
FROM SUBJECT sub
JOIN STUDENT_MARKS m ON sub.subject_id = m.subject_id
LEFT JOIN STUDENT_ATTENDANCE a ON m.student_id = a.student_id AND m.subject_id = a.subject_id
GROUP BY sub.subject_id, sub.subject_name, sub.department_id, sub.semester;
