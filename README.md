# STUDENTPULSE — Student Performance & Attendance Analytics

STUDENTPULSE is a college-level academic analytics dashboard built for faculty and department coordinators. It brings together subject-wise marks, attendance records, and risk indicators in one place so instructors can spot struggling students early and review cohort trends without wrestling with raw spreadsheets.

> **Sample Data Notice:** All 120 student records in `data/students.csv` are **fictional sample data** generated for demonstration and testing.

---

## Objectives

- Track cohort-level academic performance, attendance, and pass rates at a glance.
- Identify subjects with lower average scores and highlight students who fall below the 75% attendance threshold.
- Provide a clean, client-side CSV import workflow that validates columns, documents absent (`AB`) marks without silently turning them into zeros, removes duplicate IDs, and exports a cleaned dataset.

## Methodology

1. **Data Ingestion & Cleaning:** Raw CSV data is validated against required columns. Duplicate `student_id` rows are dropped, `AB` (absent) entries are preserved as `null`/`NaN` (excluded from subject means rather than penalized as `0`), and numeric scores are bounded to `0–100`.
2. **Metric & Grade Computation:** Student averages are computed across attempted subjects. Grades (`A+` through `F`) and `Pass`/`Fail` statuses are assigned consistently across the web app, Python pipeline, and Oracle PL/SQL procedure.
3. **Visual & Statistical Analysis:** Interactive Chart.js views compare departments, subject averages, grade distributions, attendance buckets, and the Pearson correlation between attendance and marks.

## Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript, Chart.js 4
- **Data Processing:** Python 3, `pandas`, `numpy`
- **Database / SQL:** Oracle SQL & PL/SQL

## Key Features

- **Overview:** 5 live KPI cards (Total Students, Average Marks, Overall Attendance, Pass Percentage, Students at Academic Risk) plus subject and department comparison charts.
- **Performance Analysis:** Subject-wise averages, grade distribution, Pass vs. Fail split, and Top 10 students leaderboard.
- **Attendance Analysis:** Overall attendance, count and table of students below 75%, attendance distribution buckets, and an Attendance vs. Marks scatter plot with Pearson `r`.
- **Student Records:** Searchable, filterable table by Student ID, Name, Department, Status, and Grade.
- **Smart Insights:** Dynamically generated observations on the lowest-performing subject, attendance risk, top performer, and attendance–marks correlation.
- **Data Import:** Drag-and-drop CSV upload, validation & cleaning log, sample dataset restore, and cleaned CSV download.

## Data Dictionary

| Column | Type | Description |
| :--- | :--- | :--- |
| `student_id` | String | Unique student identifier (e.g., `STU2026001`) |
| `student_name` | String | Fictional student full name |
| `department` | String | Academic department |
| `mathematics` | Number / `AB` | Mathematics score (`0–100`, or `AB` if absent) |
| `programming` | Number / `AB` | Programming score (`0–100`, or `AB` if absent) |
| `database_systems` | Number / `AB` | Database Systems score (`0–100`, or `AB` if absent) |
| `data_structures` | Number / `AB` | Data Structures score (`0–100`, or `AB` if absent) |
| `communication` | Number / `AB` | Communication score (`0–100`, or `AB` if absent) |
| `attendance_pct` | Number | Overall attendance percentage (`0–100`) |
| `total_marks` | Number | Sum of numeric subject marks |

## KPI Formulas

- **Average Marks:** Mean of `avg_marks` across the filtered cohort, where each student's `avg_marks` is the mean of their attempted (non-`AB`) subjects.
- **Overall Attendance:** Mean of `attendance_pct` across the filtered cohort.
- **Pass Percentage:** Share of students with `avg_marks >= 40` and no attempted subject below `35`.
- **Students at Academic Risk:** Count of students with `avg_marks < 45` **or** `attendance_pct < 75`.

## How to Run

1. **Web Dashboard:**
   - Open `index.html` in any modern browser, or serve the folder with a local HTTP server (e.g., `http://localhost:8080/`).
2. **Python Pipeline:**
   ```bash
   pip install pandas numpy
   python python/analysis.py
   ```
3. **Oracle SQL:**
   - Run `sql/schema.sql`, `sql/grade_procedure.sql`, and `sql/analysis.sql` in Oracle SQL*Plus or SQL Developer.

## Limitations

- **No Live Backend:** The web dashboard runs entirely in the browser using client-side JavaScript. The Python and Oracle SQL scripts are standalone analytical companions and are not connected to the frontend via an API.
- **CSV Format:** Uploaded CSV files must include the expected column headers (`student_id`, `student_name`, `department`, the 5 subject columns, and `attendance_pct`).
- **Sample Data:** The included 120-student dataset is fictional and meant for testing and demonstration.
