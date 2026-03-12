// routes/authRoutes.js
// Routes define URL patterns and connect them to controllers
// express-validator middleware validates inputs BEFORE the controller runs

const express = require('express');
const router = express.Router();
const { body } = require('express-validator'); // For input validation rules
const { register, login, getMe } = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');

// Validation rules for register
const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['admin', 'manager', 'worker']).withMessage('Role must be admin, manager, or worker')
];

// Validation rules for login
const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

// Public routes (no authentication needed)
router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);

// Protected route (requires valid JWT token)
router.get('/me', authenticate, getMe);

module.exports = router;
