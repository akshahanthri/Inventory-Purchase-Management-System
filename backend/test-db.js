const db = require('./db');

async function testConnection() {
  console.log('=================================================');
  console.log('     DATABASE CONNECTIVITY VALIDATION TRIAL      ');
  console.log('=================================================');
  
  try {
    // 1. Buffer for initialization to complete in db.js
    await new Promise(resolve => setTimeout(resolve, 1500));

    // 2. Perform a calculation check
    const [mathRows] = await db.query('SELECT 1 + 1 AS solution');
    console.log(`✅ MySQL Server responds. Math Check Solution: 2 = ${mathRows[0].solution}`);

    // 3. Query active table records counts
    const [users] = await db.query('SELECT COUNT(*) AS count FROM users');
    const [vendors] = await db.query('SELECT COUNT(*) AS count FROM vendors');
    const [purchases] = await db.query('SELECT COUNT(*) AS count FROM purchases');
    const [logs] = await db.query('SELECT COUNT(*) AS count FROM audit_logs');

    console.log('✅ Database "inventory_db" is ONLINE.');
    console.log(`✅ Table "users"      : Active (${users[0].count} records found)`);
    console.log(`✅ Table "vendors"    : Active (${vendors[0].count} records found)`);
    console.log(`✅ Table "purchases"  : Active (${purchases[0].count} records found)`);
    console.log(`✅ Table "audit_logs" : Active (${logs[0].count} records found)`);
    console.log('=================================================');
    console.log(' STATUS: DATABASE CONNECTION VERIFIED SUCCESSFULLY! ');
    console.log('=================================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Connection validation test failed!');
    console.error('Error Details:', error.message);
    console.log('=================================================');
    process.exit(1);
  }
}

testConnection();
