const mysql = require("mysql2/promise");

const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "vit_result_system",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

module.exports = db;