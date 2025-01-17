const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getReportsDashboard,
    getApplicationReport,
    getBudgetReport
} = require('../controllers/reportsController');

// Protect and authorize all routes
router.use(protect);
router.use(authorize('admin'));

// Reports routes
router.get('/', getReportsDashboard);
router.get('/applications', getApplicationReport);
router.get('/budget', getBudgetReport);

module.exports = router; 