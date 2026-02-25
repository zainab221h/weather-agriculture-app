const mongoose = require('mongoose');
const config = require('../config/config');
const Crop = require('../models/Crop');

// Initial crop data
const crops = [
  {
    name: 'Wheat',
    icon: 'GiWheat',
    optimalTemp: '15-24°C',
    tempMin: 15,
    tempMax: 24,
    optimalHumidity: '50-70%',
    humidityMin: 50,
    humidityMax: 70,
    soil: 'Loamy, pH 6.0-7.0',
    waterRequirements: 'Medium',
    growthDuration: '4-5 months',
    seasons: {
      planting: [9, 10, 11], // Sep-Nov
      harvesting: [3, 4, 5]  // Mar-May
    },
    description: 'A staple cereal grain grown widely across the world.',
    tips: [
      'Plant in well-draining soil',
      'Requires full sun exposure',
      'Regular but moderate watering is essential',
      'Rotate crops to prevent diseases'
    ],
    regions: ['Temperate', 'Mediterranean']
  },
  {
    name: 'Rice',
    icon: 'GiPlantSeed',
    optimalTemp: '20-35°C',
    tempMin: 20,
    tempMax: 35,
    optimalHumidity: '70-90%',
    humidityMin: 70,
    humidityMax: 90,
    soil: 'Clay, pH 5.5-6.5',
    waterRequirements: 'High',
    growthDuration: '3-6 months',
    seasons: {
      planting: [5, 6, 7], // May-Jul
      harvesting: [9, 10, 11]  // Sep-Nov
    },
    description: 'A staple food crop cultivated in flooded fields or paddies.',
    tips: [
      'Requires standing water during most of the growing period',
      'Transplant seedlings when they reach 4-6 inches tall',
      'Maintain water depth of 2-4 inches',
      'Drain fields 2-3 weeks before harvest'
    ],
    regions: ['Tropical', 'Subtropical', 'Temperate']
  },
  {
    name: 'Corn',
    icon: 'GiCorn',
    optimalTemp: '18-32°C',
    tempMin: 18,
    tempMax: 32,
    optimalHumidity: '50-80%',
    humidityMin: 50,
    humidityMax: 80,
    soil: 'Well-drained, pH 5.8-7.0',
    waterRequirements: 'Medium-High',
    growthDuration: '3-4 months',
    seasons: {
      planting: [3, 4, 5], // Mar-May
      harvesting: [7, 8, 9]  // Jul-Sep
    },
    description: 'A versatile grain used for food, feed, and industrial products.',
    tips: [
      'Plant when soil temperature reaches 60°F (16°C)',
      'Space plants 8-12 inches apart in rows',
      'Keep soil consistently moist, especially during tasseling',
      'Apply nitrogen-rich fertilizer when plants are knee-high'
    ],
    regions: ['Temperate', 'Tropical', 'Subtropical']
  },
  {
    name: 'Tomato',
    icon: 'GiTomato',
    optimalTemp: '20-30°C',
    tempMin: 20,
    tempMax: 30,
    optimalHumidity: '50-70%',
    humidityMin: 50,
    humidityMax: 70,
    soil: 'Loamy, pH 6.0-6.8',
    waterRequirements: 'Medium',
    growthDuration: '2-4 months',
    seasons: {
      planting: [2, 3, 4], // Feb-Apr
      harvesting: [5, 6, 7, 8]  // May-Aug
    },
    description: 'A widely grown fruit vegetable, rich in vitamins and antioxidants.',
    tips: [
      'Start seeds indoors 6-8 weeks before last frost',
      'Transplant when soil temperature reaches 60°F (16°C)',
      'Stake or cage plants for support',
      'Water at the base to prevent leaf diseases'
    ],
    regions: ['Temperate', 'Mediterranean', 'Tropical']
  },
  {
    name: 'Potato',
    icon: 'GiPotato',
    optimalTemp: '15-20°C',
    tempMin: 15,
    tempMax: 20,
    optimalHumidity: '60-80%',
    humidityMin: 60,
    humidityMax: 80,
    soil: 'Sandy loam, pH 5.0-6.5',
    waterRequirements: 'Medium',
    growthDuration: '2-4 months',
    seasons: {
      planting: [1, 2, 9, 10], // Jan-Feb, Sep-Oct
      harvesting: [4, 5, 12]  // Apr-May, Dec
    },
    description: 'A starchy tuber that is a staple food in many regions.',
    tips: [
      'Plant seed potatoes 4-6 inches deep',
      'Space plants 12 inches apart in rows',
      'Hill soil around plants as they grow',
      'Harvest when tops begin to die back'
    ],
    regions: ['Temperate', 'Continental']
  },
  {
    name: 'Cotton',
    icon: 'GiCottonFlower',
    optimalTemp: '25-35°C',
    tempMin: 25,
    tempMax: 35,
    optimalHumidity: '40-60%',
    humidityMin: 40,
    humidityMax: 60,
    soil: 'Deep, well-drained, pH 5.5-8.0',
    waterRequirements: 'Medium-High',
    growthDuration: '5-6 months',
    seasons: {
      planting: [3, 4, 5], // Mar-May
      harvesting: [9, 10, 11]  // Sep-Nov
    },
    description: 'A fiber crop grown for its soft, fluffy staple fiber.',
    tips: [
      'Plant when soil temperature reaches 65°F (18°C)',
      'Space plants 6-8 inches apart in rows',
      'Apply balanced fertilizer before planting',
      'Monitor for pests regularly'
    ],
    regions: ['Subtropical', 'Tropical', 'Mediterranean']
  }
];

// Connect to database
const seedCrops = async () => {
  try {
    await mongoose.connect(config.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('MongoDB Connected');

    // Delete existing crops
    await Crop.deleteMany({});
    console.log('Existing crops deleted');

    // Insert new crops
    await Crop.insertMany(crops);
    console.log('Sample crops inserted');

    console.log('Data seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedCrops(); 