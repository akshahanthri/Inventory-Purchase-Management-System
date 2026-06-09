const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/audit-logs
 * Retrieves chronological logs of operations conducted in the system
 */
router.get('/', authenticateToken, async (req, res) => {
  try {
    const queryStr = `
      SELECT a.id, a.action, a.description, a.timestamp,
             u.name AS user_name, u.email AS user_email, u.role AS user_role
      FROM audit_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.timestamp DESC, a.id DESC
    `;
    
    const [logs] = await db.query(queryStr);
    return res.status(200).json({ success: true, logs });
  } catch (error) {
    console.error('Fetch audit logs error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve administrative audit histories.' });
  }
});

module.exports = router;
