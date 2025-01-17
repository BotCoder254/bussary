const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getAdminDashboard,
    getApplications,
    updateApplicationStatus,
    getApplicationDetails,
    getBursaries,
    getCreateBursaryForm,
    createBursary,
    getEditBursaryForm,
    updateBursary,
    deleteBursary,
    getAnalytics
} = require('../controllers/adminController');

// Protect and authorize all admin routes
router.use(protect);
router.use(authorize('admin'));

// Admin dashboard
router.get('/', getAdminDashboard);

// Application routes
router.get('/applications', getApplications);
router.get('/applications/:id', getApplicationDetails);
router.put('/applications/:id/status', updateApplicationStatus);

// Bursary management routes
router.get('/bursaries', getBursaries);
router.get('/bursaries/create', getCreateBursaryForm);
router.post('/bursaries', createBursary);
router.get('/bursaries/:id/edit', getEditBursaryForm);
router.put('/bursaries/:id', updateBursary);
router.delete('/bursaries/:id', deleteBursary);

// Analytics route
router.get('/analytics', getAnalytics);

module.exports = router;