const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/config');

// Protect routes
exports.protect = async (req, res, next) => {
  let token;

  // Check for token in headers
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Get token from header
    token = req.headers.authorization.split(' ')[1];
  }

  // Check if no token
  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized, no token',
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET);

    try {
      // Find user in MongoDB
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (dbError) {
      console.error('Database error in auth middleware:', dbError);
      
      // If MongoDB is unavailable, check special cases
      if (decoded.id === 'demo-user') {
        // It's our demo user
        req.user = {
          _id: 'demo-user',
          name: 'Demo User',
          email: 'demo@example.com',
          farmLocation: 'Demo Farm',
          role: 'user',
          isDemo: true
        };
        next();
        return;
      }
      
      // Check if it's a temp user ID format (if we had a format)
      // For now just assume it's a temp user if not found in DB
      // In a real app, you'd want a more reliable check
      req.user = {
        _id: decoded.id,
        isTemp: true,
      };
      next();
    }
  } catch (error) {
    res.status(401).json({
      success: false,
      message: 'Not authorized, token failed',
    });
  }
};

// Admin middleware
exports.admin = (req, res, next) => {
  console.log('Admin middleware check - User:', req.user);
  
  if (req.user && req.user.role === 'admin') {
    console.log('Admin access granted for user:', req.user.email || req.user._id);
    next();
  } else {
    console.log('Admin access denied for user:', req.user ? (req.user.email || req.user._id) : 'unknown');
    res.status(403).json({
      success: false,
      message: 'Not authorized as an admin',
    });
  }
}; 