const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Crop = require('../models/Crop');
const WeatherHistory = require('../models/WeatherHistory');

// Connect to database
(async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB successfully');
    
    // Get counts
    const userCount = await User.countDocuments();
    const cropCount = await Crop.countDocuments();
    const weatherCount = await WeatherHistory.countDocuments();
    
    console.log(`\n=== DATABASE SUMMARY ===`);
    console.log(`Users: ${userCount}`);
    console.log(`Crops: ${cropCount}`);
    console.log(`Weather History: ${weatherCount}`);
    
    // List users (first 5)
    console.log(`\n=== USERS (first 5) ===`);
    const users = await User.find().limit(5);
    users.forEach(user => {
      console.log(`- ${user.name} (${user.email}) - Role: ${user.role}`);
    });
    
    // List crops (first 5)
    console.log(`\n=== CROPS (first 5) ===`);
    const crops = await Crop.find().limit(5);
    crops.forEach(crop => {
      console.log(`- ${crop.name}`);
    });
    
    // Recent weather data (first 5)
    console.log(`\n=== RECENT WEATHER DATA (first 5) ===`);
    const weatherData = await WeatherHistory.find().sort({ date: -1 }).limit(5);
    weatherData.forEach(entry => {
      console.log(`- ${entry.date}: ${entry.location} - ${entry.temperature}°C`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Error exploring database:', error);
    process.exit(1);
  }
})(); 