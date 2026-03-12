// models/index.js
// This file imports all models and defines the RELATIONSHIPS between them
// Relationships tell Sequelize how tables are connected (like JOIN in SQL)

const User = require('./User');
const Project = require('./Project');
const DailyReport = require('./DailyReport');

// ─── RELATIONSHIPS (Associations) ───────────────────────────────────────────

// A User can create MANY Projects
// A Project belongs to ONE User (the creator)
User.hasMany(Project, { foreignKey: 'created_by', as: 'projects' });
Project.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// A Project can have MANY DailyReports
// A DailyReport belongs to ONE Project
Project.hasMany(DailyReport, { foreignKey: 'project_id', as: 'reports' });
DailyReport.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

// A User can submit MANY DailyReports
// A DailyReport belongs to ONE User
User.hasMany(DailyReport, { foreignKey: 'user_id', as: 'reports' });
DailyReport.belongsTo(User, { foreignKey: 'user_id', as: 'reporter' });

module.exports = { User, Project, DailyReport };
