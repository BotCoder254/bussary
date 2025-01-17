const nodemailer = require('nodemailer');
const ejs = require('ejs');
const path = require('path');
const crypto = require('crypto');
const User = require('../models/User');

// Create Gmail transporter
const createTransporter = () => {
    // Gmail SMTP configuration
    return nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false, // true for 465, false for other ports
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS // This should be an app-specific password
        },
        tls: {
            rejectUnauthorized: false // Only use this in development
        }
    });
};

// Initialize transporter
const transporter = createTransporter();

// Verify transporter connection
transporter.verify((error, success) => {
    if (error) {
        console.error('SMTP connection error:', error);
    } else {
        console.log('SMTP server is ready to send emails');
    }
});

// Render email template
const renderTemplate = async (templateName, data) => {
    const templatePath = path.join(__dirname, '..', 'views', 'emails', `${templateName}.ejs`);
    return await ejs.renderFile(templatePath, data);
};

// Send email helper function
const sendEmail = async (to, subject, html) => {
    try {
        const mailOptions = {
            from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.SMTP_USER}>`,
            to,
            subject,
            html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent:', info.messageId);
        return true;
    } catch (err) {
        console.error('Error sending email:', err);
        return false;
    }
};

// Send welcome email with verification link
exports.sendWelcomeEmail = async (user) => {
    try {
        // Generate verification token
        const verificationToken = crypto.randomBytes(32).toString('hex');
        const verificationUrl = `${process.env.BASE_URL}/auth/verify-email/${verificationToken}`;

        // Save verification token to user
        user.emailVerificationToken = verificationToken;
        user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
        await user.save();

        // Render email template
        const html = await renderTemplate('welcome', {
            user,
            verificationUrl
        });

        // Send email
        return await sendEmail(
            user.email,
            'Welcome to Bursary Management System - Verify Your Email',
            html
        );
    } catch (err) {
        console.error('Error sending welcome email:', err);
        return false;
    }
};

// Send password reset email
exports.sendPasswordResetEmail = async (user) => {
    try {
        // Generate reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetUrl = `${process.env.BASE_URL}/auth/reset-password/${resetToken}`;

        // Save reset token to user
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 60 * 60 * 1000; // 1 hour
        await user.save();

        // Render email template
        const html = await renderTemplate('reset-password', {
            user,
            resetUrl
        });

        // Send email
        return await sendEmail(
            user.email,
            'Reset Your Password',
            html
        );
    } catch (err) {
        console.error('Error sending password reset email:', err);
        return false;
    }
};

// Send application status update email
exports.sendApplicationStatusEmail = async (application) => {
    try {
        // Populate application with user and bursary details
        await application.populate('user bursary');

        const applicationUrl = `${process.env.BASE_URL}/applications/${application._id}`;

        // Render email template
        const html = await renderTemplate('application-status', {
            user: application.user,
            application,
            applicationUrl
        });

        // Send email
        return await sendEmail(
            application.user.email,
            `Bursary Application Status Update - ${application.status.charAt(0).toUpperCase() + application.status.slice(1)}`,
            html
        );
    } catch (err) {
        console.error('Error sending application status email:', err);
        return false;
    }
};

// Verify email
exports.verifyEmail = async (token) => {
    try {
        const user = await User.findOne({
            emailVerificationToken: token,
            emailVerificationExpires: { $gt: Date.now() }
        });

        if (!user) {
            return {
                success: false,
                message: 'Invalid or expired verification token'
            };
        }

        user.emailVerified = true;
        user.emailVerificationToken = undefined;
        user.emailVerificationExpires = undefined;
        await user.save();

        return {
            success: true,
            message: 'Email verified successfully'
        };
    } catch (err) {
        console.error('Error verifying email:', err);
        return {
            success: false,
            message: 'Error verifying email'
        };
    }
};

// Reset password
exports.resetPassword = async (token, newPassword) => {
    try {
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return {
                success: false,
                message: 'Invalid or expired reset token'
            };
        }

        user.password = newPassword;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        return {
            success: true,
            message: 'Password reset successfully'
        };
    } catch (err) {
        console.error('Error resetting password:', err);
        return {
            success: false,
            message: 'Error resetting password'
        };
    }
}; 