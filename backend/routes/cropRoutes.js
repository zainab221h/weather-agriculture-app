const express = require('express');
const {
  getCrops,
  getCrop,
  createCrop,
  updateCrop,
  deleteCrop,
  getCropRecommendations
} = require('../controllers/cropController');
const { protect, admin } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getCrops);
router.get('/:id', getCrop);
router.post('/recommendations', getCropRecommendations);

// Admin routes
router.post('/', protect, admin, createCrop);
router.put('/:id', protect, admin, updateCrop);
router.delete('/:id', protect, admin, deleteCrop);

module.exports = router; 