const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getDashboard } = require('../controllers/dashboardController');

// All routes require authentication
router.use(protect);

// Dashboard route
router.get('/', getDashboard);

module.exports = router; 