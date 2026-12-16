-- STUDENTPULSE - Oracle SQL Analytical Queries

-- 1. Department-wise summary (GROUP BY)
SELECT
    department,
    COUNT(*) AS total_students,
    ROUND(AVG(avg_marks), 2) AS dept_avg_marks,
    ROUND(AVG(attendance_pct), 2) AS dept_avg_attendance,
    SUM(CASE WHEN pass_status = 'Pass' THEN 1 ELSE 0 END) AS passed_students
FROM students
GROUP BY department
ORDER BY dept_avg_marks DESC;

-- 2. Subject-wise average marks (NULL/Absent excluded by AVG)
SELECT
    ROUND(AVG(mathematics), 2)      AS avg_mathematics,
    ROUND(AVG(programming), 2)      AS avg_programming,
    ROUND(AVG(database_systems), 2) AS avg_database_systems,
    ROUND(AVG(data_structures), 2)  AS avg_data_structures,
    ROUND(AVG(communication), 2)    AS avg_communication
FROM students;

-- 3. Top 10 students by average marks
SELECT
    student_id,
    student_name,
    department,
    avg_marks,
    attendance_pct,
    grade
FROM students
ORDER BY avg_marks DESC NULLS LAST
FETCH FIRST 10 ROWS ONLY;

-- 4. Students below 75% attendance
SELECT
    student_id,
    student_name,
    department,
    attendance_pct,
    avg_marks,
    pass_status
FROM students
WHERE attendance_pct < 75
ORDER BY attendance_pct ASC;
