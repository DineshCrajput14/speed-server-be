const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const router = express.Router();
router.use(authenticateToken);

router.get("/getAllUnitType", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const result = await pool.request().query(`
      SELECT unitTypeId, unitType
      FROM tbInventoryUnitType
      ORDER BY unitType;
    `);

    res.json({
      msg: "Inventory Unit Types fetched successfully.",
      unitTypes: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Unit Types.",
      error: err.message,
    });
  }
});


router.get("/getAllUnitCategory", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const result = await pool.request().query(`
      SELECT unitCategoryId, unitCategory
      FROM tbInventoryUnitCategory
      ORDER BY unitCategory;
    `);

    res.json({
      msg: "Inventory Category fetched successfully.",
      unitTypes: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Unit Category.",
      error: err.message,
    });
  }
});

router.get("/getAllInventoryUnitUQC", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const result = await pool.request().query(`
      SELECT inventoryUnitUQCId, uqcName, uqcNameEwayBill
      FROM tbInventoryUnitUQC
      ORDER BY uqcName;
    `);

    res.json({
      msg: "Inventory UQC list fetched successfully.",
      uqcs: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Inventory UQC list.",
      error: err.message,
    });
  }
});

router.get("/getAllInventoryUnits", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const result = await pool.request().query(`
      SELECT unitId, unitName, unitDesc, parentId, parentQty, decimals,
             printName, unitCategoryId, uQCId, ewayUQCId,
             CASE WHEN parentId = 1 THEN 1 ELSE 2 END AS unitType
      FROM tbInventoryUnits
      WHERE unitId > 2
      ORDER BY unitName;
    `);

    res.json({
      msg: "Inventory Units fetched successfully.",
      units: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Inventory Units.",
      error: err.message,
    });
  }
});

router.post("/saveInventoryUnits", async (req, res) => {
  const {
    companyId,
    unitName,
    unitDesc,
    parentId,
    parentQty,
    decimals,
    printName,
    unitCategoryId,
    uqcId,
    ewayUQCId,
  } = req.body;

  if (!companyId || !unitName) {
    return res
      .status(400)
      .json({ msg: "Company ID and Unit Name are required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("unitName", sql.VarChar, unitName);
    request.input("unitDesc", sql.VarChar, unitDesc || "");
    request.input("parentId", sql.Int, parentId || 0);
    request.input("parentQty", sql.Float, parentQty || 1);
    request.input("decimals", sql.Int, decimals || 0);
    request.input("printName", sql.VarChar, printName || unitName);
    request.input("unitCategoryId", sql.Int, unitCategoryId || 0);
    request.input("uqcId", sql.Int, uqcId || 0);
    request.input("ewayUQCId", sql.Int, ewayUQCId || 0);

    await request.query(`
      INSERT INTO tbInventoryUnits
      (UnitName, UnitDesc, ParentID, ParentQty, Decimals, PrintName,
       UnitCategoryID, UQCID, EwayUQCID)
      VALUES
      (@unitName, @unitDesc, @parentId, @parentQty, @decimals, @printName,
       @unitCategoryId, @uqcId, @ewayUQCId);
    `);

    res.status(201).json({ msg: "Inventory Unit saved successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while adding Inventory Unit.",
      error: err.message,
    });
  }
});

router.put("/updateInventoryUnits", async (req, res) => {
  const {
    companyId,
    unitId,
    unitName,
    unitDesc,
    parentId,
    parentQty,
    decimals,
    printName,
    unitCategoryId,
    uqcId,
    ewayUQCId,
  } = req.body;

  if (!companyId || !unitId) {
    return res
      .status(400)
      .json({ msg: "Company ID and Unit ID are required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("unitId", sql.Int, unitId);
    request.input("unitName", sql.VarChar, unitName);
    request.input("unitDesc", sql.VarChar, unitDesc || "");
    request.input("parentId", sql.Int, parentId || 0);
    request.input("parentQty", sql.Float, parentQty || 1);
    request.input("decimals", sql.Int, decimals || 0);
    request.input("printName", sql.VarChar, printName || unitName);
    request.input("unitCategoryId", sql.Int, unitCategoryId || 0);
    request.input("uqcId", sql.Int, uqcId || 0);
    request.input("ewayUQCId", sql.Int, ewayUQCId || 0);

    const result = await request.query(`
      UPDATE tbInventoryUnits
      SET UnitName=@unitName, UnitDesc=@unitDesc, ParentID=@parentId,
          ParentQty=@parentQty, Decimals=@decimals, PrintName=@printName,
          UnitCategoryID=@unitCategoryId, UQCID=@uqcId, EwayUQCID=@ewayUQCId
      WHERE UnitID=@unitId;
    `);

    res.json({
      msg: "Inventory Unit updated successfully.",
      affectedRows: result.rowsAffected,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while updating Inventory Unit.",
      error: err.message,
    });
  }
});

router.delete("/deleteInventoryUnits", async (req, res) => {
  const { companyId, unitId } = req.query;

  if (!companyId || !unitId) {
    return res
      .status(400)
      .json({ msg: "Company ID and Unit ID are required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();
    request.input("unitId", sql.Int, unitId);

    const result = await request.query(
      "DELETE FROM tbInventoryUnits WHERE UnitID = @unitId"
    );

    res.json({
      msg: "Inventory Unit deleted successfully.",
      affectedRows: result.rowsAffected,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while deleting Inventory Unit.",
      error: err.message,
    });
  }
});

module.exports = router;
