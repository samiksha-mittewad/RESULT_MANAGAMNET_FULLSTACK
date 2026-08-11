const bcrypt = require("bcryptjs");
const db = require("./db");

async function createUsers() {
    try {
        // ==========================================
        // 1. CREATE FACULTY USER
        // ==========================================

        const facultyPassword = await bcrypt.hash("faculty123", 10);

        await db.query(
            `INSERT INTO users (username, password_hash, role)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE username = username`,
            ["faculty1", facultyPassword, "FACULTY"]
        );

        // Get faculty user
        const [facultyUsers] = await db.query(
            "SELECT id FROM users WHERE username = ?",
            ["faculty1"]
        );

        const facultyUserId = facultyUsers[0].id;

        // ==========================================
        // 2. CREATE FACULTY PROFILE
        // ==========================================

        await db.query(
            `INSERT INTO faculty
             (user_id, name, employee_id, department)
             VALUES (?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE user_id = user_id`,
            [
                facultyUserId,
                "Dr. Faculty One",
                "FAC001",
                "Computer Engineering"
            ]
        );

        // Get faculty ID
        const [facultyRows] = await db.query(
            "SELECT id FROM faculty WHERE user_id = ?",
            [facultyUserId]
        );

        const facultyId = facultyRows[0].id;

        // ==========================================
        // 3. ASSIGN ALL 4 SUBJECTS TO FACULTY
        // ==========================================

        const [subjects] = await db.query(
            "SELECT id FROM subjects"
        );

        for (const subject of subjects) {
            await db.query(
                `INSERT IGNORE INTO faculty_subjects
                 (faculty_id, subject_id)
                 VALUES (?, ?)`,
                [facultyId, subject.id]
            );
        }

        // ==========================================
        // 4. CREATE STUDENT USER
        // ==========================================

        const studentPassword = await bcrypt.hash("student123", 10);

        await db.query(
            `INSERT INTO users (username, password_hash, role)
             VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE username = username`,
            ["student1", studentPassword, "STUDENT"]
        );

        // Get student user
        const [studentUsers] = await db.query(
            "SELECT id FROM users WHERE username = ?",
            ["student1"]
        );

        const studentUserId = studentUsers[0].id;

        // ==========================================
        // 5. CREATE STUDENT PROFILE
        // ==========================================

        await db.query(
            `INSERT INTO students
             (user_id, name, prn, roll_no, branch, semester)
             VALUES (?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE user_id = user_id`,
            [
                studentUserId,
                "Demo Student",
                "PRN20260001",
                "01",
                "Computer Engineering",
                5
            ]
        );

        console.log("");
        console.log("======================================");
        console.log(" USERS CREATED SUCCESSFULLY");
        console.log("======================================");

        console.log("");
        console.log("ADMIN");
        console.log("Username : admin");
        console.log("Password : admin123");
        console.log("Role     : ADMIN");

        console.log("");
        console.log("FACULTY");
        console.log("Username : faculty1");
        console.log("Password : faculty123");
        console.log("Role     : FACULTY");

        console.log("");
        console.log("STUDENT");
        console.log("Username : student1");
        console.log("Password : student123");
        console.log("Role     : STUDENT");

        console.log("");
        console.log("Faculty assigned to all subjects.");
        console.log("======================================");

        process.exit(0);

    } catch (error) {
        console.error("");
        console.error("ERROR CREATING USERS:");
        console.error(error);
        process.exit(1);
    }
}

createUsers();