import axios from 'axios';

const API_URL = 'http://localhost:5002/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // Add a timeout to prevent hanging requests
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },
  
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },
  
  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },
  
  updateProfile: async (userData) => {
    const response = await api.put('/auth/updateprofile', userData);
    return response.data;
  },
  
  isLoggedIn: () => {
    return localStorage.getItem('token') !== null;
  },
  
  getStoredUser: () => {
    const user = localStorage.getItem('user');
    if (user) {
      return JSON.parse(user);
    }
    return null;
  }
};

// Weather Services
export const weatherService = {
  getWeatherByLocation: async (location) => {
    if (!location || typeof location !== 'string' || location.trim() === '') {
      throw new Error('Invalid location parameter');
    }
    
    try {
      const response = await api.get(`/weather/${encodeURIComponent(location.trim())}`);
      if (!response.data || !response.data.data) {
        throw new Error('Invalid response format from the server');
      }
      return { data: response.data.data };
    } catch (error) {
      console.error('Weather API error:', error);
      // Check for specific error types
      if (error.response) {
        if (error.response.status === 404) {
          throw new Error(`City "${location}" not found. Please check the spelling and try again.`);
        } else if (error.response.status === 429) {
          throw new Error('Too many requests. Please try again later.');
        }
      } else if (error.request) {
        // Request was made but no response was received
        throw new Error('Unable to reach weather service. Please check your internet connection and try again.');
      }
      throw error;
    }
  },
  
  getWeatherByCoordinates: async (lat, lon) => {
    // Validate coordinates
    if (lat === undefined || lon === undefined || 
        isNaN(parseFloat(lat)) || isNaN(parseFloat(lon))) {
      throw new Error('Invalid coordinates provided');
    }
    
    try {
      const response = await api.get(`/weather/coords/${lat}/${lon}`);
      if (!response.data || !response.data.data) {
        throw new Error('Invalid response format from the server');
      }
      return { data: response.data.data };
    } catch (error) {
      console.error('Weather API error:', error);
      // Check for specific error types
      if (error.response) {
        if (error.response.status === 404) {
          throw new Error('Location not found for the given coordinates');
        } else if (error.response.status === 429) {
          throw new Error('Too many requests. Please try again later.');
        }
      } else if (error.request) {
        // Request was made but no response was received
        throw new Error('Unable to reach weather service. Please check your internet connection and try again.');
      }
      throw error;
    }
  },
  
  getWeatherHistory: async () => {
    try {
      const response = await api.get('/weather/history');
      return response.data;
    } catch (error) {
      console.error('Error fetching weather history:', error);
      throw error;
    }
  },
  
  getWeatherHistoryByLocation: async (location) => {
    if (!location || typeof location !== 'string' || location.trim() === '') {
      throw new Error('Invalid location parameter');
    }
    
    try {
      const response = await api.get(`/weather/history/${encodeURIComponent(location.trim())}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching weather history by location:', error);
      throw error;
    }
  }
};

// Crop Services
export const cropService = {
  getAllCrops: async () => {
    const response = await api.get('/crops');
    return response.data;
  },
  
  getCropById: async (id) => {
    const response = await api.get(`/crops/${id}`);
    return response.data;
  },
  
  getCropRecommendations: async (weatherData) => {
    const response = await api.post('/crops/recommendations', {
      temperature: weatherData.main.temp,
      humidity: weatherData.main.humidity,
      currentMonth: new Date().getMonth() + 1 // 1-12 for Jan-Dec
    });
    return response.data;
  },
  
  // Admin methods
  createCrop: async (cropData) => {
    const response = await api.post('/crops', cropData);
    return response.data;
  },
  
  updateCrop: async (id, cropData) => {
    const response = await api.put(`/crops/${id}`, cropData);
    return response.data;
  },
  
  deleteCrop: async (id) => {
    const response = await api.delete(`/crops/${id}`);
    return response.data;
  }
};

export default api; 