const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const router = express.Router();

router.use(authenticateToken);

router.post("/saveVoucherSeries", async (req, res) => {
  const {
    companyId,
    voucherSeriesId,
    vSName,
    voucherTypeId,
    numberingTypeId,
    vPrefix,
    vSuffix,
    vStart,
    reNumberingId,
    activeSeries,
  } = req.body;

  if (!companyId || !vSName || !voucherTypeId) {
    return res.status(400).json({
      msg: "Company ID, Series Name, VoucherTypeID are required.",
    });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    if (!voucherSeriesId || voucherSeriesId === 0) {
      // INSERT
      await request
        .input("vSName", sql.NVarChar(255), vSName)
        .input("voucherTypeId", sql.Int, voucherTypeId)
        .input("numberingTypeId", sql.Int, numberingTypeId)
        .input("vPrefix", sql.NVarChar(50), vPrefix || "")
        .input("vSuffix", sql.NVarChar(50), vSuffix || "")
        .input("vStart", sql.Int, vStart || 1)
        .input("reNumberingId", sql.Int, reNumberingId || 0)
        .input("activeSeries", sql.Bit, activeSeries ?? 1)
        .query(`
          INSERT INTO tbVoucherSeries
          (vSName, voucherTypeId, numberingTypeId, vPrefix, vSuffix, vStart, reNumberingId, activeSeries)
          VALUES
          (@vSName, @voucherTypeId, @numberingTypeId, @vPrefix, @vSuffix, @vStart, @reNumberingId, @activeSeries)
        `);
    } else {
      // UPDATE
      await request
        .input("voucherSeriesId", sql.Int, voucherSeriesId)
        .input("vSName", sql.NVarChar(255), vSName)
        .input("voucherTypeId", sql.Int, voucherTypeId)
        .input("numberingTypeId", sql.Int, numberingTypeId)
        .input("vPrefix", sql.NVarChar(50), vPrefix || "")
        .input("vSuffix", sql.NVarChar(50), vSuffix || "")
        .input("vStart", sql.Int, vStart || 1)
        .input("reNumberingId", sql.Int, reNumberingId || 0)
        .input("activeSeries", sql.Bit, activeSeries ?? 1)
        .query(`
          UPDATE tbVoucherSeries
          SET vSName=@vSName,
              voucherTypeId=@voucherTypeId,
              numberingTypeId=@numberingTypeId,
              vPrefix=@vPrefix,
              vSuffix=@vSuffix,
              vStart=@vStart,
              reNumberingId=@reNumberingId,
              activeSeries=@activeSeries
          WHERE voucherSeriesId=@voucherSeriesId
        `);
    }

    res.json({ msg: "Voucher series saved successfully." });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while saving Voucher Series.",
      error: err.message,
    });
  }
});

router.get("/getvoucherLoadSeries", async (req, res) => {
  const { companyId, voucherTypeId } = req.query;

  if (!companyId || !voucherTypeId) {
    return res
      .status(400)
      .json({ msg: "CompanyId and VoucherTypeId are required." });
  }

  try {
    const pool = await sql.connect(getDBConfig(companyId));
    const request = pool.request();

    request.input("voucherTypeId", sql.Int, voucherTypeId);

    const result = await request.query(`
      SELECT vSName, voucherSeriesId
      FROM tbVoucherSeries
      WHERE voucherTypeId = @voucherTypeId
    `);

    res.json({
      msg: "Series fetched successfully.",
      series: result.recordset,
    });
  } catch (err) {
    res.status(500).json({
      msg: "Database query failed while fetching series.",
      error: err.message,
    });
  }
});

module.exports = router;
