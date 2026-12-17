const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const {
  registerCustomer, loginCustomer, loginAdmin,
  getCustomerProfile, getAllCustomers, deleteCustomer
} = require("../controllers/customerController");
const verifyAdmin = (req, res, next) => req.user?.role === "admin" ? next() : res.status(403).json({ success: false, message: "Admin access required" });

router.post("/register", registerCustomer);
router.post("/login", loginCustomer);
router.post("/admin/login", loginAdmin);
router.get("/profile", verifyToken, getCustomerProfile);
router.get("/", verifyToken, verifyAdmin, getAllCustomers);
router.delete("/:id", verifyToken, verifyAdmin, deleteCustomer);
module.exports = router;
