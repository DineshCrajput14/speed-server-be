const express = require("express");
const { getDBConfig, sql } = require("../connection");

const router = express.Router();

router.post("/save", async (req, res) => {
  const { companyId, voucherId, Voucher: voucher, details } = req.body;

  if (!companyId || !voucher || !details || !Array.isArray(details)) {
    return res.status(400).json({
      msg: "Company ID, Voucher, and Details are required.",
    });
  }

  const localDate = new Date(req.body.Voucher.voucherDate);
  localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());

  const localDate1 = new Date(req.body.Voucher.newDate);
  localDate1.setMinutes(
    localDate1.getMinutes() - localDate1.getTimezoneOffset()
  );

  let transaction;
  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    transaction = new sql.Transaction(pool);
    await transaction.begin();

    let voucherIdResult = voucherId;
    const request = new sql.Request(transaction);

    if (voucherId === 0) {
      const insertVoucher = await request
        .input("seriesId", sql.Int, voucher.seriesId)
        .input("voucherNo", sql.NVarChar(255), voucher.voucherNo)
        .input("voucherDate", sql.DateTime, localDate)
        .input("voucherTypeId", sql.Int, voucher.voucherTypeId)
        .input("posted", sql.Bit, voucher.posted)
        .input("deleted", sql.Bit, voucher.deleted)
        .input("narration1", sql.NVarChar(255), voucher.narration1)
        .input("narration2", sql.NVarChar(255), voucher.narration2)
        .input("salesmanId", sql.Int, voucher.salesmanId)
        .input("auditTypeId", sql.Int, voucher.auditTypeId)
        .input("newUserId", sql.Int, voucher.newUserId)
        .input("newDate", sql.DateTime, localDate1)
        .input("editUserId", sql.Int, voucher.editUserId)
        .input("editDate", sql.DateTime, voucher.editDate)
        .input("brokerId", sql.Int, voucher.brokerId)
        .input("voucherNoNum", sql.Int, voucher.voucherNoNum)
        .input("deleteUserId", sql.Int, voucher.deleteUserId)
        .input("deleteDate", sql.DateTime, voucher.deleteDate)
        .input("newAmount", sql.Float, voucher.newAmount)
        .input("oldAmount", sql.Float, voucher.oldAmount)
        .input("gstNatureId", sql.Int, voucher.gstNatureId)
        .input("vchecked", sql.Bit, voucher.vchecked)
        .query(`INSERT INTO tbVouchers (
          SeriesId, VoucherNo, VoucherDate, VoucherTypeID, Posted, Deleted,
          Narration1, Narration2, SalesmanID, AuditTypeID, NewUserID, NewDate,
          EditUserID, EditDate, BrokerID, VoucherNoNum, DeleteUserID, DeleteDate,
          NewAmount, OldAmount, GSTNatureID, Vchecked
        ) 
        OUTPUT INSERTED.VoucherID 
        VALUES (
          @seriesId, @voucherNo, @voucherDate, @voucherTypeId, @posted, @deleted,
          @narration1, @narration2, @salesmanId, @auditTypeId, @newUserId, @newDate,
          @editUserId, @editDate, @brokerId, @voucherNoNum, @deleteUserId, @deleteDate,
          @newAmount, @oldAmount, @gstNatureId, @vchecked
        )`);

      voucherIdResult = insertVoucher.recordset[0].VoucherID;
      console.log("Inserted VoucherID:", voucherIdResult);
    } else {
      voucherIdResult = voucherId;

      await new sql.Request(transaction)
        .input("voucherId", sql.Int, voucherId)
        .input("seriesId", sql.Int, voucher.seriesId)
        .input("voucherNo", sql.NVarChar(255), voucher.voucherNo)
        .input("voucherDate", sql.DateTime, localDate)
        .input("voucherTypeId", sql.Int, voucher.voucherTypeId)
        .input("posted", sql.Bit, voucher.posted)
        .input("deleted", sql.Bit, voucher.deleted)
        .input("narration1", sql.NVarChar(255), voucher.narration1)
        .input("narration2", sql.NVarChar(255), voucher.narration2)
        .input("salesmanId", sql.Int, voucher.salesmanId)
        .input("auditTypeId", sql.Int, voucher.auditTypeId)
        .input("newUserId", sql.Int, voucher.newUserId)
        .input("newDate", sql.DateTime, localDate1)
        .input("editUserId", sql.Int, voucher.editUserId)
        .input("editDate", sql.DateTime, voucher.editDate)
        .input("brokerId", sql.Int, voucher.brokerId)
        .input("voucherNoNum", sql.Int, voucher.voucherNoNum)
        .input("deleteUserId", sql.Int, voucher.deleteUserId)
        .input("deleteDate", sql.DateTime, voucher.deleteDate)
        .input("newAmount", sql.Float, voucher.newAmount)
        .input("oldAmount", sql.Float, voucher.oldAmount)
        .input("gstNatureId", sql.Int, voucher.gstNatureId)
        .input("vchecked", sql.Bit, voucher.vchecked)
        .query(`UPDATE tbVouchers SET
          SeriesID=@seriesId, VoucherNo=@voucherNo, VoucherDate=@voucherDate,
          VoucherTypeID=@voucherTypeId, Posted=@posted, Deleted=@deleted,
          Narration1=@narration1, Narration2=@narration2, SalesmanID=@salesmanId,
          AuditTypeID=@auditTypeId, NewUserID=@newUserId, NewDate=@newDate,
          EditUserID=@editUserId, EditDate=@editDate, BrokerID=@brokerId,
          VoucherNoNum=@voucherNoNum, DeleteUserID=@deleteUserId, DeleteDate=@deleteDate,
          NewAmount=@newAmount, OldAmount=@oldAmount, GSTNatureID=@gstNatureId,
          Vchecked=@vchecked
        WHERE VoucherID = @voucherId`);

      await new sql.Request(transaction)
        .input("voucherId", sql.Int, voucherId)
        .query(`DELETE FROM tbVoucherDetail WHERE VoucherId = @voucherId`);
    }

    for (const d of details) {
      await new sql.Request(transaction)
        .input("voucherId", sql.Int, voucherIdResult)
        .input("ledgerNo", sql.Int, d.ledgerNo)
        .input("ledgerId", sql.Int, d.ledgerId)
        .input("amount", sql.Float, d.amount)
        .input("acctType", sql.Int, d.acctType)
        .input("shNarration", sql.NVarChar(255), d.shNarration)
        .input("trnTypeId", sql.Int, d.trnTypeId)
        .query(`INSERT INTO tbVoucherDetail (
          VoucherId, LedgerNo, LedgerId, Amount, AcctType, ShNarration, TrnTypeId
        ) VALUES (
          @voucherId, @ledgerNo, @ledgerId, @amount, @acctType, @shNarration, @trnTypeId
        )`);
    }

    await transaction.commit();
    res
      .status(200)
      .json({ msg: "Voucher saved successfully.", VoucherId: voucherIdResult });
  } catch (err) {
    if (transaction) await transaction.rollback();
    console.error("Error saving voucher:", err);
    res.status(500).json({ msg: "Error saving voucher.", error: err.message });
  }
});

