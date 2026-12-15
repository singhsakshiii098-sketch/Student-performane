# Database Entity-Relationship (ER) & Star Schema Diagram

**Project:** Student Performance and Attendance Dashboard (HCL Project 12)  
**Synchronized With:** `sql/01_create_tables.sql` & `sql/02_constraints.sql`

```mermaid
erDiagram
    DEPARTMENT ||--o{ STUDENT : "enrolls (1:N)"
    DEPARTMENT ||--o{ SUBJECT : "offers (1:N)"
    STUDENT ||--o{ STUDENT_MARKS : "earns (1:N)"
    SUBJECT ||--o{ STUDENT_MARKS : "evaluated_in (1:N)"
    STUDENT ||--o{ STUDENT_ATTENDANCE : "records (1:N)"
    SUBJECT ||--o{ STUDENT_ATTENDANCE : "tracked_for (1:N)"

    DEPARTMENT {
        VARCHAR2_10 department_id PK
        VARCHAR2_100 department_name UK
        VARCHAR2_100 hod_name
        DATE created_at
    }

    SUBJECT {
        VARCHAR2_10 subject_id PK
        VARCHAR2_120 subject_name
        VARCHAR2_10 department_id FK
        NUMBER_2 semester
        NUMBER_2 credits
        NUMBER_5_2 max_internal
        NUMBER_5_2 max_external
    }

    STUDENT {
        VARCHAR2_15 student_id PK
        VARCHAR2_100 student_name
        VARCHAR2_10 department_id FK
        NUMBER_2 semester
        VARCHAR2_40 data_origin
        DATE created_at
    }

    STUDENT_MARKS {
        NUMBER mark_id PK
        VARCHAR2_15 student_id FK
        VARCHAR2_10 subject_id FK
        DATE exam_date
        NUMBER_5_2 internal_marks
        NUMBER_5_2 external_marks
        NUMBER_5_2 total_marks
        CHAR_1 is_absent
        VARCHAR2_15 result_status
        VARCHAR2_5 grade
    }

    STUDENT_ATTENDANCE {
        NUMBER attendance_id PK
        VARCHAR2_15 student_id FK
        VARCHAR2_10 subject_id FK
        NUMBER_5 total_classes
        NUMBER_5 attended_classes
        NUMBER_5_2 attendance_percentage
        CHAR_1 attendance_valid
    }

    GRADING_CONFIG {
        VARCHAR2_5 grade_code PK
        NUMBER_5_2 min_marks
        NUMBER_5_2 max_marks
        CHAR_1 is_passing
        NUMBER_2 display_order
    }
```
