const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes
exports.protect = async (req, res, next) => {
  try {
    let token;

    if (req.cookies.token) {
      token = req.cookies.token;
    }

    // Make sure token exists
    if (!token) {
      return res.redirect('/login');
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database
      const user = await User.findById(decoded.id);
      
      // Check if user still exists
      if (!user) {
        return res.redirect('/login');
      }

      // Check if user is active
      if (!user.isActive) {
        res.cookie('token', 'none', {
          expires: new Date(Date.now() + 10 * 1000),
          httpOnly: true
        });
        return res.redirect('/login?error=Account+is+inactive');
      }

      // Add user to request object
      req.user = user;
      next();
    } catch (err) {
      return res.redirect('/login');
    }
  } catch (err) {
    return res.redirect('/login');
  }
};

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).render('error', {
        message: 'You are not authorized to access this resource',
        error: {
          status: 403,
          stack: 'Forbidden: Insufficient role permissions'
        }
      });
    }
    next();
  };
};

// Check for specific permissions
exports.requirePermission = (...permissions) => {
  return (req, res, next) => {
    if (!req.user.hasAnyPermission(permissions)) {
      return res.status(403).render('error', {
        message: 'You do not have permission to perform this action',
        error: {
          status: 403,
          stack: 'Forbidden: Insufficient permissions'
        }
      });
    }
    next();
  };
};

// Set local variables for views
exports.setLocals = async (req, res, next) => {
  try {
    let token = req.cookies.token;
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        res.locals.user = user;
        res.locals.userPermissions = user.permissions;
      } else {
        res.locals.user = null;
        res.locals.userPermissions = [];
      }
    }
    next();
  } catch (err) {
    res.locals.user = null;
    res.locals.userPermissions = [];
    next();
  }
}; 