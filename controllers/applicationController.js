const Application = require('../models/Application');
const Bursary = require('../models/Bursary');

// @desc    Get application form
// @route   GET /applications/new
// @access  Private
exports.getApplicationForm = async (req, res) => {
    try {
        const bursary = await Bursary.findById(req.query.bursary);
        
        if (!bursary) {
            return res.render('error', {
                message: 'Bursary not found'
            });
        }

        // Check if user has already applied
        const existingApplication = await Application.findOne({
            user: req.user._id,
            bursary: bursary._id
        });

        if (existingApplication) {
            return res.redirect(`/applications/${existingApplication._id}`);
        }

        res.render('applications/new', {
            bursary,
            path: '/applications'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error loading application form'
        });
    }
};

// @desc    Submit application
// @route   POST /applications
// @access  Private
exports.submitApplication = async (req, res) => {
    try {
        // Add user and files to request body
        req.body.user = req.user._id;
        req.body.documents = {
            idProof: req.files.idProof[0].path,
            academicRecords: req.files.academicRecords[0].path,
            incomeProof: req.files.incomeProof[0].path,
            otherDocuments: req.files.otherDocuments ? req.files.otherDocuments.map(file => file.path) : []
        };

        const application = await Application.create(req.body);
        
        res.redirect(`/applications/${application._id}/confirmation`);
    } catch (err) {
        console.error(err);
        res.render('applications/new', {
            error: 'Error submitting application',
            data: req.body,
            path: '/applications'
        });
    }
};

// @desc    Get application confirmation
// @route   GET /applications/:id/confirmation
// @access  Private
exports.getApplicationConfirmation = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id)
            .populate('bursary')
            .populate('user', 'firstName lastName email');

        if (!application) {
            return res.render('error', {
                message: 'Application not found'
            });
        }

        res.render('applications/confirmation', {
            application,
            path: '/applications'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error loading confirmation'
        });
    }
};

// @desc    Get my applications
// @route   GET /applications/my
// @access  Private
exports.getMyApplications = async (req, res) => {
    try {
        const applications = await Application.find({ user: req.user._id })
            .populate('bursary')
            .sort('-createdAt');

        res.render('applications/my-applications', {
            applications,
            path: '/applications'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching applications'
        });
    }
};

// @desc    Get application details
// @route   GET /applications/:id
// @access  Private
exports.getApplicationDetails = async (req, res) => {
    try {
        const application = await Application.findById(req.params.id)
            .populate('bursary')
            .populate('user', 'firstName lastName email');

        if (!application) {
            return res.render('error', {
                message: 'Application not found'
            });
        }

        // Check if user owns the application or is admin
        if (application.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.render('error', {
                message: 'Not authorized'
            });
        }

        res.render('applications/show', {
            application,
            path: '/applications'
        });
    } catch (err) {
        console.error(err);
        res.render('error', {
            message: 'Error fetching application'
        });
    }
}; 