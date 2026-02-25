const Crop = require('../models/Crop');

// @desc    Get all crops
// @route   GET /api/crops
// @access  Public
exports.getCrops = async (req, res) => {
  try {
    const crops = await Crop.find();

    res.json({
      success: true,
      count: crops.length,
      data: crops,
    });
  } catch (error) {
    console.error('Error fetching crops:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crops',
    });
  }
};

// @desc    Get a single crop
// @route   GET /api/crops/:id
// @access  Public
exports.getCrop = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    res.json({
      success: true,
      data: crop,
    });
  } catch (error) {
    console.error('Error fetching crop:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching crop',
    });
  }
};

// @desc    Create a crop
// @route   POST /api/crops
// @access  Private/Admin
exports.createCrop = async (req, res) => {
  try {
    // Check if crop with the same name already exists
    const existingCrop = await Crop.findOne({ name: req.body.name });
    if (existingCrop) {
      return res.status(400).json({
        success: false,
        message: 'A crop with this name already exists',
      });
    }

    const crop = await Crop.create(req.body);

    res.status(201).json({
      success: true,
      data: crop,
    });
  } catch (error) {
    console.error('Error creating crop:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error creating crop',
    });
  }
};

// @desc    Update a crop
// @route   PUT /api/crops/:id
// @access  Private/Admin
exports.updateCrop = async (req, res) => {
  try {
    let crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    // Check if updating name and if the name is already taken
    if (req.body.name && req.body.name !== crop.name) {
      const existingCrop = await Crop.findOne({ name: req.body.name });
      if (existingCrop) {
        return res.status(400).json({
          success: false,
          message: 'A crop with this name already exists',
        });
      }
    }

    crop = await Crop.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: crop,
    });
  } catch (error) {
    console.error('Error updating crop:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating crop',
    });
  }
};

// @desc    Delete a crop
// @route   DELETE /api/crops/:id
// @access  Private/Admin
exports.deleteCrop = async (req, res) => {
  try {
    const crop = await Crop.findById(req.params.id);

    if (!crop) {
      return res.status(404).json({
        success: false,
        message: 'Crop not found',
      });
    }

    await crop.deleteOne();

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    console.error('Error deleting crop:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting crop',
    });
  }
};

