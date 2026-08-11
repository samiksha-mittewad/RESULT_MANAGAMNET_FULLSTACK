const express = require("express");

const db = require("../db");

const {
    authenticateToken,
    authorizeRoles
} = require("../middleware/auth");

const router = express.Router();

/*
========================================
GET FACULTY PROFILE
========================================

GET /api/faculty/profile
*/

router.get(
    "/profile",
    authenticateToken,
    authorizeRoles("FACULTY"),
    async (req, res) => {
        try {
            const [faculty] = await db.query(
                `SELECT
                    f.id,
                    f.name,
                    f.employee_id,
                    f.department,
                    u.username
                 FROM faculty f
                 JOIN users u ON f.user_id = u.id
                 WHERE f.user_id = ?`,
                [req.user.id]
            );

            if (faculty.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Faculty profile not found"
                });
            }

            res.json({
                success: true,
                faculty: faculty[0]
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch faculty profile"
            });
        }
    }
);


/*
========================================
GET FACULTY SUBJECTS
========================================

GET /api/faculty/subjects
*/

router.get(
    "/subjects",
    authenticateToken,
    authorizeRoles("FACULTY"),
    async (req, res) => {
        try {

            const [subjects] = await db.query(
                `SELECT
                    s.id,
                    s.code,
                    s.name
                 FROM subjects s
                 JOIN faculty_subjects fs
                    ON s.id = fs.subject_id
                 JOIN faculty f
                    ON fs.faculty_id = f.id
                 WHERE f.user_id = ?`,
                [req.user.id]
            );

            res.json({
                success: true,
                subjects
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch subjects",
                error: error.message
            });
        }
    }
);


/*
========================================
GET ALL STUDENTS
========================================

GET /api/faculty/students
*/

router.get(
    "/students",
    authenticateToken,
    authorizeRoles("FACULTY"),
    async (req, res) => {
        try {

            const [students] = await db.query(
                `SELECT
                    id,
                    name,
                    prn,
                    roll_no,
                    branch,
                    semester
                 FROM students
                 ORDER BY roll_no`
            );

            res.json({
                success: true,
                students
            });

        } catch (error) {
            console.error(error);

            res.status(500).json({
                success: false,
                message: "Failed to fetch students"
            });
        }
    }
);


/*
========================================
ENTER / UPDATE MARKS
========================================

POST /api/faculty/marks
*/

router.post(
    "/marks",
    authenticateToken,
    authorizeRoles("FACULTY"),
    async (req, res) => {

        try {

            const {
                student_id,
                subject_id,
                mse,
                ese
            } = req.body;

            // ==============================
            // BASIC VALIDATION
            // ==============================

            if (
                student_id === undefined ||
                subject_id === undefined ||
                mse === undefined ||
                ese === undefined
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Student, subject, MSE and ESE are required"
                });
            }

            const mseMark = Number(mse);
            const eseMark = Number(ese);

            // ==============================
            // MARK VALIDATION
            // ==============================

            if (
                Number.isNaN(mseMark) ||
                mseMark < 0 ||
                mseMark > 30
            ) {
                return res.status(400).json({
                    success: false,
                    message: "MSE must be between 0 and 30"
                });
            }

            if (
                Number.isNaN(eseMark) ||
                eseMark < 0 ||
                eseMark > 70
            ) {
                return res.status(400).json({
                    success: false,
                    message: "ESE must be between 0 and 70"
                });
            }

            // ==============================
            // CHECK FACULTY HAS SUBJECT
            // ==============================

            const [assigned] = await db.query(
                `SELECT fs.id
                 FROM faculty_subjects fs
                 JOIN faculty f
                    ON fs.faculty_id = f.id
                 WHERE f.user_id = ?
                 AND fs.subject_id = ?`,
                [req.user.id, subject_id]
            );

            if (assigned.length === 0) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to enter marks for this subject"
                });
            }

            // ==============================
            // CHECK STUDENT
            // ==============================

            const [student] = await db.query(
                "SELECT id FROM students WHERE id = ?",
                [student_id]
            );

            if (student.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Student not found"
                });
            }

            // ==============================
            // CALCULATE RESULT
            // ==============================

            const finalMarks = mseMark + eseMark;

            let grade;
            let gradePoint;
            let status;

            if (finalMarks >= 90) {
                grade = "O";
                gradePoint = 10;
                status = "PASS";
            } else if (finalMarks >= 80) {
                grade = "A+";
                gradePoint = 9;
                status = "PASS";
            } else if (finalMarks >= 70) {
                grade = "A";
                gradePoint = 8;
                status = "PASS";
            } else if (finalMarks >= 60) {
                grade = "B+";
                gradePoint = 7;
                status = "PASS";
            } else if (finalMarks >= 50) {
                grade = "B";
                gradePoint = 6;
                status = "PASS";
            } else if (finalMarks >= 40) {
                grade = "C";
                gradePoint = 5;
                status = "PASS";
            } else {
                grade = "F";
                gradePoint = 0;
                status = "FAIL";
            }

            // ==============================
            // INSERT OR UPDATE
            // ==============================

            await db.query(
                `INSERT INTO marks
                (
                    student_id,
                    subject_id,
                    mse,
                    ese,
                    final_marks,
                    grade,
                    grade_point,
                    status
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)

                ON DUPLICATE KEY UPDATE
                    mse = VALUES(mse),
                    ese = VALUES(ese),
                    final_marks = VALUES(final_marks),
                    grade = VALUES(grade),
                    grade_point = VALUES(grade_point),
                    status = VALUES(status)`,
                [
                    student_id,
                    subject_id,
                    mseMark,
                    eseMark,
                    finalMarks,
                    grade,
                    gradePoint,
                    status
                ]
            );

            res.json({
                success: true,
                message: "Marks saved successfully",

                result: {
                    student_id,
                    subject_id,
                    mse: mseMark,
                    ese: eseMark,
                    final_marks: finalMarks,
                    grade,
                    grade_point: gradePoint,
                    status
                }
            });

        } catch (error) {

            console.error("Marks error:", error);

            res.status(500).json({
                success: false,
                message: "Failed to save marks",
                error: error.message
            });
        }
    }
);

module.exports = router;