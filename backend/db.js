const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true
};

let pool;

async function initializeDatabase() {
  let connection;
  try {
    // 1. First connect without selecting a database
    connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password
    });

    const dbName = process.env.DB_NAME || 'inventory_db';
    
    // 2. Create database if it does not exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database "${dbName}" verified or created successfully.`);
    
    // 3. Now close connection and create the full connection pool with the database selected
    await connection.end();

    pool = mysql.createPool({
      ...dbConfig,
      database: dbName
    });

    // 4. Verify if tables exist; if not, initialize them from database.sql
    const [rows] = await pool.query(`SHOW TABLES;`);
    if (rows.length === 0) {
      console.log('Tables do not exist. Loading and running database.sql schema...');
      const sqlFilePath = path.join(__dirname, 'database.sql');
      const sqlContent = fs.readFileSync(sqlFilePath, 'utf8');
      
      // Split the script by semicolons, ignoring any empty parts
      const queries = sqlContent
        .split(';')
        .map(q => q.trim())
        .filter(q => q.length > 0);

      for (const query of queries) {
        // Skip Comments
        if (query.startsWith('--') || query.startsWith('/*')) continue;
        await pool.query(query);
      }
      console.log('Database tables successfully initialized from schema.');
    } else {
      console.log('Database tables are already initialized.');
    }

  } catch (error) {
    console.error('Failed to initialize database:', error.message);
    if (connection) {
      try {
        await connection.end();
      } catch (err) {
        // ignore
      }
    }
    // Set fallback pool so the server doesn't immediately crash, but routes will report errors
    pool = mysql.createPool({
      ...dbConfig,
      database: process.env.DB_NAME || 'inventory_db'
    });
  }
}

// Immediately trigger initialization
initializeDatabase();

// Export a helper that returns the active pool, or waits for it if needed
module.exports = {
  query: (sql, params) => {
    if (!pool) {
      throw new Error('Database pool has not been initialized yet.');
    }
    return pool.query(sql, params);
  },
  execute: (sql, params) => {
    if (!pool) {
      throw new Error('Database pool has not been initialized yet.');
    }
    return pool.execute(sql, params);
  },
  getConnection: () => {
    if (!pool) {
      throw new Error('Database pool has not been initialized yet.');
    }
    return pool.getConnection();
  },
  initializeDatabase,
  getPool: () => pool
};