router.get("/getAll", async (req, res) => {
  const {
    companyId,
    voucherTypeId,
    fromDate: rawFromDate,
    toDate: rawToDate,
    voucherNo,
    seriesId,
  } = req.query;
  if (!companyId) {
    return res.status(400).json({ msg: "Company ID is required." });
  }

  const fromDate = rawFromDate
    ? new Date(
        Number(rawFromDate.substring(0, 4)),
        Number(rawFromDate.substring(5, 7)) - 1,
        Number(rawFromDate.substring(8, 10))
      )
    : null;

  const toDate = rawToDate
    ? new Date(
        Number(rawToDate.substring(0, 4)),
        Number(rawToDate.substring(5, 7)) - 1,
        Number(rawToDate.substring(8, 10)),
        23,
        59,
        59
      )
    : null;

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    let query = `SELECT * FROM tbVouchers WHERE 1=1`;

    if (voucherTypeId && voucherTypeId != "0") {
      query += ` AND VoucherTypeID = @voucherTypeId`;
      request.input("voucherTypeId", sql.Int, parseInt(voucherTypeId));
    }

    if (voucherNo && voucherNo.trim() !== "") {
      query += ` AND VoucherNo LIKE @voucherNo`;
      request.input("voucherNo", sql.VarChar, `%${voucherNo}%`);
    }

    if (seriesId && seriesId != "0") {
      query += ` AND SeriesID = @seriesId`;
      request.input("seriesId", sql.Int, parseInt(seriesId));
    }

    if (fromDate && toDate) {
      query += ` AND VoucherDate BETWEEN @fromDate AND @toDate`;
      request.input("fromDate", sql.DateTime, fromDate);
      request.input("toDate", sql.DateTime, toDate);
    }

    query += ` ORDER BY VoucherDate DESC`;

    const result = await request.query(query);
    res.json({
      msg: "Vouchers fetched successfully.",
      Vouchers: result.recordset,
    });
  } catch (err) {
    console.error("Error fetching vouchers:", err);
    res.status(500).json({
      msg: "Database query failed while fetching vouchers.",
      error: err.message,
    });
  }
});

