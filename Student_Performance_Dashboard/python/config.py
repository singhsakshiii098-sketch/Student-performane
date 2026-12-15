"""
Centralized configuration for Student Performance and Attendance Dashboard.
HCL Training - Data Analyst Domain (Project Number: 12)

All business rules (grading scale, passing criteria, marks limits, and
attendance threshold) are defined in one place so they can be updated cleanly
if institutional or HCL policies change.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Dict, List, Tuple

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_DATA_DIR = BASE_DIR / "data" / "raw"
PROCESSED_DATA_DIR = BASE_DIR / "data" / "processed"
REPORTS_DIR = BASE_DIR / "reports"
CHARTS_DIR = REPORTS_DIR / "charts"

RAW_MARKS_FILE = RAW_DATA_DIR / "student_marks.csv"
RAW_ATTENDANCE_FILE = RAW_DATA_DIR / "student_attendance.csv"
CLEANED_DATA_FILE = PROCESSED_DATA_DIR / "cleaned_student_data.csv"

DATASET_ORIGIN_LABEL = "SYNTHETIC_DEMONSTRATION_DATA"

MAX_INTERNAL_MARKS: float = 30.0
MAX_EXTERNAL_MARKS: float = 70.0
MAX_TOTAL_MARKS: float = 100.0
MIN_MARKS: float = 0.0
PASSING_MARKS: float = 40.0

DEFAULT_ATTENDANCE_THRESHOLD: float = 75.0

GRADING_SCALE: List[Tuple[float, float, str]] = [
    (80.0, 100.0, "A+"),
    (70.0, 79.99, "A"),
    (60.0, 69.99, "B"),
    (50.0, 59.99, "C"),
    (40.0, 49.99, "D"),
    (0.0, 39.99, "F"),
]

ABSENT_GRADE_CODE = "AB"
INCOMPLETE_GRADE_CODE = "INC"
RESULT_PASS = "Pass"
RESULT_FAIL = "Fail"
RESULT_ABSENT = "Absent"
RESULT_INCOMPLETE = "Incomplete"

VALID_DEPARTMENTS: Dict[str, str] = {
    "CSE": "Computer Science & Engineering",
    "IT": "Information Technology",
    "ECE": "Electronics & Communication Engineering",
    "ME": "Mechanical Engineering",
}

VALID_SUBJECTS: Dict[str, Dict[str, object]] = {
    "CS201": {"name": "Data Structures & Algorithms", "dept": "CSE", "semester": 3, "credits": 4},
    "CS202": {"name": "Database Management Systems", "dept": "CSE", "semester": 3, "credits": 4},
    "CS203": {"name": "Python for Data Analytics", "dept": "CSE", "semester": 4, "credits": 4},
    "CS204": {"name": "Operating Systems", "dept": "CSE", "semester": 4, "credits": 4},
    "IT201": {"name": "Web Engineering & APIs", "dept": "IT", "semester": 3, "credits": 4},
    "IT202": {"name": "Software Engineering", "dept": "IT", "semester": 3, "credits": 4},
    "IT203": {"name": "Data Warehousing & BI", "dept": "IT", "semester": 4, "credits": 4},
    "IT204": {"name": "Computer Networks", "dept": "IT", "semester": 4, "credits": 4},
    "EC201": {"name": "Digital Electronics", "dept": "ECE", "semester": 3, "credits": 4},
    "EC202": {"name": "Signals & Systems", "dept": "ECE", "semester": 3, "credits": 4},
    "EC203": {"name": "Microprocessors & Interfacing", "dept": "ECE", "semester": 4, "credits": 4},
    "EC204": {"name": "Communication Systems", "dept": "ECE", "semester": 4, "credits": 4},
    "ME201": {"name": "Engineering Thermodynamics", "dept": "ME", "semester": 3, "credits": 4},
    "ME202": {"name": "Fluid Mechanics", "dept": "ME", "semester": 3, "credits": 4},
    "ME203": {"name": "Manufacturing Processes", "dept": "ME", "semester": 4, "credits": 4},
    "ME204": {"name": "Strength of Materials", "dept": "ME", "semester": 4, "credits": 4},
}


@dataclass(frozen=True)
class AnalyticsConfig:
    passing_marks: float = PASSING_MARKS
    attendance_threshold: float = DEFAULT_ATTENDANCE_THRESHOLD
    max_internal_marks: float = MAX_INTERNAL_MARKS
    max_external_marks: float = MAX_EXTERNAL_MARKS
    max_total_marks: float = MAX_TOTAL_MARKS
