const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { logAudit } = require('../utils/logger');
const { authenticateToken } = require('../middleware/auth');

/**
 * POST /api/auth/login
 * Authenticates email/password and returns JWT + user information
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  // Simple input validation
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  try {
    // 1. Fetch user from DB
    const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const user = users[0];

    // 2. Verify hashed password
    const isPasswordValid = bcrypt.compareSync(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // 3. Generate JWT Token
    const jwtSecret = process.env.JWT_SECRET || 'super_secret_enterprise_token_key_12345!';
    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
    
    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    const token = jwt.sign(payload, jwtSecret, { expiresIn });

    // 4. Log the audit activity
    await logAudit('User Authenticated', user.id, `User ${user.name} (${user.role}) logged in successfully.`);

    // 5. Respond
    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during login processing.' });
  }
});

/**
 * POST /api/auth/logout
 * logs the logout event (standard token disposal happens client-side)
 */
router.post('/logout', authenticateToken, async (req, res) => {
  try {
    await logAudit('User Logged Out', req.user.id, `User ${req.user.name} logged out from the system.`);
    return res.status(200).json({ success: true, message: 'Logged out successfully.' });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ success: false, message: 'Internal server error during logout processing.' });
  }
});

/**
 * GET /api/auth/me
 * Retrieves current active session details using the JWT context
 */
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await db.query('SELECT id, name, email, role, created_at FROM users WHERE id = ?', [req.user.id]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    return res.status(200).json({ success: true, user: users[0] });
  } catch (error) {
    console.error('Auth verification error:', error);
    return res.status(500).json({ success: false, message: 'Failed to retrieve active session data.' });
  }
});

module.exports = router;
