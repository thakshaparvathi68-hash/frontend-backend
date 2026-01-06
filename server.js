const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./db");

const app = express();
const PORT = 5000;

/* =====================
   MIDDLEWARES
   ===================== */
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


app.use((req, res, next) => {
  console.log("REQ:", req.method, req.url);
  next();
});

/* =====================
   TEST ROUTE
   ===================== */
app.get("/", (req, res) => {
  res.send("Backend running successfully 🚀");
});

/* =====================
   CREATE TABLE
   ===================== */
const createTableSQL = `
CREATE TABLE IF NOT EXISTS employee (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(50) NOT NULL,
  last_name VARCHAR(50),
  username VARCHAR(50),
  emp_id VARCHAR(20) UNIQUE NOT NULL,
  role_id VARCHAR(50),
  division VARCHAR(50),
  territory VARCHAR(50),
  email VARCHAR(100) UNIQUE,
  mobile VARCHAR(15),
  location VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
`;

db.query(createTableSQL, (err) => {
  if (err) console.error(err);
  else console.log("Employee table ready ✅");
});

/* =====================
   POST – ADD EMPLOYEE
   ===================== */
app.post("/employee", (req, res) => {
  const {
    firstName,
    lastName,
    username,
    empId,
    role,
    division,
    territory,
    email,
    mobile,
    location,
  } = req.body;

  const sql = `
    INSERT INTO employee
    (first_name, last_name, username, emp_id, role_id, division, territory, email, mobile, location)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      firstName,
      lastName,
      username,
      empId,
      role,
      division,
      territory,
      email,
      mobile,
      location,
    ],
    (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(400).json({
            message: "EMP ID or Email already exists ❌",
          });
        }
        return res.status(500).json(err);
      }

      return res.status(201).json({
        message: "Employee added successfully ✅",
      });
    }
  );
});

/* =====================
   GET – ALL EMPLOYEES
   ===================== */
app.get("/addemployee", (req, res) => {
  db.query("SELECT * FROM employee", (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
});/* =====================
   GET – SINGLE EMPLOYEE BY ID
   ===================== */
app.get("/employee/:id", (req, res) => {
  const { id } = req.params;

  db.query(
    "SELECT * FROM employee WHERE id = ?",
    [id],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      if (rows.length === 0) {
        return res.status(404).json({
          message: "Employee not found ❌",
        });
      }

      res.json(rows[0]);
    }
  );
});


/* =====================
   PUT – UPDATE EMPLOYEE
   ===================== */
app.put("/employee/:id", (req, res) => {
  const { id } = req.params;

  // body empty check (CORRECT WAY)
  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({
      message: "Update data empty ❌",
    });
  }

  const fieldMap = {
    firstName: "first_name",
    lastName: "last_name",
    username: "username",
    empId: "emp_id",
    role: "role_id",
    division: "division",
    territory: "territory",
    email: "email",
    mobile: "mobile",
    location: "location",
  };

  let setClause = [];
  let values = [];

  for (let key in fieldMap) {
    if (req.body[key] !== undefined) {
      setClause.push(`${fieldMap[key]} = ?`);
      values.push(req.body[key]);
    }
  }

  if (setClause.length === 0) {
    return res.status(400).json({
      message: "No valid fields to update ❌",
    });
  }

  values.push(id);

  const sql = `
    UPDATE employee
    SET ${setClause.join(", ")}
    WHERE id = ?
  `;

  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          message: "EMP ID or Email already exists ❌",
        });
      }
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Employee not found ❌",
      });
    }

    res.json({
      message: "Employee updated successfully ✅",
    });
  });
});

/* =====================
   DELETE – EMPLOYEE
   ===================== */
app.delete("/employee/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM employee WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Employee not found ❌",
      });
    }

    res.json({
      message: "Employee deleted successfully ✅",
    });
  });
});
/* =====================
   PATCH – PARTIAL UPDATE EMPLOYEE
   ===================== */
app.patch("/employee/:id", (req, res) => {
  if (!req.body) {
    return res.status(400).json({ message: "Request body missing ❌" });
  }

  const { id } = req.params;

  const fieldMap = {
    firstName: "first_name",
    lastName: "last_name",
    username: "username",
    empId: "emp_id",
    role: "role_id",
    division: "division",
    territory: "territory",
    email: "email",
    mobile: "mobile",
    location: "location",
  };

  let setClause = [];
  let values = [];


  Object.keys(fieldMap).forEach((key) => {
    if (req.body[key] !== undefined) {
      setClause.push(`${fieldMap[key]} = ?`);
      values.push(req.body[key]);
    }
  });

  if (setClause.length === 0) {
    return res.status(400).json({
      message: "The data is not there ❌",
    });
  }

  values.push(id);

  const sql = `
    UPDATE employee
    SET ${setClause.join(", ")}
    WHERE id = ?
  `;

  db.query(sql, values, (err, result) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
          message: "EMP ID or Email already exists ❌",
        });
      }
      return res.status(500).json(err);
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Employee not found ❌",
      });
    }

    res.json({
      message: "Employee partially updated successfully ✅",
    });
  });
});



/* =====================
   START SERVER
   ===================== */
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} 🚀`);
});