// @desc    Get crop recommendations based on weather conditions
// @route   POST /api/crops/recommendations
// @access  Public
exports.getCropRecommendations = async (req, res) => {
  try {
    const { temperature, humidity, currentMonth = new Date().getMonth() + 1 } = req.body;

    if (!temperature || !humidity) {
      return res.status(400).json({
        success: false,
        message: 'Please provide temperature and humidity',
      });
    }

    try {
      const crops = await Crop.find();

      // Calculate suitability score for each crop (similar to frontend logic)
      const cropsWithScores = crops.map(crop => {
        // Temperature suitability (0-100)
        let tempScore = 0;
        if (temperature >= crop.tempMin && temperature <= crop.tempMax) {
          tempScore = 100; // Perfect temperature
        } else {
          // Calculate how far outside the range
          const tempDiff = temperature < crop.tempMin 
            ? crop.tempMin - temperature 
            : temperature - crop.tempMax;
          
          // Reduce score based on how far outside optimal range
          tempScore = Math.max(0, 100 - (tempDiff * 10));
        }
        
        // Humidity suitability (0-100)
        let humidityScore = 0;
        if (humidity >= crop.humidityMin && humidity <= crop.humidityMax) {
          humidityScore = 100; // Perfect humidity
        } else {
          // Calculate how far outside the range
          const humidityDiff = humidity < crop.humidityMin 
            ? crop.humidityMin - humidity 
            : humidity - crop.humidityMax;
          
          // Reduce score based on how far outside optimal range
          humidityScore = Math.max(0, 100 - (humidityDiff * 2));
        }
        
        // Season suitability (0-100)
        let seasonScore = 0;
        if (crop.seasons.planting.includes(currentMonth)) {
          seasonScore = 100; // Perfect time for planting
        } else if (crop.seasons.harvesting.includes(currentMonth)) {
          seasonScore = 50; // Harvesting time, not planting time
        } else {
          // Find closest planting month
          const monthDistances = crop.seasons.planting.map(month => {
            const distance = Math.min(
              Math.abs(month - currentMonth),
              Math.abs(month - currentMonth + 12),
              Math.abs(month - currentMonth - 12)
            );
            return distance;
          });
          
          const closestMonthDistance = Math.min(...monthDistances);
          seasonScore = Math.max(0, 100 - (closestMonthDistance * 15));
        }
        
        // Overall suitability (weighted average)
        const overallScore = (tempScore * 0.4) + (humidityScore * 0.3) + (seasonScore * 0.3);
        
        // Determine suitability category
        let suitability = 'Low';
        if (overallScore >= 80) {
          suitability = 'High';
        } else if (overallScore >= 60) {
          suitability = 'Medium';
        }
        
        return {
          _id: crop._id,
          name: crop.name,
          icon: crop.icon,
          optimalTemp: crop.optimalTemp,
          optimalHumidity: crop.optimalHumidity,
          soil: crop.soil,
          seasons: crop.seasons,
          description: crop.description,
          tips: crop.tips,
          tempScore,
          humidityScore,
          seasonScore,
          overallScore,
          suitability
        };
      });

      // Sort crops by overall score (descending)
      const sortedCrops = [...cropsWithScores].sort((a, b) => b.overallScore - a.overallScore);

      // Return top recommendations
      const topRecommendations = sortedCrops.slice(0, 5);

      return res.json({
        success: true,
        data: topRecommendations,
      });
    } catch (dbError) {
      console.error('Error getting crop recommendations:', dbError);
      
      // Provide fallback recommendations when MongoDB is unavailable
      const fallbackCrops = getFallbackCropRecommendations(temperature, humidity, currentMonth);
      
      return res.json({
        success: true,
        data: fallbackCrops,
        note: 'Using fallback recommendations due to database unavailability',
      });
    }
  } catch (error) {
    console.error('Error getting crop recommendations:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting crop recommendations',
    });
  }
};

