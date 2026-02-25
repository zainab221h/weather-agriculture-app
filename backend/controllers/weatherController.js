const axios = require('axios');
const config = require('../config/config');
const WeatherHistory = require('../models/WeatherHistory');

// @desc    Get weather data for a location
// @route   GET /api/weather/:location
// @access  Public
exports.getWeatherByLocation = async (req, res) => {
  try {
    const location = req.params.location;
    
    // Validate location parameter
    if (!location || location.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Invalid location provided',
      });
    }
    
    console.log(`Fetching weather for location: ${location}`);
    
    // Check if API key is available
    if (!config.WEATHER_API_KEY || config.WEATHER_API_KEY === 'your_api_key_here') {
      console.error('Missing or invalid API key');
      return res.status(500).json({
        success: false,
        message: 'Weather API configuration error',
      });
    }
    
    console.log(`Using API key: ${config.WEATHER_API_KEY.substring(0, 5)}...`);

    // Fetch weather data from OpenWeatherMap API
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          q: location,
          appid: config.WEATHER_API_KEY,
          units: 'metric'
        },
        timeout: 10000 // 10 second timeout
      }
    );

    console.log(`Weather API response status: ${response.status}`);

    if (response.data) {
      // If user is logged in, try to save this weather data to their history
      // But continue even if MongoDB is not available
      if (req.user) {
        try {
          await WeatherHistory.create({
            user: req.user._id,
            location: location,
            temperature: response.data.main.temp,
            humidity: response.data.main.humidity,
            windSpeed: response.data.wind.speed,
            weatherCondition: response.data.weather[0].main,
            weatherData: response.data,
          });
        } catch (dbError) {
          console.error('Could not save to database, but continuing:', dbError.message);
          // Continue processing even if database save fails
        }
      }

      res.json({
        success: true,
        data: response.data,
      });
    } else {
      console.log('No data received from weather API');
      res.status(404).json({
        success: false,
        message: 'Weather data not found',
      });
    }
  } catch (error) {
    console.error('Error fetching weather data:', error.message);
    
    // Provide specific error messages based on the type of error
    if (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN') {
      return res.status(503).json({
        success: false,
        message: 'Weather service is currently unavailable. Please try again later.',
      });
    }
    
    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({
        success: false,
        message: 'Weather service request timed out. Please try again later.',
      });
    }
    
    if (error.response) {
      console.error('API Response Error:', error.response.data);
      console.error('API Response Status:', error.response.status);
      
      // Handle specific OpenWeatherMap API error codes
      if (error.response.status === 401) {
        return res.status(500).json({
          success: false,
          message: 'Weather API authentication error',
        });
      }
      
      if (error.response.status === 404) {
        return res.status(404).json({
          success: false,
          message: `City "${req.params.location}" not found. Please check the spelling and try again.`,
        });
      }
      
      if (error.response.status === 429) {
        return res.status(429).json({
          success: false,
          message: 'Too many weather requests. Please try again later.',
        });
      }
      
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data.message || 'Error fetching weather data',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data. Please try again later or search for a different city.',
      error: error.message
    });
  }
};

// @desc    Get weather data by coordinates
// @route   GET /api/weather/coords/:lat/:lon
// @access  Public
exports.getWeatherByCoordinates = async (req, res) => {
  try {
    const { lat, lon } = req.params;
    
    // Validate coordinates
    if (!lat || !lon || isNaN(parseFloat(lat)) || isNaN(parseFloat(lon))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid coordinates provided',
      });
    }
    
    console.log(`Fetching weather for coordinates: lat=${lat}, lon=${lon}`);
    
    // Check if API key is available
    if (!config.WEATHER_API_KEY || config.WEATHER_API_KEY === 'your_api_key_here') {
      console.error('Missing or invalid API key');
      return res.status(500).json({
        success: false,
        message: 'Weather API configuration error',
      });
    }
    
    console.log(`Using API key: ${config.WEATHER_API_KEY.substring(0, 5)}...`);

    // Fetch weather data from OpenWeatherMap API
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather`,
      {
        params: {
          lat,
          lon,
          appid: config.WEATHER_API_KEY,
          units: 'metric'
        },
        timeout: 10000 // 10 second timeout
      }
    );

    console.log(`Weather API response status: ${response.status}`);

    if (response.data) {
      // If user is logged in, try to save this weather data to their history
      // But continue even if MongoDB is not available
      if (req.user) {
        try {
          await WeatherHistory.create({
            user: req.user._id,
            location: response.data.name,
            temperature: response.data.main.temp,
            humidity: response.data.main.humidity,
            windSpeed: response.data.wind.speed,
            weatherCondition: response.data.weather[0].main,
            weatherData: response.data,
          });
        } catch (dbError) {
          console.error('Could not save to database, but continuing:', dbError.message);
          // Continue processing even if database save fails
        }
      }

      res.json({
        success: true,
        data: response.data,
      });
    } else {
      console.log('No data received from weather API');
      res.status(404).json({
        success: false,
        message: 'Weather data not found',
      });
    }
  } catch (error) {
    console.error('Error fetching weather data:', error.message);
    
    // Provide specific error messages based on the type of error
    if (error.code === 'ENOTFOUND' || error.code === 'EAI_AGAIN') {
      return res.status(503).json({
        success: false,
        message: 'Weather service is currently unavailable. Please try again later.',
      });
    }
    
    if (error.code === 'ECONNABORTED') {
      return res.status(504).json({
        success: false,
        message: 'Weather service request timed out. Please try again later.',
      });
    }
    
    if (error.response) {
      console.error('API Response Error:', error.response.data);
      console.error('API Response Status:', error.response.status);
      
      // Handle specific OpenWeatherMap API error codes
      if (error.response.status === 401) {
        return res.status(500).json({
          success: false,
          message: 'Weather API authentication error',
        });
      }
      
      if (error.response.status === 404) {
        return res.status(404).json({
          success: false,
          message: 'Location not found for the given coordinates',
        });
      }
      
      if (error.response.status === 429) {
        return res.status(429).json({
          success: false,
          message: 'Too many weather requests. Please try again later.',
        });
      }
      
      return res.status(error.response.status).json({
        success: false,
        message: error.response.data.message || 'Error fetching weather data',
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data for your location. Please try searching for a city instead.',
      error: error.message
    });
  }
};

// @desc    Get weather history for a user
// @route   GET /api/weather/history
// @access  Private
exports.getWeatherHistory = async (req, res) => {
  try {
    const history = await WeatherHistory.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(20);

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Error fetching weather history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching weather history',
    });
  }
};

// @desc    Get weather history for a specific location
// @route   GET /api/weather/history/:location
// @access  Private
exports.getWeatherHistoryByLocation = async (req, res) => {
  try {
    const location = req.params.location;

    const history = await WeatherHistory.find({
      user: req.user._id,
      location: location,
    })
      .sort({ date: -1 })
      .limit(10);

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Error fetching weather history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching weather history',
    });
  }
}; 