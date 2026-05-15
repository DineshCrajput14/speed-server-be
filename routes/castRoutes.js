const express = require("express");
const { getDBConfig, sql } = require("../connection");
const auth = require("../services/authentication");
const { checkRole } = require("../services/checkRole");

const router = express.Router();

router.post("/save", async (req, res) => {
  const { companyId, castName } = req.body;

  if (!companyId || !castName) {
    return res
      .status(400)
      .json({ msg: "Company ID and Cast Name are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();
    request.input("castName", sql.VarChar, castName);

    const query = `INSERT INTO tbCast (castName) VALUES (@castName)`;
    await request.query(query);

    res.status(201).json({ msg: " Cast saved successfully." });
  } catch (err) {
    console.error(" Error inserting Cast:", err);
    res.status(500).json({
      msg: "Database query failed while adding Cast.",
      error: err.message,
    });
  }
});

router.get("/getAll", async (req, res) => {
  const { companyID } = req.query;
  console.log("CompanyName", companyId);
  if (!companyID) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `SELECT * FROM tbCast ORDER BY CastID DESC`;
    const result = await request.query(query);

    res.json({ msg: "cast fetched successfully.", cast: result.recordset });
  } catch (err) {
    console.error("Error fetching cast:", err);
    res.status(500).json({
      msg: "Database query failed while fetching cast.",
      error: err.message,
    });
  }
});

router.put("/update", async (req, res) => {
  const { companyId, castId, castName } = req.body;

  if (!companyId || !castId || !castName) {
    return res
      .status(400)
      .json({ msg: "Company ID, Cast ID, and New Cast Name are required." });
  }

  try {
    const config = await getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = await pool.request();

    request.input("castId", sql.Int, castId);
    request.input("castName", sql.VarChar, castName);

    const checkQuery = `SELECT * FROM tbCast WHERE castID = @castId`;
    const CastResult = await request.query(checkQuery);

    if (CastResult.recordset.length === 0) {
      return res.status(404).json({ msg: "cast not found." });
    }
    const updateQuery = `UPDATE tbCast SET castName = @castName WHERE castId = @castId`;
    const updateResult = await request.query(updateQuery);

    res.json({
      msg: "Cast updated successfully.",
      affectedRows: updateResult.rowsAffected,
    });
  } catch (err) {
    console.error("Error updating Cast:", err);
    res.status(500).json({
      msg: "Database query failed while updating Cast.",
      error: err.message,
    });
  }
});

router.delete("/delete", async (req, res) => {
  const { companyId, castId } = req.body;

  if (!companyId || !castId) {
    return res
      .status(400)
      .json({ msg: "Company ID and Cast ID are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();
    request.input("CastID", sql.Int, castId);

    const checkQuery = `SELECT * FROM tbCast WHERE castID = @castId`;
    const CastResult = await request.query(checkQuery);

    if (CastResult.recordset.length === 0) {
      return res.status(404).json({ msg: " Cast not found." });
    }

    const deleteQuery = `DELETE FROM tbCast WHERE castId = @castId`;
    const deleteResult = await request.query(deleteQuery);

    res.json({
      msg: "Cast deleted successfully.",
      affectedRows: deleteResult.rowsAffected,
    });
  } catch (err) {
    console.error("Error deleting Cast:", err);
    res.status(500).json({
      msg: "Database query failed while deleting Cast.",
      error: err.message,
    });
  }
});

// Admin-Only Routes
// router.put("/update", auth.authenticateToken, checkRole("admin"), async (req, res) => {
//     res.json({ msg: " Cast updated successfully." });
//   });

module.exports = router;
