const db = require('../db');

/**
 * Logs an action in the database audit_logs table
 * @param {string} action - Name of the action (e.g., 'Vendor Created', 'Purchase Updated')
 * @param {number} userId - User ID who triggered the action
 * @param {string} description - Detailed description of what occurred
 */
const logAudit = async (action, userId, description) => {
  try {
    // Perform standard database insert
    await db.query(
      'INSERT INTO audit_logs (action, user_id, description) VALUES (?, ?, ?)',
      [action, userId, description]
    );
  } catch (error) {
    console.error('Audit Log writing failed:', error.message);
  }
};

module.exports = {
  logAudit
};
