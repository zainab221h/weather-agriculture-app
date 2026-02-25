const mongoose = require('mongoose');
const User = require('../models/User');
const config = require('../config/config');

const seedAdmin = async () => {
  try {
    // Connect to the database
    await mongoose.connect(config.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log('MongoDB Connected...');

    // Check if admin user already exists
    const adminExists = await User.findOne({ email: 'admin@example.com' });
    
    if (adminExists) {
      console.log('Admin user already exists');
      process.exit();
    }

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',  // In production, use a secure password
      farmLocation: 'Admin Office',
      role: 'admin'
    });

    console.log('Admin user created:');
    console.log({
      name: admin.name,
      email: admin.email,
      role: admin.role
    });

    console.log('\nYou can now log in with:');
    console.log('Email: admin@example.com');
    console.log('Password: admin123');

    process.exit();
  } catch (error) {
    console.error('Error seeding admin user:', error);
    process.exit(1);
  }
};

// Run the function
seedAdmin(); 