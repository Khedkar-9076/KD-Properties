
const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Reusable database query helper
const query = (sql, params = []) =>
  new Promise((resolve, reject) => {
    db.query(sql, params, (err, results) => {
      if (err) return reject(err);
      resolve(results);
    });
  });

// ---------------- CUSTOMER REGISTRATION ----------------
exports.registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters"
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number"
      });
    }

    const existing = await query(
      "SELECT id FROM users WHERE email = ?",
      [email.trim()]
    );

    if (existing.length) {
      return res.status(409).json({
        success: false,
        message: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await query(
      `INSERT INTO users (name, email, phone, password, role)
       VALUES (?, ?, ?, ?, 'customer')`,
      [name.trim(), email.trim().toLowerCase(), phone.trim(), hashedPassword]
    );

    res.status(201).json({
      success: true,
      message: "Customer registered successfully",
      customerId: result.insertId
    });
  } catch (err) {
    console.error("Customer registration error:", err);
    res.status(500).json({
      success: false,
      message: "Registration failed"
    });
  }
};

// ---------------- CUSTOMER LOGIN ----------------
exports.loginCustomer = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const rows = await query(
      "SELECT * FROM users WHERE email = ? AND role = 'customer'",
      [email.trim().toLowerCase()]
    );

    if (!rows.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const customer = rows[0];

    if (customer.account_status === "inactive") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive. Please contact admin."
      });
    }

    const isMatch = await bcrypt.compare(password, customer.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = jwt.sign(
      { id: customer.id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Login successful",
      token,
      customer: {
        id: customer.id,
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        role: customer.role,
        account_status: customer.account_status,
        profile_image: customer.profile_image
      }
    });
  } catch (err) {
    console.error("Customer login error:", err);
    res.status(500).json({
      success: false,
      message: "Login failed"
    });
  }
};

// ---------------- ADMIN LOGIN ----------------
exports.loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const rows = await query(
      "SELECT * FROM users WHERE email = ? AND role = 'admin'",
      [email.trim().toLowerCase()]
    );

    if (!rows.length) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials"
      });
    }

    const admin = rows[0];

    if (admin.account_status === "inactive") {
      return res.status(403).json({
        success: false,
        message: "Admin account is inactive"
      });
    }

    const isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid admin credentials"
      });
    }

    const token = jwt.sign(
      { id: admin.id, role: admin.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({
      success: true,
      message: "Admin login successful",
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        created_at: admin.created_at,
        account_status: admin.account_status,
        profile_image: admin.profile_image
      }
    });
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({
      success: false,
      message: "Admin login failed"
    });
  }
};

// ---------------- CUSTOMER: GET OWN PROFILE ----------------
exports.getCustomerProfile = async (req, res) => {
  try {
    const rows = await query(
      `SELECT id, name, email, phone, role, created_at,
              account_status, profile_image
       FROM users
       WHERE id = ? AND role = 'customer'`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    res.json({ success: true, customer: rows[0] });
  } catch (err) {
    console.error("Get customer profile error:", err);
    res.status(500).json({
      success: false,
      message: "Could not load profile"
    });
  }
};

// ---------------- CUSTOMER: UPDATE OWN PROFILE ----------------
exports.updateCustomerProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name and phone are required"
      });
    }

    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters"
      });
    }

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number"
      });
    }

    const result = await query(
      `UPDATE users SET name = ?, phone = ?
       WHERE id = ? AND role = 'customer'`,
      [cleanName, cleanPhone, req.user.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const rows = await query(
      `SELECT id, name, email, phone, role, created_at,
              account_status, profile_image
       FROM users WHERE id = ? AND role = 'customer'`,
      [req.user.id]
    );

    res.json({
      success: true,
      message: "Profile updated successfully",
      customer: rows[0]
    });
  } catch (err) {
    console.error("Update customer profile error:", err);
    res.status(500).json({
      success: false,
      message: "Could not update profile"
    });
  }
};

// ---------------- ADMIN: GET OWN PROFILE ----------------
exports.getAdminProfile = async (req, res) => {
  try {
    const rows = await query(
      `SELECT id, name, email, phone, role, created_at,
              account_status, profile_image
       FROM users
       WHERE id = ? AND role = 'admin'`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    res.json({ success: true, admin: rows[0] });
  } catch (err) {
    console.error("Get admin profile error:", err);
    res.status(500).json({
      success: false,
      message: "Could not load admin profile"
    });
  }
};

// ---------------- ADMIN: UPDATE OWN PROFILE ----------------
exports.updateAdminProfile = async (req, res) => {
  try {
    const { name, email, phone, profile_image } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: "Name and email are required"
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone ? phone.trim() : null;

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters"
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address"
      });
    }

    if (cleanPhone && !/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit mobile number"
      });
    }

    const result = await query(
      `UPDATE users
       SET name = ?, email = ?, phone = ?, profile_image = ?
       WHERE id = ? AND role = 'admin'`,
      [
        cleanName,
        cleanEmail,
        cleanPhone,
        profile_image || null,
        req.user.id
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    const rows = await query(
      `SELECT id, name, email, phone, role, created_at,
              account_status, profile_image
       FROM users WHERE id = ? AND role = 'admin'`,
      [req.user.id]
    );

    res.json({
      success: true,
      message: "Admin profile updated successfully",
      admin: rows[0]
    });
  } catch (err) {
    console.error("Update admin profile error:", err);

    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered"
      });
    }

    res.status(500).json({
      success: false,
      message: "Could not update admin profile"
    });
  }
};

