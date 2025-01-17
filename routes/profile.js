const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/profileController');

// Protect all profile routes
router.use(protect);

// Profile routes
router.get('/', getProfile);
router.post('/update', updateProfile);

module.exports = router; 