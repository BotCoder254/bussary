const User = require('../models/User');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Configure nodemailer with Gmail SMTP
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Verify email configuration
transporter.verify(function(error, success) {
    if (error) {
        console.error('Email configuration error:', error);
    } else {
        console.log('Email server is ready to send messages');
    }
});

exports.getLogin = (req, res) => {
    res.render('auth/login', {
        layout: 'layouts/auth',
        title: 'Login - Bursary Management System'
    });
};

exports.getRegister = (req, res) => {
    res.render('auth/register', {
        layout: 'layouts/auth',
        title: 'Register - Bursary Management System'
    });
};

exports.register = async (req, res) => {
    try {
        const { firstName, lastName, email, password, confirmPassword } = req.body;

        if (password !== confirmPassword) {
            return res.render('auth/register', {
                layout: 'layouts/auth',
                error: 'Passwords do not match',
                title: 'Register - Bursary Management System'
            });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.render('auth/register', {
                layout: 'layouts/auth',
                error: 'Email already registered',
                title: 'Register - Bursary Management System'
            });
        }

        // Create user without verification first
        const user = await User.create({
            firstName,
            lastName,
            email,
            password,
            isVerified: false
        });

        // Generate verification token after user is created
        const verificationToken = crypto.randomBytes(32).toString('hex');
        user.verificationToken = verificationToken;
        await user.save();

        // Attempt to send verification email
        try {
            const verificationUrl = `${process.env.BASE_URL}/auth/verify-email/${verificationToken}`;
            await transporter.sendMail({
                from: `"${process.env.EMAIL_FROM_NAME}" <${process.env.EMAIL_FROM_ADDRESS}>`,
                to: email,
                subject: 'Verify Your Email',
                html: `
                    <h1>Email Verification</h1>
                    <p>Hi ${firstName},</p>
                    <p>Please click the link below to verify your email address:</p>
                    <a href="${verificationUrl}">${verificationUrl}</a>
                    <p>This link will expire in 24 hours.</p>
                `
            });
        } catch (emailError) {
            console.error('Failed to send verification email:', emailError);
        }

        // Redirect to login page
        res.render('auth/login', {
            layout: 'layouts/auth',
            success: 'Registration successful. Please check your email to verify your account.',
            title: 'Login - Bursary Management System'
        });
    } catch (err) {
        console.error('Registration error:', err);
        res.render('auth/register', {
            layout: 'layouts/auth',
            error: 'Error registering user',
            title: 'Register - Bursary Management System'
        });
    }
};

exports.verifyEmail = async (req, res) => {
    try {
        const user = await User.findOne({ verificationToken: req.params.token });
        
        if (!user) {
            return res.render('auth/verify-email', {
                layout: 'layouts/auth',
                verified: false,
                title: 'Email Verification - Bursary Management System'
            });
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        await user.save();

        res.render('auth/verify-email', {
            layout: 'layouts/auth',
            verified: true,
            title: 'Email Verification - Bursary Management System'
        });
    } catch (err) {
        console.error(err);
        res.render('auth/verify-email', {
            layout: 'layouts/auth',
            verified: false,
            title: 'Email Verification - Bursary Management System'
        });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.render('auth/login', {
                layout: 'layouts/auth',
                error: 'Invalid email or password',
                title: 'Login - Bursary Management System'
            });
        }

        const isMatch = await user.matchPassword(password);
        if (!isMatch) {
            return res.render('auth/login', {
                layout: 'layouts/auth',
                error: 'Invalid email or password',
                title: 'Login - Bursary Management System'
            });
        }

        if (!user.isVerified) {
            return res.render('auth/login', {
                layout: 'layouts/auth',
                error: 'Please verify your email before logging in',
                title: 'Login - Bursary Management System'
            });
        }

        req.session.user = {
            id: user._id,
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            role: user.role
        };

        res.redirect('/dashboard');
    } catch (err) {
        console.error(err);
        res.render('auth/login', {
            layout: 'layouts/auth',
            error: 'Error logging in',
            title: 'Login - Bursary Management System'
        });
    }
};

exports.logout = (req, res) => {
    req.session.destroy(() => {
        res.redirect('/auth/login');
    });
}; 