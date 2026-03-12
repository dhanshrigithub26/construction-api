// controllers/authController.js
// Controllers contain the actual business logic for each API endpoint
// They receive req (request) and send res (response)

const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const { User } = require('../models');
require('dotenv').config();

// Helper: Generate a JWT token for a user
// JWT = JSON Web Token. It's a signed string that proves who you are.
// Structure: header.payload.signature (all base64 encoded)
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },                           // Payload: what we store inside the token
    process.env.JWT_SECRET,                   // Secret key used to sign the token
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }  // Token expires in 7 days
  );
};

// ─── POST /auth/register ─────────────────────────────────────────────────────
const register = async (req, res) => {
  try {
    // Check for validation errors from express-validator middleware
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, email, password, phone, role } = req.body;

    // Check if email already exists
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Email already registered. Please use a different email.'
      });
    }

    // Create user — password_hash field triggers bcrypt hashing in the model's beforeCreate hook
    const user = await User.create({
      name,
      email,
      phone: phone || null,
      password_hash: password,  // Will be hashed by beforeCreate hook in User model
      role: role || 'worker'
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      userId: user.id
    });

  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ success: false, message: 'Server error during registration' });
  }
};

// ─── POST /auth/login ────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { email, password } = req.body;

    // Find user by email (include password_hash for comparison)
    const user = await User.findOne({ where: { email } });
    if (!user) {
      // Use a generic message — don't reveal whether email exists
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Compare entered password with stored hash using bcrypt
    const isPasswordValid = await user.validatePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = generateToken(user.id);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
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
    return res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

// ─── GET /auth/me ─────────────────────────────────────────────────────────────
// Get currently logged-in user's profile
const getMe = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone,
        role: req.user.role,
        created_at: req.user.created_at
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { register, login, getMe };
