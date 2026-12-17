const express = require("express");
const router = express.Router();
const verifyToken = require("../middleware/authMiddleware");
const {
  submitEnquiry, getAllEnquiries, updateEnquiryStatus, deleteEnquiry, getCustomerEnquiries
} = require("../controllers/enquiryController");
const verifyAdmin = (req, res, next) => req.user?.role === "admin" ? next() : res.status(403).json({ success: false, message: "Admin access required" });

router.post("/", (req, res, next) => {
  // Guest enquiries are allowed; authenticated customers are associated with their account.
  const auth = req.headers.authorization;
  if (!auth) return next();
  verifyToken(req, res, next);
}, submitEnquiry);
router.get("/mine", verifyToken, getCustomerEnquiries);
router.get("/", verifyToken, verifyAdmin, getAllEnquiries);
router.patch("/:id/status", verifyToken, verifyAdmin, updateEnquiryStatus);
router.delete("/:id", verifyToken, verifyAdmin, deleteEnquiry);
module.exports = router;
