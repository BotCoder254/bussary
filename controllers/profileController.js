const User = require('../models/User');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for profile image uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const uploadDir = 'public/uploads/profiles';
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, `${req.user._id}-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: function (req, file, cb) {
        const filetypes = /jpeg|jpg|png/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        if (mimetype && extname) {
            return cb(null, true);
        }
        cb(new Error('Only .png, .jpg and .jpeg format allowed!'));
    }
}).single('profileImage');

// Get profile page
exports.getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.render('profile/index', {
            user,
            path: '/profile',
            layout: req.user.role === 'admin' ? 'layouts/admin' : 'layouts/dashboard'
        });
    } catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).render('error', {
            message: 'Error fetching profile',
            error: err
        });
    }
};

// Update profile
exports.updateProfile = async (req, res) => {
    try {
        upload(req, res, async function(err) {
            if (err) {
                return res.status(400).json({ 
                    success: false, 
                    message: err.message 
                });
            }

            const { firstName, lastName, email, phone } = req.body;
            const updateData = { firstName, lastName, email, phone };

            // If a new profile image was uploaded
            if (req.file) {
                // Delete old profile image if it exists
                if (req.user.profileImage) {
                    const oldImagePath = path.join('public', req.user.profileImage);
                    if (fs.existsSync(oldImagePath)) {
                        fs.unlinkSync(oldImagePath);
                    }
                }
                updateData.profileImage = `/uploads/profiles/${req.file.filename}`;
            }

            const user = await User.findByIdAndUpdate(
                req.user._id,
                updateData,
                { new: true, runValidators: true }
            );

            res.json({ 
                success: true, 
                message: 'Profile updated successfully',
                user
            });
        });
    } catch (err) {
        console.error('Error updating profile:', err);
        res.status(500).json({ 
            success: false, 
            message: 'Error updating profile' 
        });
    }
}; 