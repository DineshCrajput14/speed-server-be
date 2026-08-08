module.exports = async function (DBVersion, pool) {

    switch (DBVersion) {

        case "1.1.2":
            await pool.request().query(`
                ALTER TABLE tbLedgers
                ADD MobileNo1 VARCHAR(20)
            `);

             await pool.request().query(`
                Update TABLE tbLedgers
                SET MobileNo1 =''
            `);
        
            await pool.request().query(`
                UPDATE tbSettings1
                SET VersionInfo='1.1.2'
            `);

            break;

       
    }
};