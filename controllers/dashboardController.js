const Application = require('../models/Application');
const User = require('../models/User');

exports.getDashboard = async (req, res) => {
    try {
        const stats = {
            totalApplications: 0,
            pendingApplications: 0,
            approvedApplications: 0,
            recentApplications: []
        };

        if (req.user.role === 'admin') {
            // Admin stats
            stats.totalApplications = await Application.countDocuments();
            stats.pendingApplications = await Application.countDocuments({ status: 'submitted' });
            stats.approvedApplications = await Application.countDocuments({ status: 'approved' });
            stats.totalApplicants = await User.countDocuments({ role: 'applicant' });
            stats.recentApplications = await Application.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate('user', 'firstName lastName');
        } else {
            // Applicant stats
            stats.totalApplications = await Application.countDocuments({ user: req.user._id });
            stats.pendingApplications = await Application.countDocuments({ 
                user: req.user._id, 
                status: 'submitted' 
            });
            stats.approvedApplications = await Application.countDocuments({ 
                user: req.user._id, 
                status: 'approved' 
            });
            stats.recentApplications = await Application.find({ user: req.user._id })
                .sort({ createdAt: -1 })
                .limit(5);
        }

        res.render('dashboard/index', {
            layout: 'layouts/dashboard',
            path: '/dashboard',
            stats
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error loading dashboard',
            error: err
        });
    }
}; 