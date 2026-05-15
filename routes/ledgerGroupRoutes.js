const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
// const { checkRole } = require("../services/checkRole"); // future use

const router = express.Router();
router.use(authenticateToken);

router.post("/save", async (req, res) => {
  const { companyId, groupName, groupDesc, parentId, categoryId } = req.query;

  if (!companyId || !groupName) {
    return res
      .status(400)
      .json({ msg: "Company ID and Group Name are required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("groupName", sql.VarChar, groupName);
    request.input("groupDesc", sql.VarChar, groupDesc || null);
    request.input("parentId", sql.Int, parentId || null);
    request.input("categoryId", sql.Int, categoryId || null);

    const insertQuery = `
      INSERT INTO tbLedgerGroups (groupName, groupDesc, parentId, categoryId, protected)
      VALUES (@groupName, @groupDesc, @parentId, @categoryId, 0);
      SELECT SCOPE_IDENTITY() AS groupId;
    `;

    const insertResult = await request.query(insertQuery);
    const newGroupId = insertResult.recordset[0].groupId;

    request.input("newGroupId", sql.Int, newGroupId);
    await request.query(
      "DELETE FROM tbVoucherLedgers WHERE LedgerGroupID = @newGroupId"
    );

    await request.query(`
      INSERT INTO tbVoucherLedgers (voucherId, ledgerGroupId, acctSide)
      SELECT voucherId, @newGroupId, acctSide
      FROM tbVoucherLedgers
      WHERE ledgerGroupId = @parentId
    `);

    res.status(201).json({ msg: "Ledger Group saved successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while adding Ledger Group.",
      error: err.message,
    });
  }
});

router.get("/getAll", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company Id is required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const result = await pool.request().query(`
      SELECT g1.groupId, g1.groupName, g1.groupDesc,
             g2.groupName AS parentName,
             c.categoryName, g1.protected
      FROM tbLedgerGroups g1
      INNER JOIN tbLedgerGroups g2 ON g1.parentId = g2.groupId
      INNER JOIN tbLedgerCategories c ON g1.categoryId = c.categoryId
      ORDER BY g1.groupName;
    `);

    res.json({
      msg: "Ledger Groups fetched successfully.",
      groups: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Ledgers.",
      error: err.message,
    });
  }
});

router.get("/getGrpCategory", async (req, res) => {
  const { companyId, groupId } = req.query;

  if (!companyId || !groupId) {
    return res.status(400).json({ msg: "Company Id and Group Id required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const result = await pool
      .request()
      .input("groupId", sql.Int, groupId)
      .query("SELECT categoryId FROM tbLedgerGroups WHERE groupId=@groupId");

    res.json({
      msg: "Category fetched successfully.",
      categoryId: result.recordset[0]?.categoryId,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Category.",
      error: err.message,
    });
  }
});

router.delete("/delete", async (req, res) => {
  const { companyId, groupId } = req.query;

  if (!companyId || !groupId) {
    return res
      .status(400)
      .json({ msg: "Company ID and groupId are required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();
    request.input("groupId", sql.Int, groupId);

    const check = await request.query(
      "SELECT protected FROM tbLedgerGroups WHERE groupId=@groupId"
    );

    if (!check.recordset.length)
      return res.status(404).json({ msg: "Ledger Group not found." });

    if (check.recordset[0].protected === 1)
      return res.status(403).json({
        msg: "This is a system-protected group and cannot be deleted.",
      });

    const result = await request.query(
      "DELETE FROM tbLedgerGroups WHERE groupId=@groupId AND protected <> 1"
    );

    res.json({
      msg: "Ledger Group deleted successfully.",
      affectedRows: result.rowsAffected,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while deleting Ledger Group.",
      error: err.message,
    });
  }
});

router.put("/update", async (req, res) => {
  const { companyId, groupId, groupName, groupDesc, parentId, categoryId } =
    req.query;

  if (!companyId || !groupId || !groupName) {
    return res
      .status(400)
      .json({ msg: "Company Id, groupId and Group name are required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("groupId", sql.Int, groupId);

    const check = await request.query(
      "SELECT protected FROM tbLedgerGroups WHERE groupId=@groupId"
    );

    if (!check.recordset.length)
      return res.status(404).json({ msg: "Ledger Group not found." });

    if (check.recordset[0].protected === 1)
      return res.status(403).json({
        msg: "This is a system-protected group and cannot be edited.",
      });

    request.input("groupName", sql.VarChar, groupName);
    request.input("groupDesc", sql.VarChar, groupDesc || null);
    request.input("parentId", sql.Int, parentId || null);
    request.input("categoryId", sql.Int, categoryId || null);

    const result = await request.query(`
      UPDATE tbLedgerGroups
      SET groupName=@groupName,
          groupDesc=@groupDesc,
          parentId=@parentId,
          categoryId=@categoryId,
          protected=0
      WHERE groupId=@groupId
    `);

    await request.query(
      "DELETE FROM tbVoucherLedgers WHERE LedgerGroupID=@groupId"
    );

    await request.query(`
      INSERT INTO tbVoucherLedgers (voucherId, ledgerGroupId, acctSide)
      SELECT voucherId, @groupId, acctSide
      FROM tbVoucherLedgers
      WHERE ledgerGroupId = @parentId
    `);

    res.json({
      msg: "Ledger Group updated successfully.",
      affectedRows: result.rowsAffected,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while updating Ledger Group.",
      error: err.message,
    });
  }
});

router.get("/showLedgerGroup", async (req, res) => {
  const { companyId, groupId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company Id is required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    let query = `
      SELECT g1.groupId, g1.groupName,
             g2.groupName AS parentName,
             c.categoryName, g1.categoryId
      FROM tbLedgerGroups g1
      INNER JOIN tbLedgerGroups g2 ON g1.parentId = g2.groupId
      INNER JOIN tbLedgerCategories c ON g1.categoryId = c.categoryId
    `;

    if (groupId) {
      request.input("groupId", sql.Int, groupId);
      query += " WHERE g1.groupId=@groupId";
    }

    query += " ORDER BY g1.groupName";

    const result = await request.query(query);

    res.json({
      msg: "Ledger Groups fetched successfully.",
      ledgerGroup: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Ledgers.",
      error: err.message,
    });
  }
});

module.exports = router;
