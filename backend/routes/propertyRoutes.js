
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

const upload = require("../middleware/UploadMiddleware");
const verifyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      success: false,
      message: "Admin access required"
    });
  }
  next();
};

router.get("/", getAllProperties);
router.get("/:id", getPropertyById);

// Add Property with Photo
router.post(
  "/",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  addProperty
);

// Update Property with Photo
router.put(
  "/:id",
  verifyToken,
  verifyAdmin,
  upload.single("image"),
  updateProperty
);

router.delete("/:id", verifyToken, verifyAdmin, deleteProperty);

module.exports = router;
