const db = require("../config/db");

exports.submitEnquiry = (req, res) => {
  const { customer_name, phone, email, property_id, enquiry_type, message } = req.body;
  if (!customer_name || !phone || !enquiry_type) {
    return res.status(400).json({ success: false, message: "Name, phone and enquiry type are required" });
  }
  const sql = `INSERT INTO enquiries (customer_name, phone, email, property_id, enquiry_type, message, customer_id)
               VALUES (?, ?, ?, ?, ?, ?, ?)`;
  db.query(sql, [customer_name, phone, email || null, property_id || null, enquiry_type, message || null, req.user?.id || null], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Enquiry submission failed", error: err.message });
    res.status(201).json({ success: true, message: "Enquiry submitted successfully", enquiryId: result.insertId });
  });
};

exports.getAllEnquiries = (req, res) => {
  const sql = `SELECT e.*, p.title AS property_title
               FROM enquiries e LEFT JOIN properties p ON p.id = e.property_id
               ORDER BY e.created_at DESC`;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: "Could not load enquiries", error: err.message });
    res.json({ success: true, enquiries: rows });
  });
};

exports.updateEnquiryStatus = (req, res) => {
  const allowed = ["Pending", "Contacted", "Completed"];
  const { status } = req.body;
  if (!allowed.includes(status)) return res.status(400).json({ success: false, message: "Invalid enquiry status" });
  db.query("UPDATE enquiries SET status = ? WHERE id = ?", [status, req.params.id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Could not update enquiry", error: err.message });
    if (!result.affectedRows) return res.status(404).json({ success: false, message: "Enquiry not found" });
    res.json({ success: true, message: "Enquiry status updated" });
  });
};

exports.deleteEnquiry = (req, res) => {
  db.query("DELETE FROM enquiries WHERE id = ?", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Could not delete enquiry", error: err.message });
    if (!result.affectedRows) return res.status(404).json({ success: false, message: "Enquiry not found" });
    res.json({ success: true, message: "Enquiry deleted" });
  });
};

exports.getCustomerEnquiries = (req, res) => {
  db.query(`SELECT e.*, p.title AS property_title, p.category, p.property_type
            FROM enquiries e LEFT JOIN properties p ON p.id = e.property_id
            WHERE e.customer_id = ? ORDER BY e.created_at DESC`, [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: "Could not load customer enquiries", error: err.message });
    res.json({ success: true, enquiries: rows });
  });
};
