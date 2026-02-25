const User = require('../models/User');
const Crop = require('../models/Crop');
const WeatherHistory = require('../models/WeatherHistory');

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get user by ID
// @route   GET /api/admin/users/:id
// @access  Private/Admin
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
  try {
    const { name, email, farmLocation, role } = req.body;
    
    // Find user
    let user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Update fields
    user.name = name || user.name;
    user.email = email || user.email;
    user.farmLocation = farmLocation || user.farmLocation;
    
    // Only update role if provided and valid
    if (role && ['user', 'admin'].includes(role)) {
      user.role = role;
    }
    
    // Save user
    await user.save();
    
    // Return updated user without password
    const updatedUser = await User.findById(user._id).select('-password');
    
    res.json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get all crops
// @route   GET /api/admin/crops
// @access  Private/Admin
exports.getCrops = async (req, res) => {
  try {
    const crops = await Crop.find();
    
    res.json({
      success: true,
      count: crops.length,
      data: crops
    });
  } catch (error) {
    console.error('Error fetching crops:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get crop by ID
// @route   GET /api/admin/crops/:id
// @access  Private/Admin
exports.getCropById = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);
    
    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found'
      });
    }
    
    res.json({
      success: true,
      data: crop
    });
  } catch (error) {
    console.error('Error fetching crop:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Update crop
// @route   PUT /api/admin/crops/:id
// @access  Private/Admin
exports.updateCrop = async (req, res) => {
  try {
    const {
      name,
      description,
      tempMin,
      tempMax,
      humidityMin,
      humidityMax,
      waterRequirements,
      growthDuration,
      soil,
      regions
    } = req.body;
    
    // Find crop
    let crop = await Crop.findById(req.params.id);
    
    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found'
      });
    }
    
    // Update fields
    crop.name = name || crop.name;
    crop.description = description || crop.description;
    crop.tempMin = tempMin !== undefined ? tempMin : crop.tempMin;
    crop.tempMax = tempMax !== undefined ? tempMax : crop.tempMax;
    crop.humidityMin = humidityMin !== undefined ? humidityMin : crop.humidityMin;
    crop.humidityMax = humidityMax !== undefined ? humidityMax : crop.humidityMax;
    crop.waterRequirements = waterRequirements || crop.waterRequirements;
    crop.growthDuration = growthDuration || crop.growthDuration;
    crop.soil = soil || crop.soil;
    crop.regions = regions || crop.regions;
    
    // Save crop
    await crop.save();
    
    res.json({
      success: true,
      message: 'Crop updated successfully',
      data: crop
    });
  } catch (error) {
    console.error('Error updating crop:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get all weather histories
// @route   GET /api/admin/weather-history
// @access  Private/Admin
exports.getWeatherHistories = async (req, res) => {
  try {
    // Allow pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    
    // Allow filtering by user or location
    const filter = {};
    if (req.query.user) filter.user = req.query.user;
    if (req.query.location) filter.location = req.query.location;
    
    const weatherHistories = await WeatherHistory.find(filter)
      .populate('user', 'name email')
      .sort({ date: -1 })
      .skip(skip)
      .limit(limit);
      
    const count = await WeatherHistory.countDocuments(filter);
    
    res.json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      data: weatherHistories
    });
  } catch (error) {
    console.error('Error fetching weather histories:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const userCount = await User.countDocuments();
    const cropCount = await Crop.countDocuments();
    const weatherHistoryCount = await WeatherHistory.countDocuments();
    
    // Get most searched locations
    const topLocations = await WeatherHistory.aggregate([
      { $group: { _id: "$location", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);
    
    // Get most recent weather searches
    const recentSearches = await WeatherHistory.find()
      .populate('user', 'name email')
      .sort({ date: -1 })
      .limit(5);
    
    res.json({
      success: true,
      data: {
        userCount,
        cropCount,
        weatherHistoryCount,
        topLocations,
        recentSearches
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
}; 