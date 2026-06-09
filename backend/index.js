const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Global Middleware
app.use(cors({
  origin: '*', // Allows broad connection for development; can be tightened to specific URLs later
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// 2. Database Connection Test Check on server startup
app.get('/api/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    res.status(200).json({ success: true, status: 'API server is healthy and database is connected.' });
  } catch (error) {
    res.status(500).json({ success: false, status: 'API server is healthy, but database connectivity is broken.', details: error.message });
  }
});

// 3. Mount Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/vendors', require('./routes/vendors'));
app.use('/api/purchases', require('./routes/purchases'));
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/audit-logs', require('./routes/auditLogs'));

// 4. Handle 404 Route Errors
app.use((req, res, next) => {
  res.status(404).json({ success: false, message: `Resource not found: ${req.method} ${req.originalUrl}` });
});

// 5. Global Exception Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Exception:', err);
  res.status(500).json({ 
    success: false, 
    message: 'An unexpected application server error occurred.', 
    error: process.env.NODE_ENV === 'development' ? err.message : {} 
  });
});

// 6. Start listening
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`  ENTERPRISE INVENTORY PURCHASE SERVER IS RUNNING`);
  console.log(`  Target Port: http://localhost:${PORT}`);
  console.log(`  Status      : Listening for REST requests...`);
  console.log(`=================================================`);
});
