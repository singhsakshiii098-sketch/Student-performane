# Methodology, Assumptions & Limitations

**Project:** Student Performance and Attendance Dashboard (HCL Project 12)

## Key Assumptions
1. **Synthetic Data Disclosure:** All records are algorithmically generated fictional data (`SYNTHETIC_DEMONSTRATION_DATA`).
2. **Configurable Rules:** Grading thresholds (`80–100: A+`, `70–79: A`, `60–69: B`, `50–59: C`, `40–49: D`, `<40: F`), passing score (`40`), and attendance threshold (`75%`) are centralized in `python/config.py` and Oracle `GRADING_CONFIG`.
3. **Absent vs. Incomplete vs. Zero:** Absent rows stay `NULL` (`AB/Absent`), missing non-absent rows stay `NULL` (`INC/Incomplete`), and legitimate `0` scores remain `0` (`F/Fail`).
4. **Full-Load Ranking Rule:** Overall topper ranks evaluate students who completed all enrolled subjects so skipping tough exams cannot inflate rankings.

## Limitations
- Binary `.pbix` compilation requires Microsoft Power BI Desktop on Windows.
- Statistical correlation (`r = 0.3729`) shows association between attendance and marks, not proof of causation.
