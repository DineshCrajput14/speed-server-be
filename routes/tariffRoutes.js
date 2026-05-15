const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const router = express.Router();
router.use(authenticateToken);


router.get("/getTariffClasses", async (req, res) => {
  const { companyId, tariffName, hsnCode } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    let query = `
      SELECT TariffClassID, TariffClassName, HSNCode
      FROM tbTariffClassification
      WHERE 1 = 1
    `;

    if (tariffName) {
      query += " AND TariffClassName LIKE @tariffName";
      request.input("tariffName", sql.NVarChar, `%${tariffName}%`);
    }

    if (hsnCode) {
      query += " AND HSNCode LIKE @hsnCode";
      request.input("hsnCode", sql.NVarChar, `%${hsnCode}%`);
    }

    const result = await request.query(query);

    res.json({
      msg: "Tariff classes fetched successfully.",
      tariffClasses: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Tariff Classes.",
      error: err.message,
    });
  }
});

router.post("/saveTariffClass", async (req, res) => {
  const { companyId, tariffName, hsnCode } = req.body;

  if (!companyId || !tariffName) {
    return res.status(400).json({
      msg: "Company ID and Tariff Name are required.",
    });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("TariffClassName", sql.NVarChar, tariffName);
    request.input("HSNCode", sql.NVarChar, hsnCode || null);

    await request.query(`
      INSERT INTO tbTariffClassification (TariffClassName, HSNCode)
      VALUES (@TariffClassName, @HSNCode)
    `);

    res.json({ msg: "Tariff class saved successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database error while saving Tariff Class.",
      error: err.message,
    });
  }
});

router.delete("/deleteTariffClass", async (req, res) => {
  const { companyId, tariffClassId } = req.query;

  if (!companyId || !tariffClassId) {
    return res.status(400).json({
      msg: "Company ID and TariffClassID are required.",
    });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("TariffClassID", sql.Int, tariffClassId);

    const result = await request.query(`
      DELETE FROM tbTariffClassification
      WHERE TariffClassID = @TariffClassID
    `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ msg: "Tariff class not found." });
    }

    res.json({ msg: "Tariff class deleted successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Failed to delete Tariff Class.",
      error: err.message,
    });
  }
});

router.put("/updateTariffClass", async (req, res) => {
  const { companyId, tariffClassId } = req.query;
  const { tariffName, hsnCode } = req.body;

  if (!companyId || !tariffClassId || !tariffName) {
    return res.status(400).json({
      msg: "companyId, tariffClassId and tariffName are required.",
    });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("TariffClassID", sql.Int, tariffClassId);
    request.input("TariffClassName", sql.NVarChar, tariffName);
    request.input("HSNCode", sql.NVarChar, hsnCode || null);

    const result = await request.query(`
      UPDATE tbTariffClassification
      SET TariffClassName = @TariffClassName,
          HSNCode = @HSNCode
      WHERE TariffClassID = @TariffClassID
    `);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ msg: "Tariff class not found." });
    }

    res.json({ msg: "Tariff class updated successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database error while updating tariff class.",
      error: err.message,
    });
  }
});

module.exports = router;
