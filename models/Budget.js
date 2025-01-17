const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
    academicYear: {
        type: String,
        required: true
    },
    totalBudget: {
        type: Number,
        required: true
    },
    allocatedAmount: {
        type: Number,
        default: 0
    },
    remainingAmount: {
        type: Number,
        required: true
    },
    allocations: [{
        application: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Application',
            required: true
        },
        amount: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            enum: ['pending', 'approved', 'disbursed'],
            default: 'pending'
        },
        dateAllocated: {
            type: Date,
            default: Date.now
        },
        notes: String,
        allocatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        }
    }],
    status: {
        type: String,
        enum: ['active', 'closed'],
        default: 'active'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update timestamps
budgetSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    next();
});

// Calculate remaining amount before saving
budgetSchema.pre('save', function(next) {
    this.remainingAmount = this.totalBudget - this.allocatedAmount;
    next();
});

// Method to allocate funds to an application
budgetSchema.methods.allocateFunds = function(applicationId, amount, userId, notes = '') {
    if (amount > this.remainingAmount) {
        throw new Error('Insufficient funds in budget');
    }

    this.allocations.push({
        application: applicationId,
        amount: amount,
        allocatedBy: userId,
        notes: notes
    });

    this.allocatedAmount += amount;
    this.remainingAmount = this.totalBudget - this.allocatedAmount;

    return this.save();
};

const Budget = mongoose.model('Budget', budgetSchema);

module.exports = Budget; 