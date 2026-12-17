
const db = require("../config/db");

// Get All Properties
exports.getAllProperties = (req, res) => {
  db.query(
    "SELECT * FROM properties ORDER BY created_at DESC",
    (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Failed to fetch properties"
        });
      }

      res.json({
        success: true,
        properties: results
      });
    }
  );
};

// Add New Property with Photo
exports.addProperty = (req, res) => {
  const {
    title,
    category,
    property_type,
    price,
    location,
    description,
    image,
    area,
    bedrooms
  } = req.body;

  if (!title || !category || !property_type || !location) {
    return res.status(400).json({
      success: false,
      message: "Required fields are missing"
    });
  }

  const imagePath = req.file
    ? `/uploads/${req.file.filename}`
    : image || null;

  const sql = `
    INSERT INTO properties
    (title, category, property_type, price, location,
     description, image, area, bedrooms, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      title,
      category,
      property_type,
      price || null,
      location,
      description || null,
      imagePath,
      area || null,
      bedrooms || null,
      req.user?.id ?? null
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Property creation failed",
          error: err.message
        });
      }

      res.status(201).json({
        success: true,
        message: "Property added successfully",
        propertyId: result.insertId,
        image: imagePath
      });
    }
  );
};

// Get Property By ID
exports.getPropertyById = (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM properties WHERE id = ?",
    [id],
    (err, results) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Failed to fetch property"
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Property not found"
        });
      }

      res.json({
        success: true,
        property: results[0]
      });
    }
  );
};

// Update Property with Optional New Photo
exports.updateProperty = (req, res) => {
  const { id } = req.params;

  const {
    title,
    category,
    property_type,
    price,
    location,
    description,
    image,
    status,
    area,
    bedrooms
  } = req.body;

  const newImage = req.file
    ? `/uploads/${req.file.filename}`
    : image || null;

  const sql = `
    UPDATE properties
    SET title = ?,
        category = ?,
        property_type = ?,
        price = ?,
        location = ?,
        description = ?,
        image = COALESCE(?, image),
        status = ?,
        area = ?,
        bedrooms = ?
    WHERE id = ?
  `;

  db.query(
    sql,
    [
      title,
      category,
      property_type,
      price || null,
      location,
      description || null,
      newImage,
      status || "Available",
      area || null,
      bedrooms || null,
      id
    ],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: "Property update failed",
          error: err.message
        });
      }

      if (result.affectedRows === 0) {
        return db.query(
          "SELECT id FROM properties WHERE id = ?",
          [id],
          (checkErr, rows) => {
            if (checkErr) {
              return res.status(500).json({
                success: false,
                message: "Could not verify property update"
              });
            }

            if (!rows.length) {
              return res.status(404).json({
                success: false,
                message: "Property not found"
              });
            }

            return res.json({
              success: true,
              message: "Property updated successfully"
            });
          }
        );
      }

      res.json({
        success: true,
        message: "Property updated successfully"
      });
    }
  );
};

// Delete Property
exports.deleteProperty = (req, res) => {
  const { id } = req.params;

  db.query(
    "UPDATE enquiries SET property_id = NULL WHERE property_id = ?",
    [id],
    (unlinkErr) => {
      if (unlinkErr) {
        return res.status(500).json({
          success: false,
          message: "Could not prepare property deletion"
        });
      }

      db.query(
        "DELETE FROM properties WHERE id = ?",
        [id],
        (err, result) => {
          if (err) {
            return res.status(500).json({
              success: false,
              message: "Property deletion failed",
              error: err.message
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              success: false,
              message: "Property not found"
            });
          }

          res.json({
            success: true,
            message: "Property deleted successfully"
          });
        }
      );
    }
  );
};
