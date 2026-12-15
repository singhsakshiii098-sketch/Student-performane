-- ============================================================================
-- File: 02_constraints.sql
-- Project: Student Performance and Attendance Dashboard (HCL Project 12)
-- Database: Oracle Database 19c / 21c / 23ai
-- ============================================================================

ALTER TABLE DEPARTMENT ADD CONSTRAINT pk_department PRIMARY KEY (department_id);
ALTER TABLE SUBJECT ADD CONSTRAINT pk_subject PRIMARY KEY (subject_id);
ALTER TABLE STUDENT ADD CONSTRAINT pk_student PRIMARY KEY (student_id);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT pk_student_marks PRIMARY KEY (mark_id);
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT pk_student_attendance PRIMARY KEY (attendance_id);
ALTER TABLE GRADING_CONFIG ADD CONSTRAINT pk_grading_config PRIMARY KEY (grade_code);

ALTER TABLE SUBJECT ADD CONSTRAINT fk_subject_department FOREIGN KEY (department_id) REFERENCES DEPARTMENT (department_id);
ALTER TABLE STUDENT ADD CONSTRAINT fk_student_department FOREIGN KEY (department_id) REFERENCES DEPARTMENT (department_id);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT fk_marks_student FOREIGN KEY (student_id) REFERENCES STUDENT (student_id);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT fk_marks_subject FOREIGN KEY (subject_id) REFERENCES SUBJECT (subject_id);
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT fk_attendance_student FOREIGN KEY (student_id) REFERENCES STUDENT (student_id);
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT fk_attendance_subject FOREIGN KEY (subject_id) REFERENCES SUBJECT (subject_id);

ALTER TABLE DEPARTMENT ADD CONSTRAINT uq_department_name UNIQUE (department_name);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT uq_marks_student_subject_exam UNIQUE (student_id, subject_id, exam_date);
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT uq_attendance_student_subject UNIQUE (student_id, subject_id);

ALTER TABLE SUBJECT ADD CONSTRAINT chk_subject_semester CHECK (semester BETWEEN 1 AND 8);
ALTER TABLE SUBJECT ADD CONSTRAINT chk_subject_credits CHECK (credits BETWEEN 1 AND 6);
ALTER TABLE STUDENT ADD CONSTRAINT chk_student_semester CHECK (semester BETWEEN 1 AND 8);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT chk_marks_internal CHECK (internal_marks IS NULL OR internal_marks BETWEEN 0 AND 30);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT chk_marks_external CHECK (external_marks IS NULL OR external_marks BETWEEN 0 AND 70);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT chk_marks_total CHECK (total_marks IS NULL OR total_marks BETWEEN 0 AND 100);
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT chk_marks_is_absent CHECK (is_absent IN ('Y', 'N'));
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT chk_marks_result_status CHECK (result_status IS NULL OR result_status IN ('Pass', 'Fail', 'Absent', 'Incomplete'));
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT chk_marks_grade CHECK (grade IS NULL OR grade IN ('A+', 'A', 'B', 'C', 'D', 'F', 'AB', 'INC'));
ALTER TABLE STUDENT_MARKS ADD CONSTRAINT chk_absent_has_null_marks CHECK (is_absent = 'N' OR (internal_marks IS NULL AND external_marks IS NULL AND total_marks IS NULL));
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT chk_att_total_classes CHECK (total_classes >= 0);
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT chk_att_attended_classes CHECK (attended_classes >= 0);
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT chk_att_percentage_range CHECK (attendance_percentage IS NULL OR attendance_percentage BETWEEN 0 AND 100);
ALTER TABLE STUDENT_ATTENDANCE ADD CONSTRAINT chk_att_valid_flag CHECK (attendance_valid IN ('Y', 'N'));
ALTER TABLE GRADING_CONFIG ADD CONSTRAINT chk_grade_bounds CHECK (min_marks >= 0 AND max_marks <= 100 AND min_marks <= max_marks);
ALTER TABLE GRADING_CONFIG ADD CONSTRAINT chk_grade_passing CHECK (is_passing IN ('Y', 'N'));

CREATE INDEX idx_student_dept_sem ON STUDENT (department_id, semester);
CREATE INDEX idx_marks_subject_result ON STUDENT_MARKS (subject_id, result_status);
CREATE INDEX idx_att_student_valid ON STUDENT_ATTENDANCE (student_id, attendance_valid);
