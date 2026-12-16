"""
STUDENTPULSE - Student Performance & Attendance Analytics
Python (pandas) Data Cleaning & Analysis Pipeline
"""

from pathlib import Path
import pandas as pd
import numpy as np

SUBJECT_COLS = [
    "mathematics",
    "programming",
    "database_systems",
    "data_structures",
    "communication",
]


def assign_grade(avg: float) -> str:
    if avg >= 90:
        return "A+"
    if avg >= 80:
        return "A"
    if avg >= 70:
        return "B"
    if avg >= 60:
        return "C"
    if avg >= 40:
        return "D"
    return "F"


def clean_and_analyze(input_csv: Path, output_csv: Path) -> pd.DataFrame:
    df = pd.read_csv(input_csv)
    print(f"Loaded {len(df)} raw records from {input_csv}")

    # 1. Check missing values before cleaning
    print("\nMissing values per column (raw):")
    print(df.isna().sum())

    # 2. Remove duplicate student records
    before_dedup = len(df)
    df = df.drop_duplicates(subset=["student_id"], keep="first").copy()
    print(f"\nRemoved {before_dedup - len(df)} duplicate student records.")

    # 3. Handle absent marks ('AB') explicitly as NaN (not treated as 0)
    absent_counts = {}
    for col in SUBJECT_COLS:
        absent_mask = df[col].astype(str).str.strip().str.upper().isin(["AB", "ABSENT"])
        absent_counts[col] = int(absent_mask.sum())
        df[col] = pd.to_numeric(df[col], errors="coerce")
        df[col] = df[col].clip(lower=0, upper=100)

    print("\nAbsent ('AB') marks documented as NaN (excluded from subject mean):")
    for col, cnt in absent_counts.items():
        if cnt > 0:
            print(f"  - {col}: {cnt}")

    # 4. Attendance cleaning
    df["attendance_pct"] = pd.to_numeric(df["attendance_pct"], errors="coerce")
    df["attendance_pct"] = df["attendance_pct"].fillna(df["attendance_pct"].median()).clip(0, 100)

    # 5. Calculate total, average marks, grade, and pass/fail status
    df["total_marks"] = df[SUBJECT_COLS].sum(axis=1, skipna=True).round(0).astype(int)
    df["avg_marks"] = df[SUBJECT_COLS].mean(axis=1, skipna=True).round(1)
    df["grade"] = df["avg_marks"].apply(assign_grade)

    has_subject_fail = (df[SUBJECT_COLS] < 35).any(axis=1)
    df["status"] = np.where((df["avg_marks"] >= 40) & (~has_subject_fail), "Pass", "Fail")

    # 6. Export cleaned dataset
    output_csv.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(output_csv, index=False)
    print(f"\nExported cleaned dataset to {output_csv}")

    # 7. Summary KPIs
    print("\n--- Summary KPIs ---")
    print(f"Total Students     : {len(df)}")
    print(f"Average Marks      : {df['avg_marks'].mean():.1f}%")
    print(f"Overall Attendance : {df['attendance_pct'].mean():.1f}%")
    print(f"Pass Percentage    : {(df['status'] == 'Pass').mean() * 100:.1f}%")
    print(f"Below 75% Att.     : {(df['attendance_pct'] < 75).sum()}")

    return df


if __name__ == "__main__":
    base_dir = Path(__file__).resolve().parent.parent
    clean_and_analyze(base_dir / "data" / "students.csv", base_dir / "data" / "students_cleaned.csv")
