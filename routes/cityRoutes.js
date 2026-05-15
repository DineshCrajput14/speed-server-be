const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const router = express.Router();

router.get("/getLedgerCity", authenticateToken, async (req, res) => {
  const { companyId, districtId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    let query = `
      SELECT ledgerCityId, routeId, ledgerCityName, ledgerCityPin, districtId
      FROM tbLedgerCity
    `;

    if (districtId) {
      request.input("districtId", sql.Int, districtId);
      query += " WHERE districtId = @districtId";
    }

    const result = await request.query(query);

    res.json({
      msg: "Ledger Cities fetched successfully.",
      city: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed.",
      error: err.message,
    });
  }
});

router.get("/getCityById", authenticateToken, async (req, res) => {
  const { companyId, cityId } = req.query;

  if (!companyId || !cityId) {
    return res.status(400).json({
      msg: "Company ID and City ID are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("cityId", sql.Int, cityId);

    const query = `
      SELECT lc.ledgerCityName, lc.ledgerCityPin, lc.districtId, d.stateId
      FROM tbLedgerCity lc
      INNER JOIN tbDistrict d ON d.districtId = lc.districtId
      WHERE lc.ledgerCityId = @cityId
    `;

    const result = await request.query(query);

    if (!result.recordset.length) {
      return res.status(404).json({ msg: "City not found." });
    }

    res.json({
      msg: "City fetched successfully.",
      city: result.recordset[0],
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching city.",
      error: err.message,
    });
  }
});

router.post("/saveLedgerCity", authenticateToken, async (req, res) => {
  const { companyId, routeId, ledgerCityName, ledgerCityPin, districtId } =
    req.body;

  if (!companyId || !routeId || !ledgerCityName || !districtId) {
    return res.status(400).json({
      msg: "Company ID, Route ID, Ledger City Name, and District ID are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("routeId", sql.Int, routeId);
    request.input("ledgerCityName", sql.NVarChar(100), ledgerCityName);
    request.input("ledgerCityPin", sql.NVarChar(20), ledgerCityPin || null);
    request.input("districtId", sql.Int, districtId);

    const result = await request.query(`
      INSERT INTO tbLedgerCity (routeId, ledgerCityName, ledgerCityPin, districtId)
      VALUES (@routeId, @ledgerCityName, @ledgerCityPin, @districtId);
      SELECT SCOPE_IDENTITY() AS ledgerCityId;
    `);

    res.json({
      msg: "Ledger City saved successfully.",
      ledgerCityId: result.recordset[0].ledgerCityId,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database insert failed.",
      error: err.message,
    });
  }
});

router.put("/updateLedgerCity", authenticateToken, async (req, res) => {
  const {
    companyId,
    ledgerCityId,
    routeId,
    ledgerCityName,
    ledgerCityPin,
    districtId,
  } = req.body;

  if (!companyId || !ledgerCityId || !routeId || !ledgerCityName || !districtId) {
    return res.status(400).json({
      msg: "All required fields must be provided.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("ledgerCityId", sql.Int, ledgerCityId);
    request.input("routeId", sql.Int, routeId);
    request.input("ledgerCityName", sql.NVarChar(100), ledgerCityName);
    request.input("ledgerCityPin", sql.NVarChar(20), ledgerCityPin || null);
    request.input("districtId", sql.Int, districtId);

    await request.query(`
      UPDATE tbLedgerCity
      SET routeId = @routeId,
          ledgerCityName = @ledgerCityName,
          ledgerCityPin = @ledgerCityPin,
          districtId = @districtId
      WHERE ledgerCityId = @ledgerCityId
    `);

    res.json({ msg: "Ledger City updated successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database update failed.",
      error: err.message,
    });
  }
});

router.delete("/deleteLedgerCity", authenticateToken, async (req, res) => {
  const { companyId, ledgerCityId } = req.query;

  if (!companyId || !ledgerCityId) {
    return res.status(400).json({
      msg: "Company ID and Ledger City ID are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("ledgerCityId", sql.Int, ledgerCityId);
    await request.query(
      "DELETE FROM tbLedgerCity WHERE ledgerCityId = @ledgerCityId"
    );

    res.json({ msg: "Ledger City deleted successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database delete failed.",
      error: err.message,
    });
  }
});

module.exports = router;
