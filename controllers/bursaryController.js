const Bursary = require('../models/Bursary');
const Application = require('../models/Application');

// @desc    Get all bursaries
// @route   GET /bursaries
// @access  Public
exports.getActiveBursaries = async (req, res) => {
    try {
        const bursaries = await Bursary.find()
            .sort('-createdAt')
            .populate('createdBy', 'firstName lastName');

        res.render('bursaries/index', {
            bursaries,
            path: '/bursaries'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching bursaries'
        });
    }
};

// @desc    Get single bursary
// @route   GET /bursaries/:id
// @access  Public
exports.getBursaryDetails = async (req, res) => {
    try {
        const bursary = await Bursary.findById(req.params.id)
            .populate('createdBy', 'firstName lastName');

        if (!bursary) {
            return res.render('error', {
                message: 'Bursary not found'
            });
        }

        const canApply = bursary.canAcceptApplications();
        const hasApplied = req.user ? 
            await Application.exists({ user: req.user._id, bursary: bursary._id }) : 
            false;

        res.render('bursaries/show', {
            bursary,
            canApply,
            hasApplied,
            path: '/bursaries'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching bursary'
        });
    }
};

// @desc    Get create bursary form
// @route   GET /admin/bursaries/create
// @access  Private/Admin
exports.getCreateBursary = (req, res) => {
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
            path: '/admin/bursaries',
            error: 'Error creating bursary',
            data: req.body
        });
    }
};

// @desc    Get edit bursary form
// @route   GET /admin/bursaries/:id/edit
// @access  Private/Admin
exports.getEditBursary = async (req, res) => {
    try {
        const bursary = await Bursary.findById(req.params.id);

        if (!bursary) {
            return res.render('error', {
                message: 'Bursary not found'
            });
        }

        res.render('admin/bursaries/edit', {
            layout: 'layouts/admin',
            path: '/admin/bursaries',
            bursary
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
        let bursary = await Bursary.findById(req.params.id);

        if (!bursary) {
            return res.render('error', {
                message: 'Bursary not found'
            });
        }

        bursary = await Bursary.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.redirect('/admin/bursaries');
    } catch (err) {
        console.error(err);
        res.render('admin/bursaries/edit', {
            layout: 'layouts/admin',
            path: '/admin/bursaries',
            error: 'Error updating bursary',
            bursary: req.body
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
            return res.status(404).json({ success: false, message: 'Bursary not found' });
        }

        await bursary.remove();

        res.status(200).json({ success: true, message: 'Bursary deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error deleting bursary' });
    }
};

// @desc    Reopen bursary applications
// @route   PUT /admin/bursaries/:id/reopen
// @access  Private/Admin
exports.reopenBursary = async (req, res) => {
    try {
        const bursary = await Bursary.findById(req.params.id);

        if (!bursary) {
            return res.status(404).json({ success: false, message: 'Bursary not found' });
        }

        await bursary.reopenApplications();

        res.status(200).json({ 
            success: true, 
            message: 'Bursary reopened successfully',
            deadline: bursary.applicationDeadline,
            status: bursary.status
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Error reopening bursary' });
    }
};

// @desc    Get all bursaries (Admin)
// @route   GET /admin/bursaries
// @access  Private/Admin
exports.getAllBursaries = async (req, res) => {
    try {
        const bursaries = await Bursary.find()
            .sort('-createdAt')
            .populate('createdBy', 'firstName lastName');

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