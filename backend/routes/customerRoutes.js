
const express = require("express");
const router = express.Router();

const verifyToken = require("../middleware/authMiddleware");

const {
  registerCustomer,
  loginCustomer,
  loginAdmin,
  getCustomerProfile,
  updateCustomerProfile,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  getAllCustomers,
  getCustomerById,
  updateCustomerByAdmin,
  updateCustomerStatus,
  getCustomerEnquiries,
  deleteCustomer
} = require("../controllers/customerController");

// Admin authorization middleware
const verifyAdmin = (req, res, next) => {
  if (req.user?.role === "admin") {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: "Admin access required"
  });
};

// Authentication
router.post("/register", registerCustomer);
router.post("/login", loginCustomer);
router.post("/admin/login", loginAdmin);

// Customer's own profile
router.get("/profile", verifyToken, getCustomerProfile);
router.put("/profile", verifyToken, updateCustomerProfile);

// Admin's own account
router.get("/admin/profile", verifyToken, verifyAdmin, getAdminProfile);
router.put("/admin/profile", verifyToken, verifyAdmin, updateAdminProfile);
router.put("/admin/change-password", verifyToken, verifyAdmin, changeAdminPassword);

// Admin: customer management
router.get("/", verifyToken, verifyAdmin, getAllCustomers);
router.get("/:id/enquiries", verifyToken, verifyAdmin, getCustomerEnquiries);
router.get("/:id", verifyToken, verifyAdmin, getCustomerById);
router.put("/:id", verifyToken, verifyAdmin, updateCustomerByAdmin);
router.patch("/:id/status", verifyToken, verifyAdmin, updateCustomerStatus);
router.delete("/:id", verifyToken, verifyAdmin, deleteCustomer);

module.exports = router;
