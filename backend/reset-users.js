const db = require('./db');
const bcrypt = require('bcryptjs');

async function resetUsers() {
  // Wait for db to initialize
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  try {
    console.log('Resetting user data...');
    
    // Delete existing users
    await db.query('DELETE FROM audit_logs');
    await db.query('DELETE FROM purchases');
    await db.query('DELETE FROM vendors');
    await db.query('DELETE FROM users');
    
    console.log('Cleared all existing data.');
    
    // Re-hash passwords
    const adminPasswordHash = bcrypt.hashSync('Admin123!', 10);
    const userPasswordHash = bcrypt.hashSync('User123!', 10);
    
    // Insert correct users
    await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin User', 'admin@enterprise.com', adminPasswordHash, 'Admin']
    );
    await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Regular User', 'user@enterprise.com', userPasswordHash, 'User']
    );
    
    console.log('Users re-seeded with correct credentials.');
    console.log('  Admin: admin@enterprise.com / Admin123!');
    console.log('  User:  user@enterprise.com / User123!');
    
    // Verify
    const [users] = await db.query('SELECT id, name, email, role, password FROM users');
    for (const u of users) {
      const testPwd = u.role === 'Admin' ? 'Admin123!' : 'User123!';
      const match = bcrypt.compareSync(testPwd, u.password);
      console.log(`  ${u.email} password verification: ${match ? 'PASS ✓' : 'FAIL ✗'}`);
    }
    
    console.log('\nNow re-run: node seed.js  to populate vendors, purchases, and audit logs.');
    process.exit(0);
  } catch (error) {
    console.error('Reset failed:', error.message);
    process.exit(1);
  }
}

resetUsers();
