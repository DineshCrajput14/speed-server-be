const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const companyRoutes = require("./routes/companyRoutes");
const cityRoutes = require("./routes/cityRoutes");
const castRoutes = require("./routes/castRoutes");
const ledgerRoutes = require("./routes/ledgerRoutes");
const ledgerGroupRoutes = require("./routes/ledgerGroupRoutes");
const inventoryRoutes =require("./routes/inventoryRoutes");
const inventoryItemRoutes =require("./routes/inventoryItemsRoutes");
const inventorygroupRoutes =require("./routes/inventorygroupRoutes");
const miscRoutes = require("./routes/miscRoutes");
const vouchers = require("./routes/voucherRoutes");
const voucherSeries = require("./routes/voucherSeriesRoutes");
const reports = require("./routes/reportRoutes");
const tariffClasses= require("./routes/tariffRoutes")

const app = express();
app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api", companyRoutes);
app.use("/api/city", cityRoutes);
app.use("/api/cast", castRoutes);
app.use("/api/ledger", ledgerRoutes);
app.use("/api/ledgerGroup", ledgerGroupRoutes);
app.use("/api/TariffClasses", tariffClasses);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/inventoryItems", inventoryItemRoutes);
app.use("/api/inventorygroup", inventorygroupRoutes);
app.use("/api/misc", miscRoutes);
app.use("/api/vouchers", vouchers);
app.use("/api/voucherSeries", voucherSeries);
app.use("/api/reports", reports);

app.get("/test", (req, res) => {
  res.send("Main Server Route");
});

app.use("/auth", (req, res, next) => {
  console.log("Auth middleware hit:", req.method, req.originalUrl);
  next();
});

app.use("/auth", authRoutes);
module.exports = app;
