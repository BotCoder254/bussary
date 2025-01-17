const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
    fileName: {
        type: String,
        required: [true, 'File name is required']
    },
    originalName: {
        type: String,
        required: [true, 'Original file name is required']
    },
    fileType: {
        type: String,
        required: [true, 'File type is required']
    },
    fileSize: {
        type: Number,
        required: [true, 'File size is required']
    },
    filePath: {
        type: String,
        required: [true, 'File path is required']
    },
    documentType: {
        type: String,
        required: [true, 'Document type is required'],
        enum: ['transcript', 'id_document', 'income_proof', 'admission_letter', 'other']
    },
    application: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Application',
        required: true
    },
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    verificationNotes: {
        type: String
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for file size in human readable format
documentSchema.virtual('humanFileSize').get(function() {
    const bytes = this.fileSize;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Byte';
    const i = parseInt(Math.floor(Math.log(bytes) / Math.log(1024)));
    return Math.round(bytes / Math.pow(1024, i), 2) + ' ' + sizes[i];
});

// Virtual for file extension
documentSchema.virtual('fileExtension').get(function() {
    return this.fileName.split('.').pop().toLowerCase();
});

// Virtual for preview support
documentSchema.virtual('supportsPreview').get(function() {
    const previewableTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];
    return previewableTypes.includes(this.fileType);
});

// Virtual for icon class based on file type
documentSchema.virtual('iconClass').get(function() {
    const fileType = this.fileType;
    if (fileType.startsWith('image/')) return 'fa-file-image';
    if (fileType === 'application/pdf') return 'fa-file-pdf';
    if (fileType.includes('word')) return 'fa-file-word';
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return 'fa-file-excel';
    return 'fa-file-alt';
});

module.exports = mongoose.model('Document', documentSchema); 