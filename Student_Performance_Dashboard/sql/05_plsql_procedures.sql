-- ============================================================================
-- File: 05_plsql_procedures.sql
-- Project: Student Performance and Attendance Dashboard (HCL Project 12)
-- Database: Oracle Database 19c / 21c / 23ai (PL/SQL)
-- ============================================================================

CREATE OR REPLACE PROCEDURE SP_CALCULATE_GRADE (
    p_total_marks     IN  NUMBER,
    p_is_absent       IN  CHAR DEFAULT 'N',
    p_passing_marks   IN  NUMBER DEFAULT 40,
    p_grade           OUT VARCHAR2,
    p_result_status   OUT VARCHAR2
) AS
    v_grade_code  GRADING_CONFIG.grade_code%TYPE;
BEGIN
    IF UPPER(NVL(p_is_absent, 'N')) = 'Y' THEN
        p_grade := 'AB';
        p_result_status := 'Absent';
        RETURN;
    END IF;
    IF p_total_marks IS NULL THEN
        p_grade := 'INC';
        p_result_status := 'Incomplete';
        RETURN;
    END IF;
    IF p_total_marks < 0 OR p_total_marks > 100 THEN
        RAISE_APPLICATION_ERROR(-20001, 'Total marks out of valid range [0, 100]: ' || p_total_marks);
    END IF;
    IF p_total_marks >= p_passing_marks THEN
        p_result_status := 'Pass';
    ELSE
        p_result_status := 'Fail';
        p_grade := 'F';
        RETURN;
    END IF;

    SELECT grade_code INTO v_grade_code
    FROM GRADING_CONFIG
    WHERE ROUND(p_total_marks, 2) BETWEEN min_marks AND max_marks
    FETCH FIRST 1 ROW ONLY;

    p_grade := v_grade_code;
EXCEPTION
    WHEN NO_DATA_FOUND THEN
        p_grade := 'F';
        p_result_status := 'Fail';
END SP_CALCULATE_GRADE;
/

CREATE OR REPLACE PROCEDURE SP_UPDATE_STUDENT_RESULTS (
    p_passing_marks   IN  NUMBER DEFAULT 40,
    p_rows_updated    OUT NUMBER
) AS
    v_total           NUMBER(5,2);
    v_grade           VARCHAR2(5);
    v_result_status   VARCHAR2(15);
    v_counter         NUMBER := 0;

    CURSOR c_marks IS
        SELECT mark_id, internal_marks, external_marks, is_absent
        FROM STUDENT_MARKS
        FOR UPDATE OF total_marks, grade, result_status, updated_at;
BEGIN
    FOR rec IN c_marks LOOP
        IF rec.is_absent = 'Y' OR rec.internal_marks IS NULL OR rec.external_marks IS NULL THEN
            v_total := NULL;
        ELSE
            v_total := ROUND(rec.internal_marks + rec.external_marks, 2);
        END IF;

        SP_CALCULATE_GRADE(v_total, rec.is_absent, p_passing_marks, v_grade, v_result_status);

        UPDATE STUDENT_MARKS
        SET total_marks = v_total, grade = v_grade, result_status = v_result_status, updated_at = SYSDATE
        WHERE CURRENT OF c_marks;
        v_counter := v_counter + 1;
    END LOOP;
    COMMIT;
    p_rows_updated := v_counter;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        RAISE;
END SP_UPDATE_STUDENT_RESULTS;
/

CREATE OR REPLACE PROCEDURE SP_CHECK_ATTENDANCE_THRESHOLD (
    p_threshold       IN  NUMBER DEFAULT 75,
    p_low_att_count   OUT NUMBER,
    p_result_cursor   OUT SYS_REFCURSOR
) AS
BEGIN
    IF p_threshold < 0 OR p_threshold > 100 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Attendance threshold must be between 0 and 100.');
    END IF;

    SELECT COUNT(*) INTO p_low_att_count
    FROM VW_STUDENT_OVERALL_RANKING
    WHERE weighted_attendance_pct < p_threshold;

    OPEN p_result_cursor FOR
        SELECT student_id, student_name, department_id, semester, attended_classes, total_classes,
               weighted_attendance_pct AS attendance_percentage,
               ROUND(p_threshold - weighted_attendance_pct, 2) AS shortfall_pct
        FROM VW_STUDENT_OVERALL_RANKING
        WHERE weighted_attendance_pct < p_threshold
        ORDER BY weighted_attendance_pct ASC, student_id ASC;
END SP_CHECK_ATTENDANCE_THRESHOLD;
/
