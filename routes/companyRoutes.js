const express = require("express");
const { poolPromise, isMySQL } = require("../connection");
const router = express.Router();

router.get("/companies", async (req, res) => {
  try {
    const pool = await poolPromise;
    let companies;

    if (isMySQL) {
      const [rows] = await pool.query("SELECT * FROM tbCompany");
      companies = rows;
    } else {
      const result = await pool.request().query("SELECT * FROM tbCompany");
      companies = result.recordset;
    }

    if (!companies || companies.length === 0) {
      return res.status(404).json({ msg: "No companies found." });
    }

    res.status(200).json({
      success: true,
      message: "Companies fetched successfully.",
      data: companies,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Database query failed while fetching companies.",
      error: err.message,
    });
  }
});

module.exports = router;
module.exports = router;
