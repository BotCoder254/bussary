const Bursary = require('../models/Bursary');
const Application = require('../models/Application');
const User = require('../models/User');

// @desc    Get admin dashboard
// @route   GET /admin
// @access  Private/Admin
exports.getAdminDashboard = async (req, res) => {
    try {
        const stats = {
            totalApplications: await Application.countDocuments(),
            pendingApplications: await Application.countDocuments({ status: 'pending' }),
            approvedApplications: await Application.countDocuments({ status: 'approved' }),
            totalApplicants: await User.countDocuments({ role: 'user' })
        };

        res.render('admin/dashboard', {
            layout: 'layouts/admin',
            user: req.user,
            stats,
            path: '/admin'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error loading dashboard'
        });
    }
};

// @desc    Get all applications
// @route   GET /admin/applications
// @access  Private/Admin
exports.getApplications = async (req, res) => {
    try {
        const { status, search, bursary } = req.query;
        const query = {};

        if (status) query.status = status;
        if (bursary) query.bursary = bursary;
        if (search) {
            query.$or = [
                { 'academicDetails.institution': { $regex: search, $options: 'i' } },
                { 'academicDetails.course': { $regex: search, $options: 'i' } }
            ];
        }

        const applications = await Application.find(query)
            .populate('user', 'firstName lastName email')
            .populate('bursary', 'title institution')
            .sort('-createdAt');

        res.render('admin/applications/index', {
            layout: 'layouts/admin',
            applications,
            filters: req.query,
            path: '/admin/applications'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching applications'
        });
    }
};

// @desc    Get application details
// @route   GET /admin/applications/:id
// @access  Private/Admin
exports.getApplicationDetails = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id)
            .populate('user', 'firstName lastName email')
            .populate('bursary');

        if (!application) {
            return res.render('error', {
                message: 'Application not found'
            });
        }

        res.render('admin/applications/show', {
            layout: 'layouts/admin',
            application,
            path: '/admin/applications'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching application'
        });
    }
};

// @desc    Update application status
// @route   PUT /admin/applications/:id/status
// @access  Private/Admin
exports.updateApplicationStatus = async (req, res) => {
    try {
        const { status, rejectionReason, adminNotes } = req.body;
        const application = await Application.findById(req.params.id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: 'Application not found'
            });
        }

        application.status = status;
        if (rejectionReason) application.rejectionReason = rejectionReason;
        if (adminNotes) application.adminNotes = adminNotes;

        await application.save();

        // TODO: Send notification to user about status update

        res.status(200).json({
            success: true,
            message: 'Application status updated successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error updating application status'
        });
    }
};

// @desc    Get bursary management page
// @route   GET /admin/bursaries
// @access  Private/Admin
exports.getBursaries = async (req, res) => {
    try {
        const bursaries = await Bursary.find()
            .populate('createdBy', 'firstName lastName')
            .sort('-createdAt');

        res.render('admin/bursaries/index', {
            layout: 'layouts/admin',
            bursaries,
            path: '/admin/bursaries'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching bursaries'
        });
    }
};

// @desc    Get create bursary form
// @route   GET /admin/bursaries/create
// @access  Private/Admin
exports.getCreateBursaryForm = (req, res) => {
    res.render('admin/bursaries/create', {
        layout: 'layouts/admin',
        path: '/admin/bursaries'
    });
};

// @desc    Create new bursary
// @route   POST /admin/bursaries
// @access  Private/Admin
exports.createBursary = async (req, res) => {
    try {
        req.body.createdBy = req.user._id;
        const bursary = await Bursary.create(req.body);
        
        res.redirect('/admin/bursaries');
    } catch (err) {
        console.error(err);
        res.render('admin/bursaries/create', {
            layout: 'layouts/admin',
            error: 'Error creating bursary',
            data: req.body,
            path: '/admin/bursaries'
        });
    }
};

// @desc    Get edit bursary form
// @route   GET /admin/bursaries/:id/edit
// @access  Private/Admin
exports.getEditBursaryForm = async (req, res) => {
    try {
        const bursary = await Bursary.findById(req.params.id);

        if (!bursary) {
            return res.render('error', {
                message: 'Bursary not found'
            });
        }

        res.render('admin/bursaries/edit', {
            layout: 'layouts/admin',
            bursary,
            path: '/admin/bursaries'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching bursary'
        });
    }
};

// @desc    Update bursary
// @route   PUT /admin/bursaries/:id
// @access  Private/Admin
exports.updateBursary = async (req, res) => {
    try {
        const bursary = await Bursary.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        if (!bursary) {
            return res.status(404).json({
                success: false,
                message: 'Bursary not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Bursary updated successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error updating bursary'
        });
    }
};

// @desc    Delete bursary
// @route   DELETE /admin/bursaries/:id
// @access  Private/Admin
exports.deleteBursary = async (req, res) => {
    try {
        const bursary = await Bursary.findById(req.params.id);

        if (!bursary) {
            return res.status(404).json({
                success: false,
                message: 'Bursary not found'
            });
        }

        // Soft delete by setting isDeleted flag
        bursary.isDeleted = true;
        await bursary.save();

        res.status(200).json({
            success: true,
            message: 'Bursary deleted successfully'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: 'Error deleting bursary'
        });
    }
};

// @desc    Get analytics and reports
// @route   GET /admin/analytics
// @access  Private/Admin
exports.getAnalytics = async (req, res) => {
    try {
        const analytics = {
            totalBursaries: await Bursary.countDocuments({ isDeleted: false }),
            totalApplications: await Application.countDocuments(),
            totalApprovedApplications: await Application.countDocuments({ status: 'approved' }),
            totalRejectedApplications: await Application.countDocuments({ status: 'rejected' }),
            approvalRate: 0,
            totalFundsDisbursed: 0
        };

        // Calculate approval rate
        if (analytics.totalApplications > 0) {
            analytics.approvalRate = (analytics.totalApprovedApplications / analytics.totalApplications * 100).toFixed(2);
        }

        // Calculate total funds disbursed
        const approvedApplications = await Application.find({ status: 'approved' }).populate('bursary', 'amount');
        analytics.totalFundsDisbursed = approvedApplications.reduce((total, app) => total + (app.bursary?.amount || 0), 0);

        res.render('admin/analytics', {
            layout: 'layouts/admin',
            analytics,
            path: '/admin/analytics'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching analytics'
        });
    }
}; 