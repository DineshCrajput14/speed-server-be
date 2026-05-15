const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const router = express.Router();
router.use(authenticateToken);

router.post("/save", async (req, res) => {
  const body = req.body;

  if (!body.companyId || !body.itemName) {
    return res
      .status(400)
      .json({ msg: "Company ID and Item Name required." });
  }

  try {
    const config = getDBConfig(body.companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const inventoryFields = [
      "itemName","printName","groupId","unitId","reportUnitId","tariffClassId",
      "hsnCode","salePrice","purchasePrice","maxRp","cessCalId","cessRate",
      "adlCessRate","addtUnitId","rateCalcTypeId","conFactor","isService",
      "itemEnabled","localPurPostingAccId","localPurTaxClassId",
      "localSalePostingAccId","localSaleTaxClassId","centralPurPostingAccId",
      "centralPurTaxClassId","centralSalePostingAccId","centralSaleTaxClassId",
      "importPostingAccId","importTaxClassId","exportPostingAccId","exportTaxClassId"
    ];

    inventoryFields.forEach(f => request.input(f, body[f] ?? null));

    const insertItemQuery = `
      INSERT INTO tbInventoryItems (${inventoryFields.join(",")})
      VALUES (${inventoryFields.map(f => "@" + f).join(",")});
      SELECT SCOPE_IDENTITY() AS itemId;
    `;

    const result = await request.query(insertItemQuery);
    const newItemId = result.recordset[0].itemId;

    if (Array.isArray(body.taxHistory)) {
      for (const tax of body.taxHistory) {
        const taxReq = pool.request();
        taxReq.input("itemId", sql.Int, newItemId);
        taxReq.input("lastChangeDate", sql.DateTime, new Date());
        taxReq.input("lSaleTaxClassId", sql.Int, tax.lSaleTaxClassId);
        taxReq.input("lPurcaseTaxClassId", sql.Int, tax.lPurcaseTaxClassId);
        taxReq.input("cSaleTaxClassId", sql.Int, tax.cSaleTaxClassId);
        taxReq.input("cPurcahseTaxClassId", sql.Int, tax.cPurcahseTaxClassId);
        taxReq.input("exSaleTaxClassId", sql.Int, tax.exSaleTaxClassId);
        taxReq.input("exPurcahseTaxClassId", sql.Int, tax.exPurcahseTaxClassId);
        taxReq.input("cessCalId", sql.Int, tax.cessCalId);
        taxReq.input("cessRate", sql.Decimal(10,2), tax.cessRate);
        taxReq.input("adlCessRate", sql.Decimal(10,2), tax.adlCessRate);

        await taxReq.query(`
          INSERT INTO tbItemTaxHistory
          (ItemID, LastChangeDate, LSaleTaxClassID, LPurcaseTaxClassID,
           CSaleTaxClassID, CPurcahseTaxClassID, ExSaleTaxClassID,
           ExPurcahseTaxClassID, cessCalId, cessRate, adlCessRate)
          VALUES
          (@itemId, @lastChangeDate, @lSaleTaxClassId, @lPurcaseTaxClassId,
           @cSaleTaxClassId, @cPurcahseTaxClassId, @exSaleTaxClassId,
           @exPurcahseTaxClassId, @cessCalId, @cessRate, @adlCessRate)
        `);
      }
    }

    res.status(201).json({
      msg: "Item saved successfully with tax history.",
      itemId: newItemId,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while saving item.",
      error: err.message,
    });
  }
});

router.put("/update", async (req, res) => {
  const body = req.body;

  if (!body.companyId || !body.itemId || !body.itemName) {
    return res.status(400).json({
      msg: "Company ID, Item ID and Item Name are required.",
    });
  }

  try {
    const pool = await sql.connect(getDBConfig(body.companyId));
    const request = pool.request();

    const inventoryFields = [
      "itemName","printName","groupId","unitId","reportUnitId","tariffClassId",
      "hsnCode","salePrice","purchasePrice","maxRp","cessCalId","cessRate",
      "adlCessRate","addtUnitId","rateCalcTypeId","conFactor","isService",
      "itemEnabled","localPurPostingAccId","localPurTaxClassId",
      "localSalePostingAccId","localSaleTaxClassId","centralPurPostingAccId",
      "centralPurTaxClassId","centralSalePostingAccId","centralSaleTaxClassId",
      "importPostingAccId","importTaxClassId","exportPostingAccId","exportTaxClassId"
    ];

    request.input("itemId", sql.Int, body.itemId);
    inventoryFields.forEach(f => request.input(f, body[f] ?? null));

    await request.query(`
      UPDATE tbInventoryItems
      SET ${inventoryFields.map(f => `${f}=@${f}`).join(", ")}
      WHERE itemId=@itemId
    `);

    res.json({
      msg: "Item updated successfully.",
      itemId: body.itemId,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while updating item.",
      error: err.message,
    });
  }
});

router.delete("/delete", async (req, res) => {
  const { companyId, itemId } = req.query;

  if (!companyId || !itemId)
    return res.status(400).json({ msg: "companyId & itemId required" });

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const transaction = new sql.Transaction(pool);

    await transaction.begin();
    try {
      const r = new sql.Request(transaction);
      r.input("itemId", sql.Int, itemId);

      await r.query("DELETE FROM tbItemTaxHistory WHERE itemId=@itemId");
      await r.query("DELETE FROM tbInventoryItems WHERE itemId=@itemId");

      await transaction.commit();
      res.json({ msg: "Item deleted successfully" });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    res.status(500).json({ msg: "Delete failed", error: err.message });
  }
});

router.get("/get", async (req, res) => {
  const { companyId, itemId } = req.query;

  if (!companyId || !itemId)
    return res.status(400).json({ msg: "companyId & itemId required" });

  try {
    const pool = await sql.connect(getDBConfig(companyId));

    const result = await pool
      .request()
      .input("itemId", sql.Int, itemId)
      .query(`
        SELECT I.*, T.*
        FROM tbInventoryItems I
        LEFT JOIN tbItemTaxHistory T ON I.itemId=T.itemId
        WHERE I.itemId=@itemId
      `);

    res.json({ msg: "Item fetched", data: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ msg: "Fetch failed", error: err.message });
  }
});

router.get("/getAll", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId)
    return res.status(400).json({ msg: "companyId required" });

  try {
    const pool = await sql.connect(getDBConfig(companyId));

    const result = await pool.request().query(`
      SELECT I.*, T.*
      FROM tbInventoryItems I
      LEFT JOIN tbItemTaxHistory T ON I.itemId=T.itemId
    `);

    res.json({ msg: "All items fetched", data: result.recordset });
  } catch (err) {
    res.status(500).json({ msg: "Fetch failed", error: err.message });
  }
});

module.exports = router;
