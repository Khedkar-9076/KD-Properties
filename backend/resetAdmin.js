
const db = require("./config/db");
const bcrypt = require("bcryptjs");

async function resetAdmin() {
  const password = "KDAdmin@123";
  const hash = await bcrypt.hash(password, 10);

  db.query(
    "UPDATE users SET password = ? WHERE email = ? AND role = 'admin'",
    [hash, "admin@kdproperties.com"],
    (err, result) => {
      if (err) {
        console.log("Update Error:", err.message);
      } else {
        console.log("Updated Rows:", result.affectedRows);

        db.query(
          "SELECT LENGTH(password) AS password_length FROM users WHERE email = ?",
          ["admin@kdproperties.com"],
          (error, rows) => {
            if (error) {
              console.log(error.message);
            } else {
              console.log("Password Length:", rows[0].password_length);
              console.log("Admin Password Reset Complete!");
            }

            db.end();
          }
        );
      }
    }
  );
}

resetAdmin();
