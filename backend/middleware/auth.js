const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Middleware to verify JWT token in authorization headers
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  // Expecting format: Bearer <token>
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required. No session token provided.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'super_secret_enterprise_token_key_12345!');
    req.user = decoded;
    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    return res.status(403).json({ success: false, message: 'Your session has expired or is invalid. Please log in again.' });
  }
};

/**
 * Middleware to authorize specific roles (e.g. Admin)
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication is required.' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        success: false, 
        message: `Forbidden action. Your role (${req.user.role}) is unauthorized to perform this operation.` 
      });
    }
    
    next();
  };
};

module.exports = {
  authenticateToken,
  authorizeRoles
};
