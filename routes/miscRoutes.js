const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const { checkRole } = require("../services/checkRole");

const router = express.Router();

router.get("/getVoucherType", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company Id is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `
      SELECT VoucherTypeId, voucherName, printName
      FROM tbVoucherMaster
      WHERE isActive = 1 AND voucherTypeId <> -1;
    `;

    const result = await request.query(query);
    res.json({
      msg: "Voucher Master fetched successfully.",
      voucherType: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Voucher Master.",
      error: err.message,
    });
  }
});

router.post("/saveState", async (req, res) => {
  const { companyId, stateName, stateCode } = req.body;

  if (!companyId || !stateName || !stateCode) {
    return res
      .status(400)
      .json({ msg: "CompanyId, State Name and Code are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("stateName", sql.NVarChar, stateName);
    request.input("stateCode", sql.NVarChar, stateCode);

    const query = `INSERT INTO tbStates (stateName, stateCode) 
                   VALUES (@stateName, @stateCode);
                   SELECT SCOPE_IDENTITY() as stateId;`;

    const result = await request.query(query);

    res.json({
      msg: "State saved successfully.",
      stateId: result.recordset[0].stateId,
    });
  } catch (err) {
    res
      .status(500)
      .json({ msg: "Database error while saving state.", error: err.message });
  }
});

router.put("/updateState/:id", async (req, res) => {
  const { companyId, stateName, stateCode } = req.body;
  const { id } = req.params;

  if (!companyId || !stateName || !stateCode) {
    return res
      .status(400)
      .json({ msg: "CompanyId, State Name and Code are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("stateId", sql.Int, id);
    request.input("stateName", sql.NVarChar, stateName);
    request.input("stateCode", sql.NVarChar, stateCode);

    const query = `UPDATE tbStates 
                   SET stateName = @stateName, stateCode = @stateCode 
                   WHERE stateId = @stateId`;

    await request.query(query);

    res.json({ msg: "State updated successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database error while updating state.",
      error: err.message,
    });
  }
});

router.delete("/states/:id", async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ msg: "State ID is required." });
  }

  try {
    const config = getDBConfig(req.query.companyId || "default");
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("stateId", sql.Int, id);

    const query = `DELETE FROM tbStates WHERE stateId = @stateId`;

    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ msg: "State not found." });
    }

    res.json({ msg: "State deleted successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database error while deleting state.",
      error: err.message,
    });
  }
});

router.get("/getLedgerCategories", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `SELECT categoryId, categoryName FROM tbLedgerCategories`;

    const result = await request.query(query);

    res.json({
      msg: "Ledger categories fetched successfully.",
      categories: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Ledger Categories.",
      error: err.message,
    });
  }
});

router.get("/getLedGroupCategoryId", async (req, res) => {
  const { companyId, groupId } = req.query;

  if (!companyId || !groupId) {
    return res
      .status(400)
      .json({ msg: "Company ID and Ledger Group ID are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();
    request.input("groupId", sql.Int, groupId);

    const query = `SELECT categoryId FROM tbLedgerGroups WHERE groupId = @groupId`;
    const result = await request.query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ msg: "Group ID not found." });
    }

    res.json({
      msg: "Ledger Group category fetched successfully.",
      groupsList: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Ledger Group category.",
      error: err.message,
    });
  }
});

router.get("/getLedgerGstStatus", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `SELECT ledgerStatusId, ledgerStatus FROM tbLedgerStatus`;

    const result = await request.query(query);

    res.json({
      msg: "Ledger status fetched successfully.",
      ledgerStatus: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Ledger Status.",
      error: err.message,
    });
  }
});

router.get("/getLedgerMode", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `SELECT ledgerModeId, ledgerMode FROM tbLedgerMode`;

    const result = await request.query(query);

    res.json({
      msg: "Ledger mode fetched successfully.",
      ledgerMode: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Ledger Mode.",
      error: err.message,
    });
  }
});

router.get("/getNumberType", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `SELECT numberTypeId, numberType FROM tbNumberType`;

    const result = await request.query(query);

    res.json({
      msg: "Numbering Type fetched successfully.",
      numberType: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Number Type.",
      error: err.message,
    });
  }
});

router.get("/getReNumberType", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `SELECT reNumberTypeId, reNumberType FROM tbReNumberType`;

    const result = await request.query(query);

    res.json({
      msg: "Re-Numbering Type fetched successfully.",
      reNumberType: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Re-Number Type.",
      error: err.message,
    });
  }
});

