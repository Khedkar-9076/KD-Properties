
const db = require("../config/db");
const bcrypt = require("bcryptjs");

// Customer Registration
exports.registerCustomer = async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Validation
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
      return res.status(400).json({ success: false, message: "Enter a valid 10-digit phone number" });
    }

    // Check existing email
    db.query(
      "SELECT id FROM users WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) {
          return res.status(500).json({
            success: false,
            message: "Database error"
          });
        }

        if (results.length > 0) {
          return res.status(409).json({
            success: false,
            message: "Email already registered"
          });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Save customer
        db.query(
          `INSERT INTO users (name, email, phone, password, role)
           VALUES (?, ?, ?, ?, 'customer')`,
          [name, email, phone, hashedPassword],
          (err, result) => {
            if (err) {
              return res.status(500).json({
                success: false,
                message: "Registration failed"
              });
            }

            res.status(201).json({
              success: true,
              message: "Customer registered successfully",
              customerId: result.insertId
            });
          }
        );
      }
    );

  } catch {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

const jwt = require("jsonwebtoken");

// Customer Login
exports.loginCustomer = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  db.query(
    "SELECT * FROM users WHERE email = ? AND role = 'customer'",
    [email],
    async (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      const customer = results[0];

      const isMatch = await bcrypt.compare(
        password,
        customer.password
      );

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password"
        });
      }

      const token = jwt.sign(
        {
          id: customer.id,
          role: customer.role
        },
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
          role: customer.role
        }
      });
    }
  );
};
// Admin Login
exports.loginAdmin = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required"
    });
  }

  db.query(
    "SELECT * FROM users WHERE email = ? AND role = 'admin'",
    [email],
    async (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Database error"
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          success: false,
          message: "Invalid admin credentials"
        });
      }

      const admin = results[0];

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
          role: admin.role
        }
      });
    }
  );
};

// Get signed-in customer profile
exports.getCustomerProfile = (req, res) => {
  db.query("SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? AND role = 'customer'", [req.user.id], (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: "Could not load profile" });
    if (!rows.length) return res.status(404).json({ success: false, message: "Customer not found" });
    res.json({ success: true, customer: rows[0] });
  });
};

// Admin: list registered customers and enquiry counts
exports.getAllCustomers = (req, res) => {
  const sql = `SELECT u.id, u.name, u.email, u.phone, u.created_at,
               COUNT(e.id) AS enquiries
               FROM users u LEFT JOIN enquiries e ON e.customer_id = u.id
               WHERE u.role = 'customer' GROUP BY u.id ORDER BY u.created_at DESC`;
  db.query(sql, (err, rows) => {
    if (err) return res.status(500).json({ success: false, message: "Could not load customers", error: err.message });
    res.json({ success: true, customers: rows });
  });
};

// Admin: delete a customer account
exports.deleteCustomer = (req, res) => {
  db.query("DELETE FROM users WHERE id = ? AND role = 'customer'", [req.params.id], (err, result) => {
    if (err) return res.status(500).json({ success: false, message: "Could not delete customer", error: err.message });
    if (!result.affectedRows) return res.status(404).json({ success: false, message: "Customer not found" });
    res.json({ success: true, message: "Customer deleted successfully" });
  });
};
