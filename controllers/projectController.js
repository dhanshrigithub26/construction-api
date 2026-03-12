// controllers/projectController.js
const { validationResult } = require('express-validator');
const { Op } = require('sequelize'); // Op = Sequelize operators for WHERE conditions
const { Project, User, DailyReport } = require('../models');

// ─── POST /projects ───────────────────────────────────────────────────────────
const createProject = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { name, description, startDate, endDate, budget, location } = req.body;

    const project = await Project.create({
      name,
      description,
      start_date: startDate,
      end_date: endDate,
      budget: budget || null,
      location: location || null,
      created_by: req.user.id   // ID of the logged-in user (from JWT middleware)
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      projectId: project.id
    });

  } catch (error) {
    console.error('Create project error:', error);
    return res.status(500).json({ success: false, message: 'Server error while creating project' });
  }
};

// ─── GET /projects ────────────────────────────────────────────────────────────
// List all projects with optional filtering and pagination
const getAllProjects = async (req, res) => {
  try {
    // Extract query parameters with defaults
    const { status, limit = 10, offset = 0 } = req.query;

    // Build WHERE clause dynamically
    const whereClause = {};
    if (status) {
      whereClause.status = status; // Filter by status if provided
    }

    const { count, rows: projects } = await Project.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'] // Only include these columns (not password_hash!)
        }
      ],
      limit: parseInt(limit),   // Number of results per page
      offset: parseInt(offset), // Skip this many results (for pagination)
      order: [['created_at', 'DESC']] // Newest first
    });

    return res.status(200).json({
      success: true,
      total: count,
      limit: parseInt(limit),
      offset: parseInt(offset),
      projects
    });

  } catch (error) {
    console.error('Get projects error:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching projects' });
  }
};

// ─── GET /projects/:id ────────────────────────────────────────────────────────
// Get a single project with full details (creator + all DPRs)
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email', 'role']
        },
        {
          model: DailyReport,
          as: 'reports',
          include: [
            {
              model: User,
              as: 'reporter',
              attributes: ['id', 'name']
            }
          ],
          order: [['date', 'DESC']]
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    return res.status(200).json({ success: true, project });

  } catch (error) {
    console.error('Get project error:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching project' });
  }
};

// ─── PUT /projects/:id ────────────────────────────────────────────────────────
const updateProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const { name, description, status, startDate, endDate, budget, location } = req.body;

    // Update only provided fields (don't overwrite with undefined)
    await project.update({
      name: name || project.name,
      description: description !== undefined ? description : project.description,
      status: status || project.status,
      start_date: startDate || project.start_date,
      end_date: endDate || project.end_date,
      budget: budget !== undefined ? budget : project.budget,
      location: location !== undefined ? location : project.location
    });

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      project
    });

  } catch (error) {
    console.error('Update project error:', error);
    return res.status(500).json({ success: false, message: 'Server error while updating project' });
  }
};

// ─── DELETE /projects/:id ─────────────────────────────────────────────────────
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    await project.destroy(); // Soft or hard delete depending on Sequelize config

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully'
    });

  } catch (error) {
    console.error('Delete project error:', error);
    return res.status(500).json({ success: false, message: 'Server error while deleting project' });
  }
};

module.exports = { createProject, getAllProjects, getProjectById, updateProject, deleteProject };
