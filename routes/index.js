const express = require('express');
const router = express.Router();

// @desc    Home page
// @route   GET /
// @access  Public
router.get('/', (req, res) => {
    res.render('index', {
        title: 'Welcome to Bursary Management System',
        layout: 'layouts/main'
    });
});

module.exports = router; 