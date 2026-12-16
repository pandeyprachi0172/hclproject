-- STUDENTPULSE - Oracle PL/SQL Procedure to Assign Grades & Pass/Fail Status

CREATE OR REPLACE PROCEDURE assign_student_grades AS
BEGIN
    UPDATE students
    SET
        total_marks = NVL(mathematics, 0) + NVL(programming, 0) + NVL(database_systems, 0) + NVL(data_structures, 0) + NVL(communication, 0),
        avg_marks = ROUND(
            (NVL(mathematics, 0) + NVL(programming, 0) + NVL(database_systems, 0) + NVL(data_structures, 0) + NVL(communication, 0)) /
            NULLIF(
                (CASE WHEN mathematics IS NOT NULL THEN 1 ELSE 0 END +
                 CASE WHEN programming IS NOT NULL THEN 1 ELSE 0 END +
                 CASE WHEN database_systems IS NOT NULL THEN 1 ELSE 0 END +
                 CASE WHEN data_structures IS NOT NULL THEN 1 ELSE 0 END +
                 CASE WHEN communication IS NOT NULL THEN 1 ELSE 0 END),
                0
            ),
            2
        );

    UPDATE students
    SET
        grade = CASE
            WHEN avg_marks >= 90 THEN 'A+'
            WHEN avg_marks >= 80 THEN 'A'
            WHEN avg_marks >= 70 THEN 'B'
            WHEN avg_marks >= 60 THEN 'C'
            WHEN avg_marks >= 40 THEN 'D'
            ELSE 'F'
        END,
        pass_status = CASE
            WHEN avg_marks >= 40
                 AND NVL(mathematics, 100) >= 35
                 AND NVL(programming, 100) >= 35
                 AND NVL(database_systems, 100) >= 35
                 AND NVL(data_structures, 100) >= 35
                 AND NVL(communication, 100) >= 35
            THEN 'Pass'
            ELSE 'Fail'
        END;

    COMMIT;
END assign_student_grades;
/
