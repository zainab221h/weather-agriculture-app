const mongoose = require('mongoose');

const CropSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    icon: {
      type: String,
      required: true,
    },
    optimalTemp: {
      type: String,
      required: true,
    },
    tempMin: {
      type: Number,
      required: true,
    },
    tempMax: {
      type: Number,
      required: true,
    },
    optimalHumidity: {
      type: String,
      required: true,
    },
    humidityMin: {
      type: Number,
      required: true,
    },
    humidityMax: {
      type: Number,
      required: true,
    },
    soil: {
      type: String,
      required: true,
    },
    waterRequirements: {
      type: String,
      default: 'Medium',
    },
    growthDuration: {
      type: String,
      default: '3-4 months',
    },
    seasons: {
      planting: {
        type: [Number],
        required: true,
      },
      harvesting: {
        type: [Number],
        required: true,
      },
    },
    description: {
      type: String,
      default: '',
    },
    tips: {
      type: [String],
      default: [],
    },
    regions: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Crop', CropSchema); 