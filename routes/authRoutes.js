const express = require("express");
const jwt = require("jsonwebtoken");
const { getDBConfig, sql, isMySQL } = require("../connection");
const { authenticateToken } = require("../services/authentication");

const router = express.Router();

const TOKEN_EXPIRY = "1h";

console.log("authRoutes Loaded");

console.log('connectto -1',isMySQL);

router.get("/test", (req, res) => {
  res.json({
    success: true,
    message: "Auth Route Working"
  });
});


console.log('connectto -2',isMySQL);
router.post("/login", async (req, res) => {
  console.log('connectto -3',isMySQL);
  const { companyId, userName, password } = req.body;

  if (!companyId || !userName || !password) {
    return res.status(400).json({
      msg: "Company ID, Username, and Password are required.",
    });
  }

console.log('connectto -4',isMySQL);
  if (!process.env.ACCESS_TOKEN_SECRET) {
    return res.status(500).json({
      msg: "Server configuration error: JWT secret missing.",
    });
  }

  const config = getDBConfig(companyId);
  let pool;

  try {
    // ---------- MYSQL ----------
    
    if (isMySQL) {
      const mysql = require("mysql2/promise");
      pool = await mysql.createPool(config);

      const [rows] = await pool.query(
        "SELECT pwd FROM tbUsers WHERE LOWER(UserName) = LOWER(?)",
        [userName]
      );

      if (!rows.length || rows[0].pwd !== password) {
        return res.status(401).json({ msg: "Invalid credentials." });
      }

      const token = jwt.sign(
        { userName, companyId },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: TOKEN_EXPIRY }
      );

      return res.status(200).json({
        msg: "Login successful",
        token,
      });
    }

    pool = await sql.connect(config);
    const request = pool.request();
    request.input("userName", sql.VarChar, userName);

    const result = await request.query(`
      SELECT pwd
      FROM tbUsers
      WHERE LOWER(userName) = LOWER(@userName)
    `);

    if (!result.recordset.length || result.recordset[0].pwd !== password) {
      return res.status(401).json({ msg: "Invalid credentials." });
    }

    const token = jwt.sign(
      { userName, companyId },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: TOKEN_EXPIRY }
    );

    return res.status(200).json({
      msg: "Login successful",
      token,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      msg: "Database query failed while logging in.",
    });
  } finally {
    if (pool?.close) {
      await pool.close();
    }
  }
});



router.get(
  "/companies/:id",
  authenticateToken,
  async (req, res) => {
    const { id } = req.params;

    try {
      const result = await sql.query`
        SELECT *
        FROM Companies
        WHERE companyId = ${id}
      `;

      if (!result.recordset.length) {
        return res.status(404).json({
          success: false,
          message: "Company not found",
        });
      }

      res.json({
        success: true,
        data: result.recordset[0],
        user: req.user, 
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        message: "Error fetching company",
      });
    }
  }
);

module.exports = router;
