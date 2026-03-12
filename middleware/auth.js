// middleware/auth.js
// Middleware = functions that run BETWEEN receiving a request and sending a response
// This middleware verifies the JWT token on protected routes

const jwt = require('jsonwebtoken');
const { User } = require('../models');
require('dotenv').config();

// ─── VERIFY TOKEN ────────────────────────────────────────────────────────────
// This runs on every protected route
// It reads the token from the Authorization header, verifies it, and attaches user to req
const authenticate = async (req, res, next) => {
  try {
    // Token comes in header like: Authorization: Bearer eyJhbGci...
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Get part after "Bearer "

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    // jwt.verify() decodes the token and throws an error if it's invalid/expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user data from DB (in case user was deleted after token was issued)
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }

    req.user = user; // Attach user to request so controllers can access it
    next();          // Call next() to proceed to the actual route handler
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

// ─── ROLE-BASED ACCESS CONTROL ───────────────────────────────────────────────
// Factory function that returns middleware for specific roles
// Usage: authorize('admin') or authorize('admin', 'manager')
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`
      });
    }
    next();
  };
};

module.exports = { authenticate, authorize };