router.delete("/delete", async (req, res) => {
  const { companyId, voucherId } = req.query;
  if (!companyId || !voucherId) {
    return res
      .status(400)
      .json({ msg: "Company ID and Voucher ID are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();
    request.input("voucherId", sql.Int, voucherId);

    const check = await request.query(
      `SELECT * FROM tbVouchers WHERE VoucherID = @voucherId`
    );
    if (check.recordset.length === 0) {
      return res.status(404).json({ msg: "Voucher not found." });
    }

    await request.query(
      `DELETE FROM tbVoucherDetail WHERE VoucherId = @voucherId`
    );
    await request.query(`DELETE FROM tbVouchers WHERE VoucherId = @voucherId`);

    res.json({ msg: "Voucher and its details deleted successfully." });
  } catch (err) {
    console.error("Error deleting voucher:", err);
    res.status(500).json({
      msg: "Database query failed while deleting voucher.",
      error: err.message,
    });
  }
});

router.get("/getVoucherDetails", async (req, res) => {
  const { companyId, voucherId } = req.query;
  if (!companyId || !voucherId) {
    return res
      .status(400)
      .json({ msg: "Company Id and VoucherId are required." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);

    const voucherResult = await pool
      .request()
      .input("voucherId", sql.Int, voucherId)
      .query(`SELECT * FROM tbVouchers WHERE VoucherId = @voucherId`);

    if (voucherResult.recordset.length === 0) {
      return res.status(404).json({ msg: "Voucher not found." });
    }

    const voucher = voucherResult.recordset[0];

    const detailsResult = await pool
      .request()
      .input("voucherId", sql.Int, voucherId)
      .query(`SELECT d.VoucherDetailId, d.VoucherId, d.amount, d.acctType, d.shNarration, l.ledgerName
              FROM tbVoucherDetail d
              INNER JOIN tbLedgers l ON d.ledgerId = l.LedgerId
              WHERE d.VoucherId = @voucherId`);

    const details = detailsResult.recordset;

    res.status(200).json({
      msg: "Voucher and details fetched successfully.",
      voucher: voucher,
      details: details,
    });
  } catch (err) {
    console.error("Error fetching voucher:", err);
    res
      .status(500)
      .json({ msg: "Error fetching voucher.", error: err.message });
  }
});

module.exports = router;