// Fallback function to provide basic crop recommendations when database is unavailable
function getFallbackCropRecommendations(temperature, humidity, currentMonth) {
  // Define some basic crop templates with common temperature and humidity ranges
  const cropTemplates = [
    {
      _id: 'fallback-wheat',
      name: 'Wheat',
      icon: '🌾',
      tempMin: 10,
      tempMax: 24,
      tempOptimal: 18,
      humidityMin: 40,
      humidityMax: 70,
      humidityOptimal: 55,
      soil: 'Loamy',
      seasons: {
        planting: [9, 10, 11], // Sep-Nov
        harvesting: [4, 5, 6]  // Apr-Jun
      },
      description: 'A staple cereal crop that grows well in temperate climates.',
      tips: 'Ensure adequate drainage and moderate watering.',
    },
    {
      _id: 'fallback-rice',
      name: 'Rice',
      icon: '🍚',
      tempMin: 20,
      tempMax: 35,
      tempOptimal: 25,
      humidityMin: 60,
      humidityMax: 90,
      humidityOptimal: 80,
      soil: 'Clay',
      seasons: {
        planting: [3, 4, 5, 6, 7], // Mar-Jul
        harvesting: [9, 10, 11]    // Sep-Nov
      },
      description: 'Thrives in warm, humid environments with standing water.',
      tips: 'Requires consistent flooding for optimal growth.',
    },
    {
      _id: 'fallback-tomato',
      name: 'Tomato',
      icon: '🍅',
      tempMin: 15,
      tempMax: 30,
      tempOptimal: 23,
      humidityMin: 50,
      humidityMax: 75,
      humidityOptimal: 65,
      soil: 'Well-draining, rich in organic matter',
      seasons: {
        planting: [3, 4, 5],      // Mar-May
        harvesting: [6, 7, 8, 9]  // Jun-Sep
      },
      description: 'Popular vegetable crop that needs warm weather and moderate humidity.',
      tips: 'Provide support for plants and consistent watering.',
    },
    {
      _id: 'fallback-potato',
      name: 'Potato',
      icon: '🥔',
      tempMin: 10,
      tempMax: 25,
      tempOptimal: 18,
      humidityMin: 50,
      humidityMax: 75,
      humidityOptimal: 60,
      soil: 'Well-draining, loose soil',
      seasons: {
        planting: [2, 3, 4],      // Feb-Apr
        harvesting: [6, 7, 8, 9]  // Jun-Sep
      },
      description: 'Root vegetable that prefers cool to moderate temperatures.',
      tips: 'Hill soil around plants as they grow.',
    },
    {
      _id: 'fallback-corn',
      name: 'Corn (Maize)',
      icon: '🌽',
      tempMin: 15,
      tempMax: 32,
      tempOptimal: 24,
      humidityMin: 55,
      humidityMax: 80,
      humidityOptimal: 65,
      soil: 'Well-draining, rich soil',
      seasons: {
        planting: [4, 5, 6],     // Apr-Jun
        harvesting: [8, 9, 10]   // Aug-Oct
      },
      description: 'Warm-season crop that requires consistent moisture.',
      tips: 'Plant in blocks rather than single rows for better pollination.',
    }
  ];

  // Calculate scores for each crop based on current conditions
  return cropTemplates.map(crop => {
    // Temperature score
    let tempScore = 0;
    if (temperature >= crop.tempMin && temperature <= crop.tempMax) {
      // Within range - calculate how close to optimal
      const distFromOptimal = Math.abs(temperature - crop.tempOptimal);
      const rangeSize = (crop.tempMax - crop.tempMin) / 2;
      tempScore = 100 - (distFromOptimal / rangeSize) * 50;
    } else {
      // Outside range
      const tempDiff = temperature < crop.tempMin 
        ? crop.tempMin - temperature 
        : temperature - crop.tempMax;
      tempScore = Math.max(0, 100 - (tempDiff * 10));
    }
    
    // Humidity score
    let humidityScore = 0;
    if (humidity >= crop.humidityMin && humidity <= crop.humidityMax) {
      // Within range - calculate how close to optimal
      const distFromOptimal = Math.abs(humidity - crop.humidityOptimal);
      const rangeSize = (crop.humidityMax - crop.humidityMin) / 2;
      humidityScore = 100 - (distFromOptimal / rangeSize) * 50;
    } else {
      // Outside range
      const humidityDiff = humidity < crop.humidityMin 
        ? crop.humidityMin - humidity 
        : humidity - crop.humidityMax;
      humidityScore = Math.max(0, 100 - (humidityDiff * 2));
    }
    
    // Season score
    let seasonScore = 0;
    if (crop.seasons.planting.includes(currentMonth)) {
      seasonScore = 100; // Perfect planting time
    } else if (crop.seasons.harvesting.includes(currentMonth)) {
      seasonScore = 50;  // Harvest time
    } else {
      // Find closest month
      const monthDistances = crop.seasons.planting.map(month => {
        const distance = Math.min(
          Math.abs(month - currentMonth),
          Math.abs(month - currentMonth + 12),
          Math.abs(month - currentMonth - 12)
        );
        return distance;
      });
      
      const closestMonthDistance = Math.min(...monthDistances);
      seasonScore = Math.max(0, 100 - (closestMonthDistance * 15));
    }
    
    // Overall score (weighted)
    const overallScore = (tempScore * 0.4) + (humidityScore * 0.3) + (seasonScore * 0.3);
    
    // Suitability category
    let suitability = 'Low';
    if (overallScore >= 80) {
      suitability = 'High';
    } else if (overallScore >= 60) {
      suitability = 'Medium';
    }
    
    return {
      ...crop,
      tempScore,
      humidityScore,
      seasonScore,
      overallScore,
      suitability
    };
  }).sort((a, b) => b.overallScore - a.overallScore);
} 