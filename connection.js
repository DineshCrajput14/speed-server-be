require("dotenv").config();

const sql = require("mssql");
const mysql = require("mysql2/promise");

const isMySQL = process.env.DB_TYPE === "mysql";

console.log("========== DB ENV ==========");
console.log("DB_TYPE =", process.env.DB_TYPE);
console.log("MSSQL_SERVER =", process.env.MSSQL_SERVER);
console.log("MSSQL_PORT =", process.env.MSSQL_PORT);
console.log("MSSQL_USER =", process.env.MSSQL_USER);
console.log("DB_DATABASE =", process.env.DB_DATABASE);
console.log("============================");

let poolPromise;
let mysqlDefaultPool = null;

if (isMySQL) {

  mysqlDefaultPool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.DB_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
  });

  poolPromise = (async () => {
    const conn = await mysqlDefaultPool.getConnection();
    await conn.ping();
    conn.release();

    console.log(
      `Connected to MySQL database: ${process.env.DB_DATABASE}`
    );

    return mysqlDefaultPool;
  })();

} else {

  console.log({
    server: process.env.MSSQL_SERVER,
    port: process.env.MSSQL_PORT,
    user: process.env.MSSQL_USER,
    db: process.env.DB_DATABASE,
  });

  const sqlConfig = {
    user: process.env.MSSQL_USER,
    password: process.env.MSSQL_PASSWORD,
    server: process.env.MSSQL_SERVER,
    port: Number(process.env.MSSQL_PORT),

    database: process.env.DB_DATABASE,

    options: {
      encrypt: process.env.MSSQL_ENCRYPT === "true",
      trustServerCertificate:
        process.env.MSSQL_TRUST_CERT === "true",
    },
  };

  poolPromise = new sql.ConnectionPool(sqlConfig)
    .connect()
    .then((pool) => {

      console.log(
        `Connected to SQL Server database: ${process.env.DB_DATABASE}`
      );

      return pool;

    })
    .catch((err) => {

      console.error(
        "Database connection failed:",
        err.message
      );

      process.exit(1);
    });
}


// --------------------------------------
// COMPANY DATABASE POOLS
// --------------------------------------

const pools = new Map();


const getDBConfig = (companyId) => {
  const dbName = `Comp${companyId}`;

  if (isMySQL) {
    return {
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
    };
  }

  return {
    user: process.env.MSSQL_USER,
    password: process.env.MSSQL_PASSWORD,
    server: process.env.MSSQL_SERVER,
    port: Number(process.env.MSSQL_PORT),
    database: dbName,

    options: {
      encrypt: false,
      trustServerCertificate: true,
    },
  };
};

async function getCompanyPool(companyId) {

  if (!companyId) {
    throw new Error("Company ID is required.");
  }

  const dbName = `Comp${companyId}`;
  const key = `${process.env.DB_TYPE}-${dbName}`;

  if (pools.has(key)) {
    return pools.get(key);
  }

  let pool;

  if (isMySQL) {

    const config = getDBConfig(companyId);

    pool = mysql.createPool(config);

    const conn = await pool.getConnection();

    await conn.ping();

    conn.release();

  } else {

    pool = new sql.ConnectionPool(
      getDBConfig(companyId)
    );

    await pool.connect();
  }

  pools.set(key, pool);

  return pool;
}


module.exports = {
  poolPromise,
  getCompanyPool,
  getDBConfig,
  sql,
  isMySQL,
};