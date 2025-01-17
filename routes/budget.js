const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    getBudgetDashboard,
    createBudget,
    getAllocations,
    allocateFunds,
    updateAllocationStatus,
    closeBudget
} = require('../controllers/budgetController');

// Protect and authorize all budget routes
router.use(protect);
router.use(authorize('admin'));

// Budget dashboard
router.get('/', getBudgetDashboard);

// Create new budget
router.post('/', createBudget);

// Get allocations
router.get('/allocations', getAllocations);

// Allocate funds to application
router.post('/applications/:applicationId/allocate', allocateFunds);

// Update allocation status
router.put('/:budgetId/allocations/:allocationId/status', updateAllocationStatus);

// Close budget
router.put('/:budgetId/close', closeBudget);

module.exports = router; 