"""
Synthetic Dataset Generator for Student Performance and Attendance Dashboard.
HCL Training - Data Analyst Domain (Project Number: 12)

All generated student names, IDs, marks, and attendance records are 100%
SYNTHETIC DEMONSTRATION DATA created solely for academic analytics training.
"""

from __future__ import annotations

import csv
import random
from typing import Dict, List, Tuple

from config import (
    RAW_ATTENDANCE_FILE,
    RAW_DATA_DIR,
    RAW_MARKS_FILE,
    VALID_SUBJECTS,
)

RANDOM_SEED = 20260412

FIRST_NAMES = [
    "Aarav", "Ananya", "Vihaan", "Diya", "Aditya", "Ishita", "Rohan", "Kavya",
    "Arjun", "Meera", "Kabir", "Sanya", "Reyansh", "Neha", "Siddharth", "Pooja",
    "Karan", "Ritika", "Pranav", "Shreya", "Nikhil", "Tanvi", "Harsh", "Aditi",
    "Varun", "Nandini", "Dev", "Riya", "Yash", "Priya", "Manav", "Simran",
    "Tushar", "Akanksha", "Gaurav", "Sakshi", "Kunal", "Swati", "Abhishek", "Bhavna",
]

LAST_NAMES = [
    "Sharma", "Verma", "Patel", "Nair", "Iyer", "Reddy", "Kulkarni", "Joshi",
    "Gupta", "Malhotra", "Bhatia", "Deshmukh", "Chatterjee", "Banerjee", "Menon", "Rao",
    "Kapoor", "Mehta", "Agarwal", "Saxena", "Choudhary", "Trivedi", "Mishra", "Pandey",
    "Bansal", "Goel", "Sinha", "Tiwari", "Rastogi", "Srivastava",
]

DEPT_LIST = ["CSE", "IT", "ECE", "ME"]

DEPT_SUBJECTS: Dict[str, List[str]] = {
    "CSE": ["CS201", "CS202", "CS203", "CS204"],
    "IT": ["IT201", "IT202", "IT203", "IT204"],
    "ECE": ["EC201", "EC202", "EC203", "EC204"],
    "ME": ["ME201", "ME202", "ME203", "ME204"],
}

EXAM_DATES: Dict[str, str] = {
    "CS201": "2025-11-10", "CS202": "2025-11-12", "CS203": "2025-11-15", "CS204": "2025-11-18",
    "IT201": "2025-11-10", "IT202": "2025-11-12", "IT203": "2025-11-15", "IT204": "2025-11-18",
    "EC201": "2025-11-11", "EC202": "2025-11-13", "EC203": "2025-11-16", "EC204": "2025-11-19",
    "ME201": "2025-11-11", "ME202": "2025-11-13", "ME203": "2025-11-16", "ME204": "2025-11-19",
}


def compute_raw_grade(total: float) -> Tuple[str, str]:
    if total >= 80:
        return "Pass", "A+"
    if total >= 70:
        return "Pass", "A"
    if total >= 60:
        return "Pass", "B"
    if total >= 50:
        return "Pass", "C"
    if total >= 40:
        return "Pass", "D"
    return "Fail", "F"


