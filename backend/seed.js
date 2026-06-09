const db = require('./db');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('Starting database seeding...');
  
  try {
    // 1. Wait for database pool to initialize
    // We give it a short buffer to allow db.js to verify/create database and tables
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 2. Hash passwords
    const adminPasswordHash = bcrypt.hashSync('Admin123!', 10);
    const userPasswordHash = bcrypt.hashSync('User123!', 10);

    // 3. Seed Users
    const [users] = await db.query('SELECT * FROM users');
    let adminUserId = 1;
    let standardUserId = 2;

    if (users.length === 0) {
      console.log('Seeding users...');
      const [adminResult] = await db.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Admin User', 'admin@enterprise.com', adminPasswordHash, 'Admin']
      );
      adminUserId = adminResult.insertId;

      const [userResult] = await db.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        ['Regular User', 'user@enterprise.com', userPasswordHash, 'User']
      );
      standardUserId = userResult.insertId;
      console.log('Users seeded successfully.');
    } else {
      console.log('Users already exist, skipping user seed.');
      const admin = users.find(u => u.role === 'Admin');
      const regular = users.find(u => u.role === 'User');
      if (admin) adminUserId = admin.id;
      if (regular) standardUserId = regular.id;
    }

    // 4. Seed Vendors
    const [vendors] = await db.query('SELECT * FROM vendors');
    let seededVendorIds = [];

    if (vendors.length === 0) {
      console.log('Seeding vendors...');
      const vendorList = [
        ['Global Tech Solutions', 'Alice Johnson', '+1-555-0199', 'sales@globaltech.com', '100 Innovation Way, Tech District'],
        ['Prime Office Supplies', 'Bob Smith', '+1-555-0142', 'orders@primesupplies.com', '450 Commerce St, Suite 10'],
        ['Industrial Parts Corp', 'Carol Martinez', '+1-555-0188', 'contracts@industrialparts.com', '788 Factory Road, Sector 4'],
        ['Apex Logistics & Co', 'David Lee', '+1-555-0155', 'support@apexlogistics.com', '12 Freight Ave, Terminal 3'],
        ['Nexus Hardware Ltd', 'Emma Watson', '+1-555-0177', 'contact@nexushardware.com', '89 Silicon Avenue, Vista Valley']
      ];

      for (const v of vendorList) {
        const [result] = await db.query(
          'INSERT INTO vendors (vendor_name, contact_person, phone, email, address) VALUES (?, ?, ?, ?, ?)',
          v
        );
        seededVendorIds.push(result.insertId);
      }
      console.log('Vendors seeded successfully.');
    } else {
      console.log('Vendors already exist, skipping vendor seed.');
      seededVendorIds = vendors.map(v => v.id);
    }

    // 5. Seed Purchases (Spreading across last 4 months for nice trends)
    const [purchases] = await db.query('SELECT * FROM purchases');
    
    if (purchases.length === 0 && seededVendorIds.length > 0) {
      console.log('Seeding purchases...');
      
      const v1 = seededVendorIds[0]; // Global Tech
      const v2 = seededVendorIds[1]; // Prime Office
      const v3 = seededVendorIds[2]; // Industrial Parts
      const v4 = seededVendorIds[3]; // Apex Logistics
      const v5 = seededVendorIds[4]; // Nexus Hardware

      // Get dates in format YYYY-MM-DD
      const getDateDaysAgo = (days) => {
        const d = new Date();
        d.setDate(d.getDate() - days);
        return d.toISOString().split('T')[0];
      };

      const purchaseList = [
        // Product, Category, Qty, UnitPrice, VendorID, DaysAgo, Notes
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
      console.log('Purchases seeded successfully.');
    } else {
      console.log('Purchases already exist, skipping purchase seed.');
    }

    // 6. Seed Audit Logs
    const [auditLogs] = await db.query('SELECT * FROM audit_logs');
    if (auditLogs.length === 0) {
      console.log('Seeding audit logs...');
      const logs = [
        ['System Initialized', adminUserId, 'Database schema and seed configurations applied by Admin.'],
        ['User Authenticated', standardUserId, 'Regular user logged into the system portal successfully.'],
        ['Vendor Registered', adminUserId, 'Registered new supplier Global Tech Solutions.'],
        ['Vendor Registered', adminUserId, 'Registered new supplier Prime Office Supplies.'],
        ['Purchase Authorized', adminUserId, 'Authorized purchase of Ergonomic Office Chairs, total value $8,800.00.']
      ];

      for (const l of logs) {
        const [action, userId, description] = l;
        await db.query(
          'INSERT INTO audit_logs (action, user_id, description) VALUES (?, ?, ?)',
          [action, userId, description]
        );
      }
      console.log('Audit logs seeded successfully.');
    } else {
      console.log('Audit logs already exist, skipping audit log seed.');
    }

    console.log('Database seeding successfully completed.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding process failed with error:', error);
    process.exit(1);
  }
}

// Executing seed process
seed();
