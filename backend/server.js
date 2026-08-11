const express = require("express");
const cors = require("cors");
const facultyRoutes = require("./routes/faculty");
const db = require("./db");
const authRoutes = require("./routes/auth");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({
        message: "VIT Result Management System API is running"
    });
});

app.get("/api/test-db", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.json({
            success: true,
            message: "MySQL connected successfully",
            database: "vit_result_system"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            success: false,
            message: "Database connection failed",
            error: error.message
        });
    }
});

// AUTH ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/faculty", facultyRoutes);
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});