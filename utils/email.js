const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Send verification email
exports.sendVerificationEmail = async (email, token) => {
    const verificationUrl = `${process.env.BASE_URL}/auth/verify/${token}`;

    const message = {
        from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
        to: email,
        subject: 'Email Verification',
        html: `
            <h1>Verify Your Email</h1>
            <p>Thank you for registering! Please click the link below to verify your email address.</p>
            <p><a href="${verificationUrl}">Click here to verify your email</a></p>
            <p>This link will expire in 24 hours.</p>
            <p>If you did not request this verification, please ignore this email.</p>
        `
    };

    try {
        await transporter.sendMail(message);
    } catch (err) {
        console.error('Error sending verification email:', err);
        throw new Error('Error sending verification email');
    }
};

// Send password reset email
exports.sendPasswordResetEmail = async (email, token) => {
    const resetUrl = `${process.env.BASE_URL}/auth/reset-password/${token}`;

    const message = {
        from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
        to: email,
        subject: 'Password Reset Request',
        html: `
            <h1>Reset Your Password</h1>
            <p>You are receiving this email because you (or someone else) has requested a password reset.</p>
            <p><a href="${resetUrl}">Click here to reset your password</a></p>
            <p>This link will expire in 1 hour.</p>
            <p>If you did not request this reset, please ignore this email.</p>
        `
    };

    try {
        await transporter.sendMail(message);
    } catch (err) {
        console.error('Error sending password reset email:', err);
        throw new Error('Error sending password reset email');
    }
};

// Send application status update email
exports.sendApplicationStatusEmail = async (email, applicationId, status) => {
    const message = {
        from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
        to: email,
        subject: 'Application Status Update',
        html: `
            <h1>Application Status Update</h1>
            <p>Your application (ID: ${applicationId}) status has been updated to: ${status}</p>
            <p><a href="${process.env.BASE_URL}/applications/${applicationId}">View your application</a></p>
        `
    };

    try {
        await transporter.sendMail(message);
    } catch (err) {
        console.error('Error sending status update email:', err);
        throw new Error('Error sending status update email');
    }
};

// Send bursary allocation email
exports.sendBursaryAllocationEmail = async (email, applicationId, amount) => {
    const message = {
        from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
        to: email,
        subject: 'Bursary Allocation Notification',
        html: `
            <h1>Bursary Allocation</h1>
            <p>Congratulations! Your application (ID: ${applicationId}) has been allocated a bursary amount of ${amount}.</p>
            <p><a href="${process.env.BASE_URL}/applications/${applicationId}">View your application</a></p>
        `
    };

    try {
        await transporter.sendMail(message);
    } catch (err) {
        console.error('Error sending allocation email:', err);
        throw new Error('Error sending allocation email');
    }
}; 