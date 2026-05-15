const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const { checkRole } = require("../services/checkRole");

const router = express.Router();

router.post("/save", async (req, res) => {
  const {
    companyId,
    ledgerName,
    printName,
    parentId,
    ledgerStatusId,
    gstno,
    address1,
    address2,
    address3,
    contactPersonName,
    city,
    district,
    state,
    mobile,
    phone,
    email,
    tin,
    pan,
    transactionModeId,
    saccode,
    adharCardNo,
    ifscCode,
    modeId,
    disabled,
    bankAcctNo,
    accountBranch,
    protected,
    openingAmt,
    bankName,
  } = req.body;

  if (!companyId || !ledgerName) {
    return res
      .status(400)
      .json({ msg: "Company ID and Ledger Name are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("ledgerName", sql.VarChar, ledgerName);
    request.input("printName", sql.VarChar, printName);
    request.input("parentId", sql.Int, parentId || null);
    request.input("ledgerStatusId", sql.Int, ledgerStatusId);
    request.input("gstno", sql.VarChar, gstno);
    request.input("address1", sql.VarChar, address1);
    request.input("address2", sql.VarChar, address2);
    request.input("address3", sql.VarChar, address3);
    request.input("contactPersonName", sql.VarChar, contactPersonName);
    request.input("city", sql.VarChar, city);
    request.input("district", sql.VarChar, district);
    request.input("state", sql.VarChar, state);
    request.input("mobile", sql.VarChar, mobile);
    request.input("phone", sql.VarChar, phone);
    request.input("email", sql.VarChar, email);
    request.input("tin", sql.VarChar, tin);
    request.input("pan", sql.VarChar, pan);
    request.input("transactionModeId", sql.Int, transactionModeId);
    request.input("saccode", sql.VarChar, saccode);
    request.input("adharCardNo", sql.VarChar, adharCardNo);
    request.input("ifsccode", sql.VarChar, ifscCode);
    request.input("modeId", sql.Int, modeId);
    request.input("disabled", sql.Bit, disabled);
    request.input("bankAcctNo", sql.VarChar, bankAcctNo);
    request.input("accountBranch", sql.VarChar, accountBranch);
    request.input("protected", sql.Bit, protected);
    request.input("openingAmt", sql.Decimal(18, 2), openingAmt);
    request.input("bankName", sql.VarChar, bankName);

    const query = `
      INSERT INTO tbLedgers (
        ledgerName, printName, parentId, ledgerStatusId, gstno,
        address1, address2, address3, contactPersonName, city, district, state, mobile,
        phone, email, tin, pan, transactionModeId, saccode, adharCardNo, ifsccode,
        modeId, disabled, bankAcctNo, accountBranch, protected, openingAmt,bankName
      )
      VALUES (
        @ledgerName, @printName, @parentId, @ledgerStatusId, @gstno,
        @address1, @address2, @address3, @contactPersonName, @city, @district, @state, @mobile,
        @phone, @email, @tin, @pan, @transactionModeId, @saccode, @adharCardNo, @ifsccode,
        @modeId, @disabled, @bankAcctNo, @accountBranch, @protected, @openingAmt,@bankName
      )
    `;

    await request.query(query);
    res.status(201).json({ msg: "Ledger saved successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while adding ledger.",
      error: err.message,
    });
  }
});

router.get("/getledgerDeatail", async (req, res) => {
  const { companyId, ledgerId } = req.query;

  if (!companyId || !ledgerId) {
    return res
      .status(400)
      .json({ msg: "Company ID and Ledger ID are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);

    const result = await pool
      .request()
      .input("ledgerId", sql.Int, ledgerId)
      .query(`SELECT * FROM tbLedgers WHERE LedgerId = @ledgerId`);

    if (result.recordset.length === 0) {
      return res.status(404).json({ msg: "Ledger not found." });
    }

    return res.json({
      msg: "Ledger fetched successfully.",
      ledger: result.recordset[0],
    });
  } catch (err) {
    console.error("Error fetching ledger detail:", err);
    return res.status(500).json({
      msg: "Database query failed while fetching ledger detail.",
      error: err.message,
    });
  }
});

router.get("/getAll", async (req, res) => {
  const { companyId } = req.query;

  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    const query = `
      SELECT l.ledgerId, l.ledgerName, l.address1, l.ledgerStatusId, l.gstno, l.city, l.openingAmt, 
             l.modeId, l.enabled, l.parentId, l.printName, l.address2, l.address3, l.contactPersonName, 
             l.state, l.district, l.mobile, l.phone, l.email, l.tin, l.pan, l.transactionModeId, 
             l.saccode, l.adharCardNo, l.ifsccode, l.disabled, l.protected, l.bankAcctNo, l.accountBranch, 
             g.groupName,l.bankName
      FROM tbLedgers l
      INNER JOIN tbLedgerGroups g ON l.parentId = g.groupId
      ORDER BY l.ledgerName DESC
    `;

    const result = await request.query(query);

    res.json({
      msg: "Ledgers fetched successfully.",
      Ledgers: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching Ledgers.",
      error: err.message,
    });
  }
});

router.put("/update", async (req, res) => {
  const {
    companyId,
    ledgerId,
    ledgerName,
    printName,
    parentId,
    ledgerStatusId,
    gstno,
    address1,
    address2,
    address3,
    contactPersonName,
    city,
    district,
    state,
    mobile,
    phone,
    email,
    tin,
    pan,
    modeId,
    disabled,
    transactionModeId,
    saccode,
    adharCardNo,
    ifscCode,
    protected,
    bankAcctNo,
    accountBranch,
    openingAmt,
    bankName,
  } = req.body;

  if (!companyId || !ledgerId || !ledgerName) {
    return res
      .status(400)
      .json({ msg: "Company ID, Ledger ID, and Ledger Name are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("ledgerId", sql.Int, ledgerId);
    request.input("ledgerName", sql.VarChar, ledgerName);
    request.input("printName", sql.VarChar, printName);
    request.input("parentId", sql.Int, parentId);
    request.input("ledgerStatusId", sql.Int, ledgerStatusId);
    request.input("gstno", sql.VarChar, gstno);
    request.input("address1", sql.VarChar, address1);
    request.input("address2", sql.VarChar, address2);
    request.input("address3", sql.VarChar, address3);
    request.input("contactPersonName", sql.VarChar, contactPersonName);
    request.input("city", sql.VarChar, city);
    request.input("district", sql.VarChar, district);
    request.input("state", sql.VarChar, state);
    request.input("mobile", sql.VarChar, mobile);
    request.input("phone", sql.VarChar, phone);
    request.input("email", sql.VarChar, email);
    request.input("tin", sql.VarChar, tin);
    request.input("pan", sql.VarChar, pan);
    request.input("transactionModeId", sql.Int, transactionModeId);
    request.input("saccode", sql.VarChar, saccode);
    request.input("adharCardNo", sql.VarChar, adharCardNo);
    request.input("ifscCode", sql.VarChar, ifscCode);
    request.input("modeId", sql.Int, modeId);
    request.input("disabled", sql.Bit, disabled);
    request.input("bankAcctNo", sql.VarChar, bankAcctNo);
    request.input("accountBranch", sql.VarChar, accountBranch);
    request.input("protected", sql.Bit, protected);
    request.input("openingAmt", sql.Decimal(18, 2), openingAmt);
    request.input("bankName", sql.VarChar, bankName);

    const checkQuery = `SELECT * FROM tbLedgers WHERE LedgerID = @ledgerId`;
    const ledgerResult = await request.query(checkQuery);

    if (ledgerResult.recordset.length === 0) {
      return res.status(404).json({ msg: "Ledger not found." });
    }

    const updateQuery = `
      UPDATE tbLedgers SET
        ledgerName = @ledgerName,
        printName = @printName,
        parentId = @parentId,
        ledgerStatusId = @ledgerStatusId,
        gstno = @gstno,
        address1 = @address1,
        address2 = @address2,
        address3 = @address3,
        contactPersonName = @contactPersonName,
        city = @city,
        district = @district,
        state = @state,
        mobile = @mobile,
        phone = @phone,
        email = @email,
        tin = @tin,
        pan = @pan,
        transactionModeId = @transactionModeId,
        saccode = @saccode,
        adharCardNo = @adharCardNo,
        ifscCode = @ifscCode,
        modeId = @modeId,
        disabled = @disabled,
        bankAcctNo = @bankAcctNo,
        accountBranch = @accountBranch,
        protected = @protected,
        openingAmt = @openingAmt,
        bankName=@bankName
      WHERE ledgerId = @ledgerId
    `;

    const updateResult = await request.query(updateQuery);

    res.json({
      msg: "Ledger updated successfully.",
      affectedRows: updateResult.rowsAffected,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while updating Ledger.",
      error: err.message,
    });
  }
});

router.delete("/delete", async (req, res) => {
  const { companyId, ledgerId } = req.body;

  if (!companyId || !ledgerId) {
    return res
      .status(400)
      .json({ msg: "Company ID and Ledger ID are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("ledgerId", sql.Int, ledgerId);

    const checkQuery = `SELECT * FROM tbLedgers WHERE LedgerId = @ledgerId`;
    const result = await request.query(checkQuery);

    if (result.recordset.length === 0) {
      return res.status(404).json({ msg: "Ledger not found." });
    }

    const deleteQuery = `DELETE FROM tbLedgers WHERE LedgerId = @ledgerId`;
    const deleteResult = await request.query(deleteQuery);

    res.json({
      msg: "Ledger deleted successfully.",
      affectedRows: deleteResult.rowsAffected,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while deleting Ledger.",
      error: err.message,
    });
  }
});

router.get("/loadLedgers", async (req, res) => {
  const { companyId, voucherTypeId, mode } = req.query;

  if (!companyId || !voucherTypeId || !mode) {
    return res
      .status(400)
      .json({ msg: "companyId, voucherTypeId, and mode are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);

    const includeList = await getIncludeLGroupInVoucher(
      pool,
      voucherTypeId,
      mode
    );
    const excludeList = await getExcludeLGroupInVoucher(voucherTypeId, mode);

    const query = `
      SELECT l.ledgerId, l.ledgerName, g.groupName
      FROM tbLedgers l
      INNER JOIN tbLedgerGroups g ON l.parentId = g.groupId
      WHERE l.ParentId IN (${includeList})
        AND l.ParentId NOT IN (-1, ${excludeList})
        AND l.disabled = 0
      ORDER BY l.ledgerName
    `;

    const result = await pool.request().query(query);
    res.json(result.recordset);
  } catch (err) {
    res.status(500).json({ msg: "Error fetching ledgers", error: err.message });
  }
});

async function getIncludeLGroupInVoucher(pool, voucherTypeId, mode) {
  try {
    const result = await pool
      .request()
      .input("voucherTypeId", sql.Int, voucherTypeId)
      .input("mode", sql.Int, mode).query(`
        SELECT ledgerGroupId
        FROM tbVoucherLedgers
        WHERE voucherId = @voucherTypeId AND acctSide = @mode
      `);

    let includeLGroupIdList = result.recordset
      .map((row) => row.ledgerGroupId)
      .join(",");

    if (!includeLGroupIdList) {
      includeLGroupIdList = "-1";
    }

    const fullList = await getChildrenLedgerGroups(pool, includeLGroupIdList);

    return fullList || "-1";
  } catch (err) {
    return "-1";
  }
}

async function getChildrenLedgerGroups(pool, groupList) {
  const visited = new Set();
  const groupListStr = (groupList || "").toString();

  const queue = groupListStr
    .split(",")
    .map((g) => g.trim())
    .filter(Boolean);

  while (queue.length > 0) {
    const currentId = queue.shift();
    if (!visited.has(currentId)) {
      visited.add(currentId);

      const result = await pool
        .request()
        .input("parentId", sql.Int, parseInt(currentId)).query(`
          SELECT groupId
          FROM tbLedgerGroups
          WHERE ParentId = @parentId
        `);

      for (const row of result.recordset) {
        const childId = row.groupId?.toString();
        if (childId && !visited.has(childId)) {
          queue.push(childId);
        }
      }
    }
  }

  return Array.from(visited).join(",");
}

async function getExcludeLGroupInVoucher(voucherTypeId, mode) {
  if (voucherTypeId === 1 && mode === 1) {
    return "11";
  } else if (voucherTypeId === 2 && mode === 2) {
    return "11";
  } else if (voucherTypeId === 3) {
    return "-1";
  } else {
    return "-1";
  }
}

module.exports = router;