router.get("/getStateById", async (req, res) => {
  const { companyId, stateId } = req.query;

  if (!companyId || !stateId) {
    return res
      .status(400)
      .json({ msg: "Company ID and State ID are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();
    request.input("stateId", sql.Int, stateId);

    const query = `SELECT stateId, stateName, stateCode 
                   FROM tbStates 
                   WHERE stateId = @stateId`;

    const result = await request.query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({ msg: "State not found." });
    }

    res.json({
      msg: "State fetched successfully.",
      state: result.recordset[0],
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching state.",
      error: err.message,
    });
  }
});

router.get("/getStates", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `SELECT stateId, stateName, stateCode FROM tbStates`;

    const result = await request.query(query);

    res.json({
      msg: "States fetched successfully.",
      states: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching States.",
      error: err.message,
    });
  }
});


router.get("/getDistrictById", async (req, res) => {
  const { companyId, districtId } = req.query;

  
  if (!companyId || isNaN(companyId) || !districtId || isNaN(districtId)) {
    return res.status(400).json({
      success: false,
      msg: "Valid Company ID and District ID are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("districtId", sql.Int, districtId);
    const query = `
      SELECT districtId, districtName, stateId 
      FROM tbDistrict 
      WHERE districtId = @districtId
    `;

    const result = await request.query(query);

    if (result.recordset.length === 0) {
      return res.status(404).json({
        success: false,
        msg: "District not found.",
      });
    }

    res.json({
      success: true,
      msg: "District fetched successfully.",
      district: result.recordset[0], 
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: "Database query failed while fetching District.",
      error: err.message,
    });
  }
});



router.get("/getDistrict", async (req, res) => {
  const { companyId, stateId } = req.query;

  if (!companyId || isNaN(companyId) || !stateId || isNaN(stateId)) {
    return res.status(400).json({
      success: false,
      msg: "Valid Company ID and State ID are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("stateId", sql.Int, stateId);

    const query = `SELECT districtId, districtName FROM tbDistrict WHERE stateId = @stateId`;
    const result = await request.query(query);

    res.json({
      success: true,
      msg: "Districts fetched successfully.",
      district: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: "Database query failed while fetching Districts.",
      error: err.message,
    });
  }
});

router.post("/saveDistrict", async (req, res) => {
  const { companyId, stateId, districtName } = req.body;

  if (
    !companyId ||
    isNaN(companyId) ||
    !stateId ||
    isNaN(stateId) ||
    !districtName
  ) {
    return res.status(400).json({
      success: false,
      msg: "Valid Company ID, State ID, and District Name are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("stateId", sql.Int, stateId);
    request.input("districtName", sql.NVarChar(100), districtName);

    const query = `
      INSERT INTO tbDistrict (stateId, districtName)
      VALUES (@stateId, @districtName);
      SELECT SCOPE_IDENTITY() AS districtId;
    `;

    const result = await request.query(query);

    res.status(201).json({
      success: true,
      msg: "District saved successfully.",
      data: { districtId: result.recordset[0].districtId },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: "Database insert failed.",
      error: err.message,
    });
  }
});

router.put("/updateDistrict", async (req, res) => {
  const { companyId, districtId, stateId, districtName } = req.body;

  if (
    !companyId ||
    isNaN(companyId) ||
    !districtId ||
    isNaN(districtId) ||
    !stateId ||
    isNaN(stateId) ||
    !districtName
  ) {
    return res.status(400).json({
      success: false,
      msg: "Valid Company ID, District ID, State ID, and District Name are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("districtId", sql.Int, districtId);
    request.input("stateId", sql.Int, stateId);
    request.input("districtName", sql.NVarChar(100), districtName);

    const query = `
      UPDATE tbDistrict
      SET stateId = @stateId, districtName = @districtName
      WHERE districtId = @districtId
    `;

    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res
        .status(404)
        .json({ success: false, msg: "District not found." });
    }

    res.json({ success: true, msg: "District updated successfully." });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: "Database update failed.",
      error: err.message,
    });
  }
});

router.delete("/deleteDistrict", async (req, res) => {
  const { companyId, districtId } = req.query;

  if (!companyId || isNaN(companyId) || !districtId || isNaN(districtId)) {
    return res.status(400).json({
      success: false,
      msg: "Valid Company ID and District ID are required.",
    });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("districtId", sql.Int, districtId);

    const query = `DELETE FROM tbDistrict WHERE districtId = @districtId`;
    const result = await request.query(query);

    if (result.rowsAffected[0] === 0) {
      return res
        .status(404)
        .json({ success: false, msg: "District not found." });
    }

    res.json({ success: true, msg: "District deleted successfully." });
  } catch (err) {
    res.status(500).json({
      success: false,
      msg: "Database delete failed.",
      error: err.message,
    });
  }
});
module.exports = router;
