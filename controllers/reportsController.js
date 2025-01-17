const Application = require('../models/Application');
const Budget = require('../models/Budget');
const User = require('../models/User');

// Get reports dashboard with overview statistics
exports.getReportsDashboard = async (req, res) => {
    try {
        // Get overall statistics
        const stats = {
            totalApplications: await Application.countDocuments(),
            totalApplicants: await User.countDocuments({ role: 'applicant' }),
            totalApproved: await Application.countDocuments({ status: 'approved' }),
            totalRejected: await Application.countDocuments({ status: 'rejected' }),
        };

        // Calculate approval rate
        stats.approvalRate = stats.totalApplications > 0 
            ? ((stats.totalApproved / stats.totalApplications) * 100).toFixed(1) 
            : '0.0';

        // Get monthly application trends (last 6 months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        
        const monthlyTrends = await Application.aggregate([
            {
                $match: {
                    createdAt: { $gte: sixMonthsAgo }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: "$createdAt" },
                        year: { $year: "$createdAt" }
                    },
                    count: { $sum: 1 }
                }
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } }
        ]);

        // Fill in missing months with zero values
        const filledMonthlyTrends = [];
        const currentDate = new Date();
        for (let d = new Date(sixMonthsAgo); d <= currentDate; d.setMonth(d.getMonth() + 1)) {
            const year = d.getFullYear();
            const month = d.getMonth() + 1;
            const existingData = monthlyTrends.find(t => 
                t._id.year === year && t._id.month === month
            );
            filledMonthlyTrends.push({
                _id: { year, month },
                count: existingData ? existingData.count : 0
            });
        }

        // Get institution distribution
        const institutionStats = await Application.aggregate([
            {
                $group: {
                    _id: "$institution",
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } },
            { $limit: 5 }
        ]);

        // Get budget allocation stats with proper defaults
        const budgetStats = await Budget.findOne({ status: 'active' });
        const allocationStats = {
            totalBudget: budgetStats?.totalBudget || 0,
            allocatedAmount: budgetStats?.allocatedAmount || 0,
            remainingAmount: budgetStats?.remainingAmount || 0,
            utilizationRate: budgetStats 
                ? ((budgetStats.allocatedAmount / budgetStats.totalBudget) * 100).toFixed(1) 
                : '0.0'
        };

        // Get status distribution
        const statusDistribution = await Application.aggregate([
            {
                $group: {
                    _id: "$status",
                    count: { $sum: 1 }
                }
            }
        ]);

        res.render('reports/dashboard', {
            stats,
            monthlyTrends: filledMonthlyTrends,
            institutionStats,
            allocationStats,
            statusDistribution,
            path: '/admin/reports',
            layout: 'layouts/admin'
        });
    } catch (err) {
        console.error('Error generating reports:', err);
        res.status(500).render('error', {
            message: 'Error generating reports',
            error: err
        });
    }
};

// Generate detailed application report
exports.getApplicationReport = async (req, res) => {
    try {
        const { startDate, endDate, status, institution } = req.query;
        
        // Build filter query
        const filter = {};
        if (startDate && endDate) {
            filter.createdAt = {
                $gte: new Date(startDate),
                $lte: new Date(endDate)
            };
        }
        if (status) filter.status = status;
        if (institution) filter.institution = institution;

        // Get filtered applications with user details
        const applications = await Application.find(filter)
            .populate('user', 'firstName lastName email')
            .sort({ createdAt: -1 });

        // Get unique institutions for filter dropdown
        const institutions = await Application.distinct('institution');

        res.render('reports/applications', {
            applications,
            institutions,
            filters: { startDate, endDate, status, institution },
            path: '/admin/reports/applications',
            layout: 'layouts/admin'
        });
    } catch (err) {
        console.error('Error generating application report:', err);
        res.status(500).render('error', {
            message: 'Error generating application report',
            error: err
        });
    }
};

// Generate budget allocation report
exports.getBudgetReport = async (req, res) => {
    try {
        const { year } = req.query;
        const selectedYear = year || new Date().getFullYear();

        // Get budget data for the selected year
        const budgetData = await Budget.findOne({
            academicYear: selectedYear,
        }).populate('allocations.application');

        // Calculate monthly allocation trends
        const monthlyAllocations = await Budget.aggregate([
            {
                $unwind: "$allocations"
            },
            {
                $match: {
                    "allocations.dateAllocated": {
                        $gte: new Date(selectedYear, 0, 1),
                        $lt: new Date(selectedYear + 1, 0, 1)
                    }
                }
            },
            {
                $group: {
                    _id: { $month: "$allocations.dateAllocated" },
                    amount: { $sum: "$allocations.amount" }
                }
            },
            { $sort: { "_id": 1 } }
        ]);

        res.render('reports/budget', {
            budgetData,
            monthlyAllocations,
            selectedYear,
            path: '/admin/reports/budget',
            layout: 'layouts/admin'
        });
    } catch (err) {
        console.error('Error generating budget report:', err);
        res.status(500).render('error', {
            message: 'Error generating budget report',
            error: err
        });
    }
}; 