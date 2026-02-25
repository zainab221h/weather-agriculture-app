const express = require('express');
const {
  getWeatherByLocation,
  getWeatherByCoordinates,
  getWeatherHistory,
  getWeatherHistoryByLocation
} = require('../controllers/weatherController');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/:location', getWeatherByLocation);
router.get('/coords/:lat/:lon', getWeatherByCoordinates);

// Protected routes
router.get('/history', protect, getWeatherHistory);
router.get('/history/:location', protect, getWeatherHistoryByLocation);

module.exports = router; 