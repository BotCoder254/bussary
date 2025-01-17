const Budget = require('../models/Budget');
const Application = require('../models/Application');

// Get budget dashboard
exports.getBudgetDashboard = async (req, res) => {
    try {
        const currentBudget = await Budget.findOne({ status: 'active' })
            .populate({
                path: 'allocations.application',
                populate: { path: 'user', select: 'firstName lastName' }
            });

        res.render('admin/budget/dashboard', {
            layout: 'layouts/admin',
            budget: currentBudget,
            path: '/admin/budget'
        });
    } catch (err) {
        console.error(err);
        res.render('error', { message: 'Error loading budget dashboard' });
    }
};

// Create new budget
exports.createBudget = async (req, res) => {
    try {
        const { academicYear, totalBudget } = req.body;

        // Check if there's already an active budget
        const activeBudget = await Budget.findOne({ status: 'active' });
        if (activeBudget) {
            return res.status(400).json({
                success: false,
                message: 'An active budget already exists'
            });
        }

        const budget = new Budget({
            academicYear,
            totalBudget,
            remainingAmount: totalBudget
        });

        await budget.save();

        res.json({
            success: true,
            message: 'Budget created successfully',
            budget
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error creating budget'
        });
    }
};

// Get budget allocations
exports.getAllocations = async (req, res) => {
    try {
        const budget = await Budget.findOne({ status: 'active' })
            .populate({
                path: 'allocations.application',
                populate: { path: 'user', select: 'firstName lastName' }
            })
            .populate('allocations.allocatedBy', 'firstName lastName');

        res.render('admin/budget/allocations', {
            layout: 'layouts/admin',
            budget,
            path: '/admin/budget/allocations'
        });
    } catch (err) {
        console.error(err);
        res.render('error', { message: 'Error loading budget allocations' });
    }
};

// Allocate funds to application
exports.allocateFunds = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { amount, notes } = req.body;

        const budget = await Budget.findOne({ status: 'active' });
        if (!budget) {
            return res.status(400).json({
                success: false,
                message: 'No active budget found'
            });
        }

        const application = await Application.findById(applicationId);
        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        await budget.allocateFunds(applicationId, amount, req.user._id, notes);

        // Update application status
        application.status = 'approved';
        application.statusHistory.push({
            status: 'approved',
            comment: `Allocated amount: $${amount}`,
            updatedBy: req.user._id,
            date: Date.now()
        });
        await application.save();

        res.json({
            success: true,
            message: 'Funds allocated successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: err.message || 'Error allocating funds'
        });
    }
};

// Update allocation status
exports.updateAllocationStatus = async (req, res) => {
    try {
        const { budgetId, allocationId } = req.params;
        const { status } = req.body;

        const budget = await Budget.findById(budgetId);
        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        const allocation = budget.allocations.id(allocationId);
        if (!allocation) {
            return res.status(404).json({
                success: false,
                message: 'Allocation not found'
            });
        }

        allocation.status = status;
        await budget.save();

        res.json({
            success: true,
            message: 'Allocation status updated successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error updating allocation status'
        });
    }
};

// Close budget
exports.closeBudget = async (req, res) => {
    try {
        const { budgetId } = req.params;

        const budget = await Budget.findById(budgetId);
        if (!budget) {
            return res.status(404).json({
                success: false,
                message: 'Budget not found'
            });
        }

        budget.status = 'closed';
        await budget.save();

        res.json({
            success: true,
            message: 'Budget closed successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error closing budget'
        });
    }
}; 