def generate_synthetic_datasets() -> Tuple[int, int]:
    rng = random.Random(RANDOM_SEED)
    RAW_DATA_DIR.mkdir(parents=True, exist_ok=True)

    students: List[Dict[str, object]] = []
    used_names = set()
    idx = 1
    for dept in DEPT_LIST:
        for i in range(30):
            while True:
                full_name = f"{rng.choice(FIRST_NAMES)} {rng.choice(LAST_NAMES)}"
                if full_name not in used_names:
                    used_names.add(full_name)
                    break
            semester = 3 if i < 15 else 4
            dept_offset = {"CSE": 4.0, "IT": 2.0, "ECE": 0.0, "ME": -2.0}[dept]
            base_att = rng.gauss(80.5 + dept_offset * 0.5, 11.5)
            base_att = max(46.0, min(98.5, base_att))
            base_ability = 28.0 + 0.56 * base_att + rng.gauss(dept_offset, 10.5)
            base_ability = max(24.0, min(95.0, base_ability))

            students.append({
                "student_id": f"STU{idx:03d}",
                "student_name": full_name,
                "department": dept,
                "semester": semester,
                "base_att": base_att,
                "base_ability": base_ability,
            })
            idx += 1

    fixed_scores: Dict[str, List[Tuple[int, int]]] = {
        "STU001": [(28, 66), (29, 64), (27, 65), (28, 65)],
        "STU031": [(29, 65), (28, 65), (28, 64), (27, 66)],
        "STU002": [(27, 62), (26, 63), (27, 62), (26, 63)],
        "STU061": [(28, 61), (27, 62), (26, 63), (27, 62)],
        "STU003": [(26, 61), (26, 61), (26, 61), (26, 61)],
        "STU091": [(27, 59), (26, 60), (26, 59), (26, 60)],
        "STU004": [(26, 58), (26, 59), (25, 59), (26, 59)],
        "STU032": [(26, 58), (25, 59), (26, 58), (25, 59)],
        "STU062": [(25, 58), (26, 57), (25, 58), (25, 58)],
        "STU005": [(25, 57), (25, 57), (25, 57), (25, 57)],
        "STU092": [(24, 57), (25, 56), (25, 56), (24, 57)],
        "STU015": [(12, 28), (11, 28), (15, 35), (20, 40)],
        "STU110": [(0, 0), (14, 29), (12, 24), (16, 32)],
    }

    absent_pairs = {
        ("STU012", "CS202"), ("STU024", "CS204"), ("STU039", "IT203"),
        ("STU051", "IT201"), ("STU067", "EC202"), ("STU078", "EC204"),
        ("STU085", "EC201"), ("STU096", "ME202"), ("STU104", "ME201"),
        ("STU118", "ME204"),
    }

    fixed_attendance: Dict[str, Tuple[int, int]] = {
        "STU001": (60, 58), "STU031": (60, 57), "STU002": (60, 55),
        "STU061": (60, 54), "STU003": (60, 53), "STU015": (60, 45),
        "STU016": (50, 37), "STU119": (60, 31), "STU120": (60, 33),
    }

    marks_rows: List[Dict[str, object]] = []
    attendance_rows: List[Dict[str, object]] = []

    for stu in students:
        sid = str(stu["student_id"])
        sname = str(stu["student_name"])
        dept = str(stu["department"])
        sem = int(stu["semester"])
        subjects = DEPT_SUBJECTS[dept]

        for s_idx, sub_id in enumerate(subjects):
            sub_name = str(VALID_SUBJECTS[sub_id]["name"])
            exam_date = EXAM_DATES[sub_id]

            if sid in fixed_attendance:
                tot_cls, att_cls = fixed_attendance[sid]
            else:
                tot_cls = rng.choice([45, 50, 55, 60])
                pct = max(42.0, min(100.0, float(stu["base_att"]) + rng.gauss(0, 6.0)))
                att_cls = int(round((pct / 100.0) * tot_cls))
                att_cls = max(0, min(tot_cls, att_cls))

            att_pct = round((att_cls / tot_cls) * 100.0, 2)
            attendance_rows.append({
                "Student_ID": sid,
                "Subject_ID": sub_id,
                "Subject_Name": sub_name,
                "Total_Classes": tot_cls,
                "Attended_Classes": att_cls,
                "Attendance_Percentage": att_pct,
            })

            if (sid, sub_id) in absent_pairs:
                marks_rows.append({
                    "Student_ID": sid, "Student_Name": sname, "Department": dept,
                    "Semester": sem, "Subject_ID": sub_id, "Subject_Name": sub_name,
                    "Internal_Marks": "", "External_Marks": "", "Total_Marks": "",
                    "Exam_Date": exam_date, "Result": "Absent", "Grade": "AB",
                })
                continue

            if sid in fixed_scores:
                internal, external = fixed_scores[sid][s_idx]
            else:
                sub_diff = {"EC202": -7.5, "ME201": -6.5, "CS201": -2.0, "CS203": 4.0, "IT203": 3.5}.get(sub_id, 0.0)
                target_total = float(stu["base_ability"]) + sub_diff + rng.gauss(0, 8.5)
                target_total = max(14.0, min(91.0, target_total))
                if target_total > 84:
                    target_total = rng.uniform(74, 83)
                internal = int(round(max(0.0, min(30.0, (target_total / 100.0) * 30.0 + rng.gauss(0, 2.0)))))
                external = int(round(max(0.0, min(70.0, target_total - internal))))

            total = internal + external
            result, grade = compute_raw_grade(total)
            marks_rows.append({
                "Student_ID": sid, "Student_Name": sname, "Department": dept,
                "Semester": sem, "Subject_ID": sub_id, "Subject_Name": sub_name,
                "Internal_Marks": internal, "External_Marks": external, "Total_Marks": total,
                "Exam_Date": exam_date, "Result": result, "Grade": grade,
            })

    # Controlled data-quality anomalies for cleaning validation
    for target_sid, target_sub, col in [
        ("STU018", "CS201", "Internal_Marks"),
        ("STU044", "IT202", "External_Marks"),
        ("STU071", "EC203", "Internal_Marks"),
        ("STU098", "ME203", "External_Marks"),
        ("STU109", "ME204", "Internal_Marks"),
    ]:
        for r in marks_rows:
            if r["Student_ID"] == target_sid and r["Subject_ID"] == target_sub:
                r[col] = ""
                r["Total_Marks"] = ""
                r["Result"] = ""
                r["Grade"] = ""
                break

    for r in marks_rows:
        if r["Student_ID"] == "STU022" and r["Subject_ID"] == "CS203":
            r["Internal_Marks"] = 35
            r["Total_Marks"] = 35 + int(r["External_Marks"])
        elif r["Student_ID"] == "STU055" and r["Subject_ID"] == "IT204":
            r["External_Marks"] = 78
            r["Total_Marks"] = int(r["Internal_Marks"]) + 78
        elif r["Student_ID"] == "STU083" and r["Subject_ID"] == "EC203":
            r["External_Marks"] = -5
            r["Total_Marks"] = int(r["Internal_Marks"]) - 5

    for d_idx in [0, 42, 125, 210, 315, 420]:
        marks_rows.append(dict(marks_rows[d_idx]))

    marks_rows.extend([
        {
            "Student_ID": "STU010", "Student_Name": students[9]["student_name"], "Department": "CSE",
            "Semester": 3, "Subject_ID": "SUB999", "Subject_Name": "Unknown Elective",
            "Internal_Marks": 20, "External_Marks": 45, "Total_Marks": 65,
            "Exam_Date": "2025-11-20", "Result": "Pass", "Grade": "B",
        },
        {
            "Student_ID": "STU040", "Student_Name": students[39]["student_name"], "Department": "IT",
            "Semester": 3, "Subject_ID": "XX101", "Subject_Name": "Legacy Module",
            "Internal_Marks": 18, "External_Marks": 40, "Total_Marks": 58,
            "Exam_Date": "2025-11-20", "Result": "Pass", "Grade": "C",
        },
        {
            "Student_ID": "INVALID_ID", "Student_Name": "Test Orphan One", "Department": "CSE",
            "Semester": 3, "Subject_ID": "CS201", "Subject_Name": VALID_SUBJECTS["CS201"]["name"],
            "Internal_Marks": 22, "External_Marks": 50, "Total_Marks": 72,
            "Exam_Date": "2025-11-10", "Result": "Pass", "Grade": "A",
        },
    ])

    attendance_rows.append({
        "Student_ID": "STU999", "Subject_ID": "CS201", "Subject_Name": VALID_SUBJECTS["CS201"]["name"],
        "Total_Classes": 50, "Attended_Classes": 40, "Attendance_Percentage": 80.0,
    })

    for d_idx in [5, 88, 190, 340]:
        attendance_rows.append(dict(attendance_rows[d_idx]))

    for r in attendance_rows:
        if r["Student_ID"] == "STU027" and r["Subject_ID"] == "CS202":
            r["Total_Classes"] = 0
            r["Attended_Classes"] = 0
            r["Attendance_Percentage"] = 0.0
        elif r["Student_ID"] == "STU074" and r["Subject_ID"] == "EC204":
            r["Total_Classes"] = 0
            r["Attended_Classes"] = 0
            r["Attendance_Percentage"] = ""
        elif r["Student_ID"] == "STU049" and r["Subject_ID"] == "IT201":
            r["Total_Classes"] = 50
            r["Attended_Classes"] = 55
            r["Attendance_Percentage"] = 110.0
        elif r["Student_ID"] == "STU103" and r["Subject_ID"] == "ME202":
            r["Total_Classes"] = 45
            r["Attended_Classes"] = 48
            r["Attendance_Percentage"] = 106.67
        elif (r["Student_ID"], r["Subject_ID"]) in {
            ("STU008", "CS201"), ("STU036", "IT202"), ("STU066", "EC201"), ("STU095", "ME203"),
        }:
            r["Attendance_Percentage"] = round(float(r["Attendance_Percentage"]) - 9.5, 2)

    marks_fields = [
        "Student_ID", "Student_Name", "Department", "Semester",
        "Subject_ID", "Subject_Name", "Internal_Marks", "External_Marks",
        "Total_Marks", "Exam_Date", "Result", "Grade",
    ]
    with RAW_MARKS_FILE.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=marks_fields)
        writer.writeheader()
        writer.writerows(marks_rows)

    attendance_fields = [
        "Student_ID", "Subject_ID", "Subject_Name",
        "Total_Classes", "Attended_Classes", "Attendance_Percentage",
    ]
    with RAW_ATTENDANCE_FILE.open("w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=attendance_fields)
        writer.writeheader()
        writer.writerows(attendance_rows)

    return len(marks_rows), len(attendance_rows)


if __name__ == "__main__":
    m_count, a_count = generate_synthetic_datasets()
    print(f"Generated synthetic datasets: {m_count} marks rows, {a_count} attendance rows.")
