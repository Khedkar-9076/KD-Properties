const cors = require("cors");

app.use(cors({
    origin: [
        "https://kd-properties-production.up.railway.app",
        "http://localhost:5173"
    ],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const propertyRoutes = require("./routes/propertyRoutes");
const enquiryRoutes = require("./routes/enquiryRoutes");
const customerRoutes = require("./routes/customerRoutes");
const db = require("./config/db");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/customers", customerRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/enquiries", enquiryRoutes);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/customers", customerRoutes);

// Home Route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "KD Properties Backend is Running!"
  });
});

// Database Test Route
app.get("/api/db-test", (req, res) => {
  db.query("SELECT DATABASE() AS databaseName", (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: "Database Query Failed",
        error: err.message
      });
    }

    res.json({
      success: true,
      message: "KD Properties Database Working!",
      database: results[0].databaseName
    });
  });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`KD Properties Backend running on port ${PORT}`);
});
