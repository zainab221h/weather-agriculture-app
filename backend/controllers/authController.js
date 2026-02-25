const jwt = require('jsonwebtoken');
const User = require('../models/User');
const config = require('../config/config');

// Store temporary users in memory when MongoDB is unavailable
const tempUsers = [];

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, config.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Generate a random ID for temp users
const generateTempId = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res) => {
  try {
    const { name, email, password, farmLocation } = req.body;

    try {
      // Try to use MongoDB first
      // Check if user exists
      const userExists = await User.findOne({ email });
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'User already exists',
        });
      }

      // Create user
      const user = await User.create({
        name,
        email,
        password,
        farmLocation: farmLocation || '',
      });

      if (user) {
        return res.status(201).json({
          success: true,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            farmLocation: user.farmLocation,
            role: user.role,
          },
          token: generateToken(user._id),
        });
      }
    } catch (dbError) {
      console.error('Database error during registration:', dbError);
      // Fallback to in-memory storage
      
      // Check if email already exists in temporary users
      const existingTempUser = tempUsers.find(user => user.email === email);
      if (existingTempUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists',
        });
      }
      
      // Create a temp user
      const tempId = generateTempId();
      const tempUser = {
        _id: tempId,
        name,
        email,
        password, // In a real app, you'd hash this
        farmLocation: farmLocation || '',
        role: 'user',
        isTemp: true
      };
      
      tempUsers.push(tempUser);
      
      return res.status(201).json({
        success: true,
        user: {
          _id: tempUser._id,
          name: tempUser.name,
          email: tempUser.email,
          farmLocation: tempUser.farmLocation,
          role: tempUser.role,
          isTemp: true
        },
        token: generateToken(tempUser._id),
        note: 'Using temporary account due to database unavailability. Data may not persist when the server restarts.'
      });
    }
    
    // If we get here, something went wrong but not a database error
    res.status(400).json({
      success: false,
      message: 'Invalid user data',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Login user & get token
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    try {
      // Try MongoDB first
      // Check for user
      const user = await User.findOne({ email }).select('+password');
      if (user) {
        // Check if password matches
        const isMatch = await user.matchPassword(password);
        if (isMatch) {
          return res.json({
            success: true,
            user: {
              _id: user._id,
              name: user.name,
              email: user.email,
              farmLocation: user.farmLocation,
              role: user.role,
            },
            token: generateToken(user._id),
          });
        }
      }
    } catch (dbError) {
      console.error('Database error during login:', dbError);
      // Fallback to temp users
      const tempUser = tempUsers.find(user => user.email === email && user.password === password);
      if (tempUser) {
        return res.json({
          success: true,
          user: {
            _id: tempUser._id,
            name: tempUser.name,
            email: tempUser.email,
            farmLocation: tempUser.farmLocation,
            role: tempUser.role,
            isTemp: true
          },
          token: generateToken(tempUser._id),
          note: 'Using temporary account due to database unavailability. Data may not persist when the server restarts.'
        });
      }
      
      // Fallback admin account when DB is down
      if (email === 'zainabhasan123@gmail.com' && password === 'admin123') {
        const adminUser = {
          _id: 'admin-user',
          name: 'Admin User',
          email: 'zainabhasan123@gmail.com',
          farmLocation: 'Admin Office',
          role: 'admin',
          isTemp: true
        };
        
        return res.json({
          success: true,
          user: adminUser,
          token: generateToken(adminUser._id),
          note: 'Using admin account due to database unavailability.'
        });
      }
      
      // If we're here, no matching temp user
      if (email === 'demo@example.com' && password === 'password') {
        // Provide a demo account when DB is down
        const demoUser = {
          _id: 'demo-user',
          name: 'Demo User',
          email: 'demo@example.com',
          farmLocation: 'Demo Farm',
          role: 'user',
          isDemo: true
        };
        
        return res.json({
          success: true,
          user: demoUser,
          token: generateToken(demoUser._id),
          note: 'Using demo account due to database unavailability. Data may not persist when the server restarts.'
        });
      }
    }
    
    // If we get here, either no user found or password didn't match
    return res.status(401).json({
      success: false,
      message: 'Invalid credentials',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get current logged in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res) => {
  try {
    // Check if it's a temp user first (from our auth middleware)
    if (req.user.isTemp || req.user.isDemo) {
      return res.json({
        success: true,
        user: req.user
      });
    }
    
    try {
      const user = await User.findById(req.user._id);
      
      if (user) {
        return res.json({
          success: true,
          user: {
            _id: user._id,
            name: user.name,
            email: user.email,
            farmLocation: user.farmLocation,
            preferredCrops: user.preferredCrops,
            savedLocations: user.savedLocations,
            role: user.role,
          },
        });
      }
    } catch (dbError) {
      console.error('Database error getting user profile:', dbError);
      // If we can't find the user in the DB, check temp users
      const tempUser = tempUsers.find(user => user._id === req.user._id);
      if (tempUser) {
        return res.json({
          success: true,
          user: {
            _id: tempUser._id,
            name: tempUser.name,
            email: tempUser.email,
            farmLocation: tempUser.farmLocation,
            role: tempUser.role,
            isTemp: true
          },
          note: 'Using temporary account due to database unavailability.'
        });
      }
    }
    
    // If we get here, user wasn't found
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/auth/updateprofile
// @access  Private
exports.updateProfile = async (req, res) => {
  try {
    const { name, farmLocation, preferredCrops, savedLocations } = req.body;

    // Check if it's a temp user first
    if (req.user.isTemp) {
      const tempUserIndex = tempUsers.findIndex(user => user._id === req.user._id);
      if (tempUserIndex !== -1) {
        tempUsers[tempUserIndex] = {
          ...tempUsers[tempUserIndex],
          name: name || tempUsers[tempUserIndex].name,
          farmLocation: farmLocation || tempUsers[tempUserIndex].farmLocation,
          preferredCrops: preferredCrops || tempUsers[tempUserIndex].preferredCrops,
          savedLocations: savedLocations || tempUsers[tempUserIndex].savedLocations
        };
        
        return res.json({
          success: true,
          user: {
            _id: tempUsers[tempUserIndex]._id,
            name: tempUsers[tempUserIndex].name,
            email: tempUsers[tempUserIndex].email,
            farmLocation: tempUsers[tempUserIndex].farmLocation,
            preferredCrops: tempUsers[tempUserIndex].preferredCrops,
            savedLocations: tempUsers[tempUserIndex].savedLocations,
            role: tempUsers[tempUserIndex].role,
            isTemp: true
          },
          note: 'Profile updated in temporary storage due to database unavailability.'
        });
      }
    }
    
    // Don't update demo user
    if (req.user.isDemo) {
      return res.json({
        success: true,
        user: req.user,
        note: 'Demo user profile cannot be updated.'
      });
    }

    try {
      // Try to update in MongoDB
      // Find user
      const user = await User.findById(req.user._id);

      if (user) {
        // Update fields
        user.name = name || user.name;
        user.farmLocation = farmLocation || user.farmLocation;
        
        if (preferredCrops) {
          user.preferredCrops = preferredCrops;
        }
        
        if (savedLocations) {
          user.savedLocations = savedLocations;
        }

        const updatedUser = await user.save();

        return res.json({
          success: true,
          user: {
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            farmLocation: updatedUser.farmLocation,
            preferredCrops: updatedUser.preferredCrops,
            savedLocations: updatedUser.savedLocations,
            role: updatedUser.role,
          },
        });
      }
    } catch (dbError) {
      console.error('Database error updating profile:', dbError);
    }
    
    // If we get here, user wasn't found
    res.status(404).json({
      success: false,
      message: 'User not found',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}; 