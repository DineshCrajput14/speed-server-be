require("dotenv").config();
const sql = require("mssql");
const mysql = require("mysql2/promise");
const isMySQL = process.env.DB_TYPE === "mysql";
// const isMySQL = process.env.DB_TYPE === "msysql";
let poolPromise;
let mysqlDefaultPool = null;
// console.log('ddata connected',process.env.DB_TYPE)
if (isMySQL) {
  mysqlDefaultPool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    port: process.env.MYSQL_PORT || 3306,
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
    console.log(`Connected to MySQL database: ${process.env.DB_DATABASE}`);
    return mysqlDefaultPool;
  })();
} else {

  console.log({
  server: process.env.MSSQL_SERVER,
  port: process.env.MSSQL_PORT,
  user: process.env.MSSQL_USER,
  db: process.env.DB_DATABASE
});
  poolPromise = new sql.ConnectionPool({
    user: process.env.MSSQL_USER,
    password: process.env.MSSQL_PASSWORD,
    server: process.env.MSSQL_SERVER.split("\\")[0],

  // NEW if pot is available from .env file
  port: process.env.MSSQL_PORT
    ? parseInt(process.env.MSSQL_PORT, 10)
    : undefined,

    database: process.env.DB_DATABASE,
    options: {
      encrypt: process.env.MSSQL_ENCRYPT === "true",
      trustServerCertificate: process.env.MSSQL_TRUST_CERT === "true",
      instanceName: process.env.MSSQL_SERVER.includes("\\")
        ? process.env.MSSQL_SERVER.split("\\")[1]
        : undefined,
    },

  })
    .connect()
    .then((pool) => {
      console.log(`Connected to SQL Server database: ${process.env.DB_DATABASE}`);
      return pool;
    })
    .catch((err) => {
      console.error(" Database connection failed:", err.message);
      
      process.exit(1);
    });
}

const pools = new Map();

const getDBConfig = (companyId) => {
  const dbName = `Comp${companyId}`;

  if (isMySQL) {
    return {
      host: process.env.MYSQL_HOST,
      port: process.env.MYSQL_PORT || 3306,
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
    };
  } else {
    return {
      user: process.env.MSSQL_USER,
      password: process.env.MSSQL_PASSWORD,
      server: process.env.MSSQL_SERVER.split("\\")[0],
      database: dbName,
      options: {
        encrypt: process.env.MSSQL_ENCRYPT === "true",
        trustServerCertificate: process.env.MSSQL_TRUST_CERT === "true",
        instanceName: process.env.MSSQL_SERVER.includes("\\")
          ? process.env.MSSQL_SERVER.split("\\")[1]
          : undefined,
      },
    };
  }
};

async function getCompanyPool(companyId) {
  if (!companyId) throw new Error("Company ID is required.");

  const dbName = `Comp${companyId}`;
  const key = `${process.env.DB_TYPE}-${dbName}`;

  if (pools.has(key)) return pools.get(key);

  let pool;
  if (isMySQL) {
    const config = getDBConfig(companyId);
    pool = mysql.createPool(config);
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
  } else {
    pool = new sql.ConnectionPool(getDBConfig(companyId));
    await pool.connect();
  }

  pools.set(key, pool);

  return pool;
}

module.exports = { poolPromise, getCompanyPool, getDBConfig, sql, isMySQL };
