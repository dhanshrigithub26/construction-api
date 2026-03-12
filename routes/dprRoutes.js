// routes/dprRoutes.js
const express = require('express');
// mergeParams: true is crucial — it lets us access :id from the parent router (projectRoutes)
const router = express.Router({ mergeParams: true });
const { body } = require('express-validator');
const { createDPR, getDPRsByProject } = require('../controllers/dprController');
const { authenticate } = require('../middleware/auth');

// Validation for creating a DPR
const dprValidation = [
  body('date').isDate().withMessage('Valid date required (YYYY-MM-DD)'),
  body('work_description').trim().notEmpty().withMessage('Work description is required'),
  body('worker_count').isInt({ min: 0 }).withMessage('Worker count must be a non-negative integer')
];

// POST /projects/:id/dpr — any authenticated user can submit a DPR
router.post('/', authenticate, dprValidation, createDPR);

// GET /projects/:id/dpr — any authenticated user can view DPRs
router.get('/', authenticate, getDPRsByProject);

module.exports = router;
