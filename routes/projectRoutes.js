// routes/projectRoutes.js
const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createProject, getAllProjects, getProjectById, updateProject, deleteProject
} = require('../controllers/projectController');
const { authenticate, authorize } = require('../middleware/auth');

// Validation for creating a project
const projectCreateValidation = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('startDate').isDate().withMessage('Valid start date required (YYYY-MM-DD)'),
  body('endDate').isDate().withMessage('Valid end date required (YYYY-MM-DD)'),
  body('budget').optional().isFloat({ min: 0 }).withMessage('Budget must be a positive number')
];

// All project routes require authentication (user must be logged in)
// authenticate runs first, then authorize (role check), then controller

// POST /projects — only admin and manager can create projects
router.post('/', authenticate, authorize('admin', 'manager'), projectCreateValidation, createProject);

// GET /projects — any authenticated user can view projects
router.get('/', authenticate, getAllProjects);

// GET /projects/:id — any authenticated user can view a specific project
router.get('/:id', authenticate, getProjectById);

// PUT /projects/:id — only admin and manager can update
router.put('/:id', authenticate, authorize('admin', 'manager'), updateProject);

// DELETE /projects/:id — only admin can delete
router.delete('/:id', authenticate, authorize('admin'), deleteProject);

module.exports = router;