// ---------------- ADMIN: CHANGE OWN PASSWORD ----------------
exports.changeAdminPassword = async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All password fields are required"
      });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 6 characters"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "New password and confirm password do not match"
      });
    }

    const rows = await query(
      "SELECT password FROM users WHERE id = ? AND role = 'admin'",
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Admin not found"
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      rows[0].password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await query(
      "UPDATE users SET password = ? WHERE id = ? AND role = 'admin'",
      [hashedPassword, req.user.id]
    );

    res.json({
      success: true,
      message: "Password changed successfully. Please log in again."
    });
  } catch (err) {
    console.error("Change admin password error:", err);
    res.status(500).json({
      success: false,
      message: "Could not change password"
    });
  }
};

// ---------------- ADMIN: GET ALL CUSTOMERS ----------------
exports.getAllCustomers = async (req, res) => {
  try {
    const rows = await query(
      `SELECT u.id, u.name, u.email, u.phone, u.created_at,
              u.account_status, u.profile_image,
              COUNT(e.id) AS enquiries
       FROM users u
       LEFT JOIN enquiries e ON e.customer_id = u.id
       WHERE u.role = 'customer'
       GROUP BY u.id, u.name, u.email, u.phone, u.created_at,
                u.account_status, u.profile_image
       ORDER BY u.created_at DESC`
    );

    res.json({ success: true, customers: rows });
  } catch (err) {
    console.error("Get all customers error:", err);
    res.status(500).json({
      success: false,
      message: "Could not load customers"
    });
  }
};

// ---------------- ADMIN: GET ONE CUSTOMER ----------------
exports.getCustomerById = async (req, res) => {
  try {
    const rows = await query(
      `SELECT id, name, email, phone, role, created_at,
              account_status, profile_image
       FROM users
       WHERE id = ? AND role = 'customer'`,
      [req.params.id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    res.json({ success: true, customer: rows[0] });
  } catch (err) {
    console.error("Get customer error:", err);
    res.status(500).json({
      success: false,
      message: "Could not load customer"
    });
  }
};

// ---------------- ADMIN: EDIT CUSTOMER ----------------
exports.updateCustomerByAdmin = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    const customerId = req.params.id;

    if (!name || !email || !phone) {
      return res.status(400).json({
        success: false,
        message: "Name, email and phone are required"
      });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters"
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid email address"
      });
    }

    if (!/^[0-9]{10}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid 10-digit phone number"
      });
    }

    const result = await query(
      `UPDATE users
       SET name = ?, email = ?, phone = ?
       WHERE id = ? AND role = 'customer'`,
      [cleanName, cleanEmail, cleanPhone, customerId]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const rows = await query(
      `SELECT id, name, email, phone, role, created_at,
              account_status, profile_image
       FROM users WHERE id = ? AND role = 'customer'`,
      [customerId]
    );

    res.json({
      success: true,
      message: "Customer updated successfully",
      customer: rows[0]
    });
  } catch (err) {
    console.error("Admin update customer error:", err);

    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered"
      });
    }

    res.status(500).json({
      success: false,
      message: "Could not update customer"
    });
  }
};

// ---------------- ADMIN: ACTIVATE / DEACTIVATE CUSTOMER ----------------
exports.updateCustomerStatus = async (req, res) => {
  try {
    const { account_status } = req.body;

    if (!["active", "inactive"].includes(account_status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive"
      });
    }

    const result = await query(
      `UPDATE users SET account_status = ?
       WHERE id = ? AND role = 'customer'`,
      [account_status, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    res.json({
      success: true,
      message: `Customer ${account_status === "active" ? "activated" : "deactivated"} successfully`
    });
  } catch (err) {
    console.error("Update customer status error:", err);
    res.status(500).json({
      success: false,
      message: "Could not update customer status"
    });
  }
};

// ---------------- ADMIN: VIEW CUSTOMER ENQUIRIES ----------------
exports.getCustomerEnquiries = async (req, res) => {
  try {
    const customers = await query(
      `SELECT id, email FROM users
       WHERE id = ? AND role = 'customer'`,
      [req.params.id]
    );

    if (!customers.length) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    const customer = customers[0];

    const rows = await query(
      `SELECT e.*, p.title AS property_title
       FROM enquiries e
       LEFT JOIN properties p ON p.id = e.property_id
       WHERE e.customer_id = ?
          OR (e.customer_id IS NULL AND e.email = ?)
       ORDER BY e.created_at DESC`,
      [customer.id, customer.email]
    );

    res.json({
      success: true,
      enquiries: rows
    });
  } catch (err) {
    console.error("Get customer enquiries error:", err);
    res.status(500).json({
      success: false,
      message: "Could not load customer enquiries"
    });
  }
};

// ---------------- ADMIN: PERMANENTLY DELETE CUSTOMER ----------------
// Keep enquiry records; detach them from the deleted account.
exports.deleteCustomer = async (req, res) => {
  try {
    const customerId = req.params.id;

    const customers = await query(
      "SELECT id FROM users WHERE id = ? AND role = 'customer'",
      [customerId]
    );

    if (!customers.length) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    await query(
      "UPDATE enquiries SET customer_id = NULL WHERE customer_id = ?",
      [customerId]
    );

    await query(
      "DELETE FROM users WHERE id = ? AND role = 'customer'",
      [customerId]
    );

    res.json({
      success: true,
      message: "Customer deleted. Enquiry records have been preserved."
    });
  } catch (err) {
    console.error("Delete customer error:", err);
    res.status(500).json({
      success: false,
      message: "Could not delete customer"
    });
  }
};
