// models/User.js
// A Sequelize "Model" represents a table in the database
// Each property here = one column in the users table

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs'); // Used to hash passwords (never store plain text passwords!)

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true   // MySQL auto-assigns 1, 2, 3... for each new user
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'Name cannot be empty' }
    }
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: true,         // No two users can have the same email
    validate: {
      isEmail: { msg: 'Must be a valid email address' }
    }
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: true
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'manager', 'worker'),
    defaultValue: 'worker'  // New users are workers by default
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'users',
  timestamps: false       // We manage created_at manually above
});

// Instance method: Check if a given password matches the stored hash
// Called like: user.validatePassword('mypassword')
User.prototype.validatePassword = async function(password) {
  return await bcrypt.compare(password, this.password_hash);
};

// Hook: Runs automatically BEFORE saving a user to DB
// Converts plain password → hashed password
User.beforeCreate(async (user) => {
  if (user.password_hash) {
    const salt = await bcrypt.genSalt(10); // 10 = complexity level
    user.password_hash = await bcrypt.hash(user.password_hash, salt);
  }
});

module.exports = User;
