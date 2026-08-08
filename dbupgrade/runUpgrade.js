require("dotenv").config();

const { getCompanyPool } = require("../connection");
const ConUPGD_Part_1 = require("./ConUPGD_Part_1");

async function runUpgrade(companyID) {
  try {
    const pool = await getCompanyPool(companyID);

    const dbName = `Comp${companyID}`;

    console.log("================================");
    console.log(`Checking DB Version : ${dbName}`);
    console.log("================================");

    const result = await pool.request().query(`
        SELECT TOP 1 VersionInfo
        FROM tbSettings1
    `);

    const currentVersion =
      result.recordset[0]?.VersionInfo || "1.1.1";

    const latestVersion =
      process.env.DB_VERSION || "1.1.1";

    console.log("Current Version :", currentVersion);
    console.log("Latest Version  :", latestVersion);

    const currentNo = parseInt(
      currentVersion.split(".")[2] || 0
    );

    const latestNo = parseInt(
      latestVersion.split(".")[2] || 0
    );

    let k = currentNo;

    while (k < latestNo) {
      k++;

      const dbVersion = `1.1.${k}`;

      console.log(`Running Upgrade : ${dbVersion}`);

      await ConUPGD_Part_1(dbVersion, pool);

      console.log(`Completed : ${dbVersion}`);
    }

    console.log(`Database ${dbName} is Up-To-Date`);

    return true;
  } catch (err) {
    console.error("Upgrade Error :", err);
    throw err;
  }
}

module.exports = runUpgrade;