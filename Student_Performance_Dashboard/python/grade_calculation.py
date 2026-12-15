"""
Configurable Student Grade & Result Calculation Module.
HCL Training - Data Analyst Domain (Project Number: 12)
"""

from __future__ import annotations

import math
from typing import Optional, Tuple

from config import (
    ABSENT_GRADE_CODE,
    GRADING_SCALE,
    INCOMPLETE_GRADE_CODE,
    PASSING_MARKS,
    RESULT_ABSENT,
    RESULT_FAIL,
    RESULT_INCOMPLETE,
    RESULT_PASS,
)


def is_missing_number(value: Optional[float]) -> bool:
    if value is None:
        return True
    try:
        return math.isnan(float(value))
    except (TypeError, ValueError):
        return True


def calculate_grade_and_result(
    total_marks: Optional[float],
    is_absent: bool = False,
    passing_marks: float = PASSING_MARKS,
    grading_scale=GRADING_SCALE,
) -> Tuple[str, str]:
    if is_absent:
        return RESULT_ABSENT, ABSENT_GRADE_CODE
    if is_missing_number(total_marks):
        return RESULT_INCOMPLETE, INCOMPLETE_GRADE_CODE

    score = round(float(total_marks), 2)
    if score < 0.0 or score > 100.0:
        raise ValueError(f"Total marks out of valid range [0, 100]: {score}")

    result = RESULT_PASS if score >= passing_marks else RESULT_FAIL
    assigned_grade = "F"
    for low, high, label in grading_scale:
        if low <= score <= high:
            assigned_grade = label
            break

    if result == RESULT_FAIL:
        assigned_grade = "F"
    return result, assigned_grade


def apply_grades_to_dataframe(df, passing_marks: float = PASSING_MARKS):
    results, grades = [], []
    for total, absent in zip(df["Total_Marks"], df["Is_Absent"]):
        res, grd = calculate_grade_and_result(
            total_marks=None if is_missing_number(total) else float(total),
            is_absent=bool(absent),
            passing_marks=passing_marks,
        )
        results.append(res)
        grades.append(grd)
    df = df.copy()
    df["Result"] = results
    df["Grade"] = grades
    return df
