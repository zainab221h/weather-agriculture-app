const express = require('express');
const {
  getUsers,
  getCrops,
  getWeatherHistories,
  getDashboardStats,
  getUserById,
  updateUser,
  getCropById,
  updateCrop
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// All routes are protected and require admin access
router.use(protect, admin);

// Admin dashboard routes
router.get('/dashboard', getDashboardStats);
router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);
router.get('/crops', getCrops);
router.get('/crops/:id', getCropById);
router.put('/crops/:id', updateCrop);
router.get('/weather-history', getWeatherHistories);

module.exports = router; 