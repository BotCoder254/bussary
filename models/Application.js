const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    bursary: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Bursary',
        required: true
    },
    academicDetails: {
        institution: {
            type: String,
            required: [true, 'Please provide your institution name']
        },
        course: {
            type: String,
            required: [true, 'Please provide your course name']
        },
        currentYear: {
            type: String,
            required: [true, 'Please provide your current year of study']
        },
        averageGrade: {
            type: String,
            required: [true, 'Please provide your average grade']
        }
    },
    financialDetails: {
        familyIncome: {
            type: Number,
            required: [true, 'Please provide your family income']
        },
        dependents: {
            type: Number,
            required: [true, 'Please provide number of dependents']
        },
        otherFunding: {
            type: Boolean,
            default: false
        },
        otherFundingDetails: String
    },
    documents: {
        idProof: {
            type: String,
            required: [true, 'Please upload ID proof']
        },
        academicRecords: {
            type: String,
            required: [true, 'Please upload academic records']
        },
        incomeProof: {
            type: String,
            required: [true, 'Please upload income proof']
        },
        otherDocuments: [String]
    },
    status: {
        type: String,
        enum: ['pending', 'under_review', 'approved', 'rejected'],
        default: 'pending'
    },
    adminNotes: String,
    rejectionReason: String,
    submittedAt: {
        type: Date,
        default: Date.now
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Prevent multiple applications for same bursary
applicationSchema.index({ user: 1, bursary: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema); 