const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/documents');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${path.basename(file.originalname)}`);
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|pdf/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (extname && mimetype) {
            return cb(null, true);
        }
        cb(new Error('Only .jpeg, .jpg, .png and .pdf format allowed!'));
    }
});

const {
    getApplicationForm,
    submitApplication,
    getApplicationConfirmation,
    getMyApplications,
    getApplicationDetails
} = require('../controllers/applicationController');

// Protect all application routes
router.use(protect);

// Get application form
router.get('/new', getApplicationForm);

// Submit application
router.post('/', upload.fields([
    { name: 'idProof', maxCount: 1 },
    { name: 'academicRecords', maxCount: 1 },
    { name: 'incomeProof', maxCount: 1 },
    { name: 'otherDocuments', maxCount: 3 }
]), submitApplication);

// Get application confirmation
router.get('/:id/confirmation', getApplicationConfirmation);

// Get my applications
router.get('/my', getMyApplications);

// Get application details
router.get('/:id', getApplicationDetails);

module.exports = router; 