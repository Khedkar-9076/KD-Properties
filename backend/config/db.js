const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
  host: process.env.MYSQLHOST || process.env.DB_HOST,
  port: process.env.MYSQLPORT || 3306,
  user: process.env.MYSQLUSER || process.env.DB_USER,
  password: process.env.MYSQLPASSWORD || process.env.DB_PASSWORD,
  database: process.env.MYSQLDATABASE || process.env.DB_NAME
});

db.connect((err) => {
  if (err) {
    console.error("MySQL Connection Failed:", err.message);
    return;
  }

  console.log("KD Properties MySQL Connected Successfully!");
});

module.exports = db;