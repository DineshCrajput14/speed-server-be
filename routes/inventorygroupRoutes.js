const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const router = express.Router();
router.use(authenticateToken);

router.post("/save", async (req, res) => {
  const {
    companyId,
    groupName,
    groupDesc,
    parentId,
    protected: isProtected,
    disabled,
    noofFields,
    field1,
    field2,
    field3,
    field4,
    field5,
    field6,
    field7,
    field8,
  } = req.query;

  if (!companyId || !groupName) {
    return res
      .status(400)
      .json({ msg: "Company ID and Group Name are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("groupName", sql.VarChar, groupName);
    request.input("groupDesc", sql.VarChar, groupDesc || null);
    request.input("parentId", sql.Int, parentId || null);
    request.input("protected", sql.Bit, isProtected || 0);
    request.input("disabled", sql.Bit, disabled || 0);
    request.input("noofFields", sql.Int, noofFields || 0);

    request.input("field1", sql.VarChar, field1 || null);
    request.input("field2", sql.VarChar, field2 || null);
    request.input("field3", sql.VarChar, field3 || null);
    request.input("field4", sql.VarChar, field4 || null);
    request.input("field5", sql.VarChar, field5 || null);
    request.input("field6", sql.VarChar, field6 || null);
    request.input("field7", sql.VarChar, field7 || null);
    request.input("field8", sql.VarChar, field8 || null);

    const query = `
      INSERT INTO tbInventoryGroups
      (GroupName, GroupDesc, ParentID, Protected, Disabled, NoofFields,
       Field1, Field2, Field3, Field4, Field5, Field6, Field7, Field8)
      VALUES
      (@groupName, @groupDesc, @parentId, @protected, @disabled, @noofFields,
       @field1, @field2, @field3, @field4, @field5, @field6, @field7, @field8);

      SELECT SCOPE_IDENTITY() AS groupId;
    `;

    const result = await request.query(query);

    res.status(201).json({
      msg: "Inventory Group saved successfully.",
      groupId: result.recordset[0].groupId,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while adding Inventory Group.",
      error: err.message,
    });
  }
});

router.get("/getAll", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId)
    return res.status(400).json({ msg: "Company ID is required." });

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `
      SELECT g1.groupId, g1.groupName, g1.groupDesc,
             g2.groupName AS parentName,
             g1.protected, g1.disabled,
             g1.noofFields, g1.field1, g1.field2, g1.field3, g1.field4,
             g1.field5, g1.field6, g1.field7, g1.field8
      FROM tbInventoryGroups g1
      LEFT JOIN tbInventoryGroups g2 ON g1.parentId = g2.groupId
      WHERE g1.groupId > 1
      ORDER BY g1.groupName
    `;

    const result = await request.query(query);

    res.json({
      msg: "Inventory Groups fetched successfully.",
      groups: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Inventory Groups.",
      error: err.message,
    });
  }
});

router.delete("/delete", async (req, res) => {
  const { companyId, groupId } = req.query;

  if (!companyId || !groupId)
    return res
      .status(400)
      .json({ msg: "Company ID and Group ID are required." });

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("groupId", sql.Int, groupId);

    const check = await request.query(
      "SELECT Protected FROM tbInventoryGroups WHERE GroupID = @groupId"
    );

    if (!check.recordset.length)
      return res.status(404).json({ msg: "Inventory Group not found." });

    if (check.recordset[0].Protected === 1)
      return res.status(403).json({
        msg: "This is a system-protected group and cannot be deleted.",
      });

    await request.query(
      "DELETE FROM tbInventoryGroups WHERE GroupID = @groupId AND Protected <> 1"
    );

    res.json({ msg: "Inventory Group deleted successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while deleting Inventory Group.",
      error: err.message,
    });
  }
});

router.put("/update", async (req, res) => {
  const { companyId, groupId, groupName } = req.query;

  if (!companyId || !groupId || !groupName)
    return res
      .status(400)
      .json({ msg: "Company ID, Group ID and Group Name are required." });

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("groupId", sql.Int, groupId);

    const check = await request.query(
      "SELECT Protected FROM tbInventoryGroups WHERE GroupID = @groupId"
    );

    if (!check.recordset.length)
      return res.status(404).json({ msg: "Inventory Group not found." });

    if (check.recordset[0].Protected === 1)
      return res.status(403).json({
        msg: "This is a system-protected group and cannot be edited.",
      });

    request.input("groupName", sql.VarChar, groupName);

    await request.query(
      "UPDATE tbInventoryGroups SET GroupName=@groupName WHERE GroupID=@groupId"
    );

    res.json({ msg: "Inventory Group updated successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while updating Inventory Group.",
      error: err.message,
    });
  }
});

router.get("/showInventoryGroup", async (req, res) => {
  const { companyId, groupId } = req.query;
  if (!companyId)
    return res.status(400).json({ msg: "Company ID is required." });

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    let query = `
      SELECT g1.groupId, g1.groupName, g1.groupDesc,
             g2.groupName AS parentName, g1.protected, g1.disabled,
             g1.noofFields, g1.field1, g1.field2, g1.field3, g1.field4,
             g1.field5, g1.field6, g1.field7, g1.field8,g1.parentId
      FROM tbInventoryGroups AS g1
      LEFT JOIN tbInventoryGroups AS g2 ON g1.parentId = g2.groupId
    `;

    if (groupId && parseInt(groupId) > 0) {
      request.input("groupId", sql.Int, groupId);
      query += ` WHERE g1.groupId = @groupId`;
    }

    query += " ORDER BY g1.groupName";
    const result = await request.query(query);

    res.json({
      msg: "Inventory Group fetched successfully.",
      inventoryGroup: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Inventory Group.",
      error: err.message,
    });
  }
});

module.exports = router;
