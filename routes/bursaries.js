const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getActiveBursaries,
    getBursaryDetails,
    getAllBursaries,
    createBursary,
    updateBursary,
    deleteBursary
} = require('../controllers/bursaryController');

// Public routes
router.get('/', getActiveBursaries);
router.get('/:id', getBursaryDetails);

// Admin routes
router.use('/admin/bursaries', protect);
router.use('/admin/bursaries', authorize('admin'));

router.get('/admin/bursaries', getAllBursaries);
router.post('/admin/bursaries', createBursary);
router.put('/admin/bursaries/:id', updateBursary);
router.delete('/admin/bursaries/:id', deleteBursary);

module.exports = router; 