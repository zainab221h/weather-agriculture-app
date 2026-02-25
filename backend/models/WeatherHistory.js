const mongoose = require('mongoose');

const WeatherHistorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    temperature: {
      type: Number,
      required: true,
    },
    humidity: {
      type: Number,
      required: true,
    },
    windSpeed: {
      type: Number,
      required: true,
    },
    weatherCondition: {
      type: String,
      required: true,
    },
    weatherData: {
      type: Object,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
WeatherHistorySchema.index({ user: 1, location: 1, date: -1 });

module.exports = mongoose.model('WeatherHistory', WeatherHistorySchema); 