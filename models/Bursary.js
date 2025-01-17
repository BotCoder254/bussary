const mongoose = require('mongoose');

const bursarySchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title']
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    amount: {
        type: Number,
        required: [true, 'Please add an amount']
    },
    targetGroup: {
        type: String,
        required: [true, 'Please specify target group']
    },
    institution: {
        type: String,
        required: [true, 'Please specify institution']
    },
    academicYear: {
        type: String,
        required: [true, 'Please specify academic year']
    },
    applicationDeadline: {
        type: Date,
        required: [true, 'Please specify application deadline']
    },
    isActive: {
        type: Boolean,
        default: true
    },
    status: {
        type: String,
        enum: ['open', 'closed', 'draft'],
        default: 'draft'
    },
    totalFunds: {
        type: Number,
        required: [true, 'Please specify total funds available']
    },
    allocatedFunds: {
        type: Number,
        default: 0
    },
    applicationCount: {
        type: Number,
        default: 0
    },
    eligibilityCriteria: [{
        type: String,
        required: true
    }],
    requiredDocuments: [{
        type: String,
        required: true
    }],
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtual for checking if deadline has passed
bursarySchema.virtual('isExpired').get(function() {
    return Date.now() > this.applicationDeadline;
});

// Virtual for remaining days
bursarySchema.virtual('remainingDays').get(function() {
    if (this.isExpired) return 0;
    const now = new Date();
    const deadline = new Date(this.applicationDeadline);
    const diffTime = Math.abs(deadline - now);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for funds utilization percentage
bursarySchema.virtual('fundsUtilization').get(function() {
    return ((this.allocatedFunds / this.totalFunds) * 100).toFixed(2);
});

// Method to check if applications can be accepted
bursarySchema.methods.canAcceptApplications = function() {
    return this.isActive && this.status === 'open' && !this.isExpired;
};

// Method to manually reopen applications
bursarySchema.methods.reopenApplications = async function() {
    this.status = 'open';
    this.applicationDeadline = new Date(Date.now() + (7 * 24 * 60 * 60 * 1000)); // Extend by 7 days
    await this.save();
};

// Pre-save middleware to check deadline and update status
bursarySchema.pre('save', function(next) {
    if (this.isExpired && this.status === 'open') {
        this.status = 'closed';
    }
    next();
});

module.exports = mongoose.model('Bursary', bursarySchema); 