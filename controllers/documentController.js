const Document = require('../models/Document');
const path = require('path');
const fs = require('fs').promises;
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

// Configure multer for file upload
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'uploads/documents';
        // Create directory if it doesn't exist
        fs.mkdir(uploadDir, { recursive: true })
            .then(() => cb(null, uploadDir))
            .catch(err => cb(err));
    },
    filename: function (req, file, cb) {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only images, PDFs, Word documents, and Excel files are allowed.'), false);
    }
};

exports.upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    }
});

// Upload document
exports.uploadDocument = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
        }

        const document = await Document.create({
            fileName: req.file.filename,
            originalName: req.file.originalname,
            fileType: req.file.mimetype,
            fileSize: req.file.size,
            filePath: req.file.path,
            documentType: req.body.documentType,
            application: req.body.applicationId,
            uploadedBy: req.user._id
        });

        res.status(201).json({
            success: true,
            data: document
        });
    } catch (err) {
        console.error('Error uploading document:', err);
        res.status(500).json({
            success: false,
            message: 'Error uploading document',
            error: err.message
        });
    }
};

// Get document preview
exports.getPreview = async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user has permission to view this document
        if (document.uploadedBy.toString() !== req.user._id.toString() && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this document'
            });
        }

        res.sendFile(path.resolve(document.filePath));
    } catch (err) {
        console.error('Error getting document preview:', err);
        res.status(500).json({
            success: false,
            message: 'Error getting document preview',
            error: err.message
        });
    }
};

// Download document
exports.downloadDocument = async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user has permission to download this document
        if (document.uploadedBy.toString() !== req.user._id.toString() && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to download this document'
            });
        }

        res.download(document.filePath, document.originalName);
    } catch (err) {
        console.error('Error downloading document:', err);
        res.status(500).json({
            success: false,
            message: 'Error downloading document',
            error: err.message
        });
    }
};

// Update document status (admin only)
exports.updateDocumentStatus = async (req, res) => {
    try {
        const document = await Document.findByIdAndUpdate(
            req.params.id,
            {
                status: req.body.status,
                verificationNotes: req.body.notes,
                updatedBy: req.user._id
            },
            { new: true }
        );

        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        res.json({
            success: true,
            data: document
        });
    } catch (err) {
        console.error('Error updating document status:', err);
        res.status(500).json({
            success: false,
            message: 'Error updating document status',
            error: err.message
        });
    }
};

// Delete document
exports.deleteDocument = async (req, res) => {
    try {
        const document = await Document.findById(req.params.id);
        
        if (!document) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        // Check if user has permission to delete this document
        if (document.uploadedBy.toString() !== req.user._id.toString() && 
            req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to delete this document'
            });
        }

        // Delete file from storage
        await fs.unlink(document.filePath);
        
        // Delete document from database
        await document.remove();

        res.json({
            success: true,
            message: 'Document deleted successfully'
        });
    } catch (err) {
        console.error('Error deleting document:', err);
        res.status(500).json({
            success: false,
            message: 'Error deleting document',
            error: err.message
        });
    }
}; 