const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Login routes
router.get('/login', authController.getLogin);
router.post('/login', authController.login);

// Register routes
router.get('/register', authController.getRegister);
router.post('/register', authController.register);

// Email verification route
router.get('/verify-email/:token', authController.verifyEmail);

// Logout route
router.get('/logout', authController.logout);

module.exports = router;