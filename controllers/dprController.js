// controllers/dprController.js
const { validationResult } = require('express-validator');
const { DailyReport, User, Project } = require('../models');

// ─── POST /projects/:id/dpr ───────────────────────────────────────────────────
const createDPR = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    // First verify the project exists
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const { date, work_description, weather, worker_count } = req.body;

    const report = await DailyReport.create({
      project_id: req.params.id,
      user_id: req.user.id,       // Logged-in user is the one submitting the report
      date,
      work_description,
      weather: weather || null,
      worker_count
    });

    return res.status(201).json({
      success: true,
      message: 'Daily progress report created successfully',
      dprId: report.id
    });

  } catch (error) {
    console.error('Create DPR error:', error);
    return res.status(500).json({ success: false, message: 'Server error while creating DPR' });
  }
};

// ─── GET /projects/:id/dpr ────────────────────────────────────────────────────
const getDPRsByProject = async (req, res) => {
  try {
    // First verify the project exists
    const project = await Project.findByPk(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found' });
    }

    const { date } = req.query;

    // Build WHERE clause
    const whereClause = { project_id: req.params.id };
    if (date) {
      whereClause.date = date; // Filter by specific date if provided (format: YYYY-MM-DD)
    }

    const reports = await DailyReport.findAll({
      where: whereClause,
      include: [
        {
          model: User,
          as: 'reporter',
          attributes: ['id', 'name', 'role']
        }
      ],
      order: [['date', 'DESC']] // Latest reports first
    });

    return res.status(200).json({
      success: true,
      total: reports.length,
      reports
    });

  } catch (error) {
    console.error('Get DPRs error:', error);
    return res.status(500).json({ success: false, message: 'Server error while fetching DPRs' });
  }
};

module.exports = { createDPR, getDPRsByProject };
