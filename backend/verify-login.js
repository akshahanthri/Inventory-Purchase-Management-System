const db = require('./db');
const bcrypt = require('bcryptjs');

async function verify() {
  // Wait for db to initialize
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  try {
    // 1. Check if users exist
    const [users] = await db.query('SELECT id, name, email, role, password FROM users');
    console.log(`\nFound ${users.length} users in database:\n`);
    
    for (const u of users) {
      console.log(`  ID: ${u.id} | Name: ${u.name} | Email: ${u.email} | Role: ${u.role}`);
      console.log(`  Password hash: ${u.password}`);
      
      // Test password match
      const adminMatch = bcrypt.compareSync('Admin123!', u.password);
      const userMatch = bcrypt.compareSync('User123!', u.password);
      console.log(`  Matches 'Admin123!': ${adminMatch}`);
      console.log(`  Matches 'User123!': ${userMatch}`);
      console.log('');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Verification failed:', error.message);
    process.exit(1);
  }
}

verify();
