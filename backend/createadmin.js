const bcrypt = require("bcryptjs");
const db = require("./db");

async function createAdmin() {
    try {
        const username = "admin";
        const password = "admin123";

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.query(
            `INSERT INTO users
            (username, password_hash, role)
            VALUES (?, ?, ?)`,
            [username, hashedPassword, "ADMIN"]
        );

        console.log("=================================");
        console.log("ADMIN CREATED SUCCESSFULLY");
        console.log("Username: admin");
        console.log("Password: admin123");
        console.log("Role: ADMIN");
        console.log("=================================");

        process.exit(0);

    } catch (error) {
        console.error("Error:", error.message);
        process.exit(1);
    }
}

createAdmin();