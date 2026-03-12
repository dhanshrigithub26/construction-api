// config/database.js
// This file sets up the connection between our app and MySQL using Sequelize ORM

const { Sequelize } = require('sequelize');
require('dotenv').config();

// Sequelize is an ORM (Object Relational Mapper)
// It lets us work with database tables as JavaScript objects instead of writing raw SQL
const sequelize = new Sequelize(
  process.env.DB_NAME,      // Database name
  process.env.DB_USER,      // MySQL username
  process.env.DB_PASSWORD,  // MySQL password
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',       // We're using MySQL
    logging: false,         // Set to console.log to see SQL queries in terminal
    pool: {
      max: 5,               // Max 5 simultaneous database connections
      min: 0,
      acquire: 30000,       // Wait max 30s to get a connection
      idle: 10000           // Release connection after 10s of inactivity
    }
  }
);

module.exports = sequelize;
