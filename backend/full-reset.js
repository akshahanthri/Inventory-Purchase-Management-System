const db = require('./db');
const bcrypt = require('bcryptjs');

async function fullReset() {
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  try {
    console.log('=== FULL DATABASE RESET ===\n');
    
    // Drop all tables and recreate
    console.log('Dropping existing tables...');
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    await db.query('DROP TABLE IF EXISTS audit_logs');
    await db.query('DROP TABLE IF EXISTS purchases');
    await db.query('DROP TABLE IF EXISTS vendors');
    await db.query('DROP TABLE IF EXISTS users');
    await db.query('SET FOREIGN_KEY_CHECKS = 1');
    console.log('All tables dropped.\n');
    
    // Recreate tables
    console.log('Creating tables...');
    
    await db.query(`
      CREATE TABLE users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('Admin', 'User') DEFAULT 'User',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    await db.query(`
      CREATE TABLE vendors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        vendor_name VARCHAR(255) NOT NULL,
        contact_person VARCHAR(255),
        phone VARCHAR(100),
        email VARCHAR(255),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    await db.query(`
      CREATE TABLE purchases (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_name VARCHAR(255) NOT NULL,
        category VARCHAR(255) NOT NULL,
        quantity INT NOT NULL,
        unit_price DECIMAL(12, 2) NOT NULL,
        total_price DECIMAL(15, 2) NOT NULL,
        vendor_id INT,
        purchase_date DATE NOT NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (vendor_id) REFERENCES vendors(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    await db.query(`
      CREATE TABLE audit_logs (
        id INT AUTO_INCREMENT PRIMARY KEY,
        action VARCHAR(255) NOT NULL,
        user_id INT,
        description TEXT,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    
    console.log('All tables created successfully.\n');
    
    // Seed Users
    console.log('Seeding users...');
    const adminHash = bcrypt.hashSync('Admin123!', 10);
    const userHash = bcrypt.hashSync('User123!', 10);
    
    const [adminResult] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Admin User', 'admin@enterprise.com', adminHash, 'Admin']
    );
    const adminId = adminResult.insertId;
    
    const [userResult] = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      ['Regular User', 'user@enterprise.com', userHash, 'User']
    );
    const userId = userResult.insertId;
    console.log('Users seeded. Admin ID:', adminId, '| User ID:', userId);
    
    // Verify passwords work
    const [checkUsers] = await db.query('SELECT email, password, role FROM users');
    for (const u of checkUsers) {
      const testPwd = u.role === 'Admin' ? 'Admin123!' : 'User123!';
      const ok = bcrypt.compareSync(testPwd, u.password);
      console.log(`  ${u.email} password check: ${ok ? 'PASS ✓' : 'FAIL ✗'}`);
    }
    
    // Seed Vendors
    console.log('\nSeeding vendors...');
    const vendorList = [
      ['Global Tech Solutions', 'Alice Johnson', '+1-555-0199', 'sales@globaltech.com', '100 Innovation Way, Tech District'],
      ['Prime Office Supplies', 'Bob Smith', '+1-555-0142', 'orders@primesupplies.com', '450 Commerce St, Suite 10'],
      ['Industrial Parts Corp', 'Carol Martinez', '+1-555-0188', 'contracts@industrialparts.com', '788 Factory Road, Sector 4'],
      ['Apex Logistics & Co', 'David Lee', '+1-555-0155', 'support@apexlogistics.com', '12 Freight Ave, Terminal 3'],
      ['Nexus Hardware Ltd', 'Emma Watson', '+1-555-0177', 'contact@nexushardware.com', '89 Silicon Avenue, Vista Valley']
    ];
    
    const vendorIds = [];
    for (const v of vendorList) {
      const [result] = await db.query(
        'INSERT INTO vendors (vendor_name, contact_person, phone, email, address) VALUES (?, ?, ?, ?, ?)', v
      );
      vendorIds.push(result.insertId);
    }
    console.log('Vendors seeded:', vendorIds.length);
    
    // Seed Purchases
    console.log('\nSeeding purchases...');
    const [v1, v2, v3, v4, v5] = vendorIds;
    const getDateDaysAgo = (days) => {
      const d = new Date();
      d.setDate(d.getDate() - days);
      return d.toISOString().split('T')[0];
    };
    
    const purchaseList = [
      ['Enterprise Server Rack', 'Electronics', 2, 4500.00, v1, 10, 'Primary database server upgrade project.'],
      ['Pro Laptop Workstations', 'Electronics', 12, 1250.00, v1, 45, 'Onboarding batch for engineering department.'],
      ['Ergonomic Office Chairs', 'Furniture', 40, 220.00, v2, 5, 'Replacing broken seating in floor 3.'],
      ['Premium Whiteboards', 'Office Supplies', 8, 150.00, v2, 92, 'Equipping new collaborative meeting rooms.'],
      ['Heavy Hydraulic Pump', 'Machinery', 3, 3100.00, v3, 20, 'Backup generator machinery replacements.'],
      ['Industrial Grade Bolt Packs', 'Machinery', 250, 4.50, v3, 15, 'Fasteners for conveyor assembly line.'],
      ['High Speed Routers', 'Electronics', 15, 280.00, v5, 35, 'IT network speed improvement deployment.'],
      ['Cat6 Ethernet Spools', 'Electronics', 10, 180.00, v5, 38, 'Wiring infrastructure in new laboratory.'],
      ['Executive Glass Desks', 'Furniture', 4, 750.00, v2, 72, 'Suites for executive office refit.'],
      ['A4 Premium Printing Paper', 'Office Supplies', 100, 15.00, v2, 12, 'Quarterly printing inventory stock.'],
      ['Warehouse Freight Cartons', 'Office Supplies', 300, 3.50, v4, 60, 'Shipping and distribution boxes.'],
      ['Electronic Diagnostic Kits', 'Electronics', 5, 850.00, v5, 105, 'Testing tooling for manufacturing technicians.'],
      ['Pneumatic Air Compressor', 'Machinery', 1, 4200.00, v3, 110, 'Main garage air supply.'],
      ['Conference Room Interactive Screen', 'Electronics', 1, 2800.00, v1, 118, 'Marketing room smart display installation.']
    ];
    
    for (const p of purchaseList) {
      const [prodName, cat, qty, unitPrice, vendorId, daysAgo, notes] = p;
      const totalPrice = qty * unitPrice;
      const purchaseDate = getDateDaysAgo(daysAgo);
      await db.query(
        'INSERT INTO purchases (product_name, category, quantity, unit_price, total_price, vendor_id, purchase_date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [prodName, cat, qty, unitPrice, totalPrice, vendorId, purchaseDate, notes]
      );
    }
    console.log('Purchases seeded:', purchaseList.length);
    
    // Seed Audit Logs
    console.log('\nSeeding audit logs...');
    const logs = [
      ['System Initialized', adminId, 'Database schema and seed configurations applied by Admin.'],
      ['User Authenticated', userId, 'Regular user logged into the system portal successfully.'],
      ['Vendor Registered', adminId, 'Registered new supplier Global Tech Solutions.'],
      ['Vendor Registered', adminId, 'Registered new supplier Prime Office Supplies.'],
      ['Purchase Authorized', adminId, 'Authorized purchase of Ergonomic Office Chairs, total value $8,800.00.']
    ];
    
    for (const l of logs) {
      await db.query('INSERT INTO audit_logs (action, user_id, description) VALUES (?, ?, ?)', l);
    }
    console.log('Audit logs seeded:', logs.length);
    
    console.log('\n=== DATABASE RESET COMPLETE ===');
    console.log('\nLogin credentials:');
    console.log('  Admin: admin@enterprise.com / Admin123!');
    console.log('  User:  user@enterprise.com / User123!');
    
    process.exit(0);
  } catch (error) {
    console.error('RESET FAILED:', error);
    process.exit(1);
  }
}

fullReset();
