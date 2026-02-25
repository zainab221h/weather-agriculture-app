import React, { useState, useEffect } from 'react';
import './App.css';
import farmBackground from './assets/farm-background.jpg';

// Components
import Header from './components/Header';
import SearchBar from './components/SearchBar';
import WeatherDisplay from './components/WeatherDisplay';
import CropSuggestions from './components/CropSuggestions';
import Footer from './components/Footer';

// API Services
import { weatherService } from './services/api';

function App() {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchWeatherData = async (searchCity) => {
    setLoading(true);
    setError(null);
    try {
      console.log(`Fetching weather for: ${searchCity}`);
      const response = await weatherService.getWeatherByLocation(searchCity);
      
      if (response && response.data) {
        console.log('Weather data received:', response.data);
        setWeatherData(response.data);
      } else {
        throw new Error('Invalid response format from weather service');
      }
    } catch (err) {
      console.error('Error fetching weather data:', err);
      
      // Check if it's a network error (likely API server down)
      if (err.message && (
        err.message.includes('Network Error') || 
        err.message.includes('Failed to fetch') || 
        err.message.includes('Unable to reach weather service')
      )) {
        setError('Weather service is currently unavailable. Please try again later.');
      } else if (err.message && err.message.includes('not found')) {
        // City not found error
        setError(`City "${searchCity}" not found. Please check the spelling and try again.`);
      } else {
        // Generic error
        setError('Failed to fetch weather data. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (searchCity) => {
    if (searchCity.trim()) {
      fetchWeatherData(searchCity);
    }
  };

  const handleLocationClick = () => {
    setLoading(true);
    setError(null);
    
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser. Please search for a city instead.');
      setLoading(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          console.log(`Getting weather for coordinates: ${latitude}, ${longitude}`);
          const response = await weatherService.getWeatherByCoordinates(latitude, longitude);
          
          if (response && response.data) {
            console.log('Weather data received:', response.data);
            setWeatherData(response.data);
          } else {
            throw new Error('Invalid response from weather service');
          }
        } catch (err) {
          console.error('Error fetching weather data:', err);
          
          // Check if it's a network error (likely API server down)
          if (err.message && (
            err.message.includes('Network Error') || 
            err.message.includes('Failed to fetch') || 
            err.message.includes('Unable to reach weather service')
          )) {
            setError('Weather service is currently unavailable. Please try again later.');
          } else if (err.message && err.message.includes('not found')) {
            // Location not found error
            setError('Location not found. Please try searching for a city instead.');
          } else {
            // Generic error for geolocation
            setError('Failed to fetch weather data for your location. Please try searching for a city instead.');
          }
        } finally {
          setLoading(false);
        }
      },
      (err) => {
        console.error('Geolocation error:', err);
        let errorMessage = 'Failed to fetch weather data for your location. Please try searching for a city instead.';
        
        // Provide more specific error messages based on the error code
        switch(err.code) {
          case 1: // PERMISSION_DENIED
            errorMessage = 'Location access denied. Please allow location access or search for a city instead.';
            break;
          case 2: // POSITION_UNAVAILABLE
            errorMessage = 'Your current location is unavailable. Please try searching for a city instead.';
            break;
          case 3: // TIMEOUT
            errorMessage = 'Location request timed out. Please try searching for a city instead.';
            break;
          default:
            // Use the default error message
            break;
        }
        
        setError(errorMessage);
        setLoading(false);
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  // For demonstration purposes - remove in production
  useEffect(() => {
    // Fetch weather for a default city on initial load
    fetchWeatherData('Delhi');
  }, []);

  return (
    <div className="app-container">
      <img src={farmBackground} alt="Farm field" className="app-background" />
      <div className="app-overlay"></div>
      <Header />
      <main className="container py-4">
        <SearchBar 
          onSearch={handleSearch} 
          onLocationClick={handleLocationClick} 
          loading={loading}
        />
        {error && (
          <div className="alert alert-danger mt-3" role="alert">
            {error}
          </div>
        )}
        {loading && (
          <div className="text-center my-5">
            <div className="spinner-border" style={{color: "#606C38"}} role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
          </div>
        )}
        {!loading && weatherData && (
          <div className="row">
            <div className="col-lg-12">
              <WeatherDisplay weather={weatherData} />
            </div>
            <div className="col-lg-12">
              <CropSuggestions weather={weatherData} />
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
