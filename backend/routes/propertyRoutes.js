
const express = require("express");
const router = express.Router();

const {
  getAllProperties,
  addProperty,
  getPropertyById,
  updateProperty,
  deleteProperty
} = require("../controllers/propertyController");

const verifyToken = require("../middleware/authMiddleware");

// Admin Only Middleware
const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }

  next();
};

// Get All Properties
router.get("/", getAllProperties);

// Get Property By ID
router.get("/:id", getPropertyById);

// Add Property
router.post("/", verifyToken, verifyAdmin, addProperty);

// Update Property
router.put("/:id", verifyToken, verifyAdmin, updateProperty);

// Delete Property
router.delete("/:id", verifyToken, verifyAdmin, deleteProperty);

module.exports = router;
