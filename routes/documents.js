const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
    upload,
    uploadDocument,
    getPreview,
    downloadDocument,
    updateDocumentStatus,
    deleteDocument
} = require('../controllers/documentController');

// Protect all routes
router.use(protect);

// Upload document
router.post('/upload', upload.single('file'), uploadDocument);

// Get document preview
router.get('/:id/preview', getPreview);

// Download document
router.get('/:id/download', downloadDocument);

// Admin only routes
router.use(authorize('admin'));

// Update document status
router.put('/:id/status', updateDocumentStatus);

// Delete document
router.delete('/:id', deleteDocument);

module.exports = router; 