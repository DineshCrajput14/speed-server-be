const express = require("express");
const { getDBConfig, sql } = require("../connection");
const { authenticateToken } = require("../services/authentication");
const { checkRole } = require("../services/checkRole");
const router = express.Router();

router.get("/ledger-report", async (req, res) => {
  const {
    companyId,
    ledgerId,
    fromDt,
    toDt,
    start = 0,
    maxrows = 0,
    sort = "Id",
    filter = "",
  } = req.query;

  if (!companyId || !ledgerId || !fromDt || !toDt) {
    return res.status(400).json({ msg: "Required query params are missing." });
  }

  try {
    const config = getDBConfig(companyId);
    const pool = await sql.connect(config);
    const request = pool.request();

    request.input("start", sql.Int, start);
    request.input("maxrows", sql.Int, maxrows);
    request.input("sort", sql.VarChar, sort);
    request.input("filter", sql.VarChar, filter);
    request.input("employeeId", sql.Int, 0);
    request.input("ledgerId", sql.Int, ledgerId);
    request.input("showDetEntry", sql.Bit, 1);
    request.input("showItemDetail", sql.Bit, 0);
    request.input("showPartyName", sql.Bit, 0);
    request.input("showInvoiceNarr", sql.Bit, 1);
    request.input("cityId", sql.Int, 0);
    request.input("fromDt", sql.DateTime, new Date(fromDt));
    request.input("toDt", sql.DateTime, new Date(toDt));

    const result = await request.execute("GetAccountLedgerDetailList");

    res.json({
      msg: "Ledger report fetched successfully.",
      data: result.recordsets,
    });
  } catch (err) {
    console.error("Ledger report fetch error:", err);
    res.status(500).json({ msg: "Failed to fetch report", error: err.message });
  }
});

module.exports = router;
