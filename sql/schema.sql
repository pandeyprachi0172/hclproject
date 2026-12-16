-- STUDENTPULSE - Oracle SQL Schema & Sample Inserts

CREATE TABLE students (
    student_id        VARCHAR2(20)  PRIMARY KEY,
    student_name      VARCHAR2(100) NOT NULL,
    department        VARCHAR2(60)  NOT NULL,
    mathematics       NUMBER(5,2)   CHECK (mathematics BETWEEN 0 AND 100),
    programming       NUMBER(5,2)   CHECK (programming BETWEEN 0 AND 100),
    database_systems  NUMBER(5,2)   CHECK (database_systems BETWEEN 0 AND 100),
    data_structures   NUMBER(5,2)   CHECK (data_structures BETWEEN 0 AND 100),
    communication     NUMBER(5,2)   CHECK (communication BETWEEN 0 AND 100),
    attendance_pct    NUMBER(5,2)   NOT NULL CHECK (attendance_pct BETWEEN 0 AND 100),
    total_marks       NUMBER(6,2),
    avg_marks         NUMBER(5,2),
    grade             VARCHAR2(3),
    pass_status       VARCHAR2(10)  CHECK (pass_status IN ('Pass', 'Fail'))
);

-- Sample Insert Statements (Fictional Sample Data)
INSERT INTO students (student_id, student_name, department, mathematics, programming, database_systems, data_structures, communication, attendance_pct)
VALUES ('STU2026001', 'Aarav Sharma', 'Computer Science', 88, 92, 85, 90, 84, 94.0);

INSERT INTO students (student_id, student_name, department, mathematics, programming, database_systems, data_structures, communication, attendance_pct)
VALUES ('STU2026002', 'Diya Patel', 'Data Science', 76, 81, 79, 74, 88, 86.5);

INSERT INTO students (student_id, student_name, department, mathematics, programming, database_systems, data_structures, communication, attendance_pct)
VALUES ('STU2026003', 'Rohan Verma', 'Electronics', 42, 38, NULL, 45, 52, 68.0);

INSERT INTO students (student_id, student_name, department, mathematics, programming, database_systems, data_structures, communication, attendance_pct)
VALUES ('STU2026004', 'Ananya Iyer', 'Information Tech', 95, 94, 91, 93, 89, 97.5);

COMMIT;
