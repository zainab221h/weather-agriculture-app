import React from 'react';
import { WiHumidity, WiStrongWind, WiBarometer, WiThermometer } from 'react-icons/wi';
import { FaMapMarkerAlt, FaCalendarAlt } from 'react-icons/fa';
import './WeatherDisplay.css';

const WeatherDisplay = ({ weather }) => {
  // Check if weather data exists
  if (!weather) return null;

  // Check if required weather data properties exist
  if (!weather.name || !weather.main || !weather.wind || !weather.weather || !weather.weather.length) {
    console.error('Missing required weather data properties', weather);
    return (
      <div className="alert alert-warning">
        Weather data is incomplete. Please try searching for a different city.
      </div>
    );
  }

  const { 
    name, 
    sys, 
    main, 
    wind, 
    weather: weatherConditions 
  } = weather;

  const location = `${name}, ${sys?.country || 'Unknown'}`;
  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Make sure the weather condition and icon exist
  if (!weatherConditions[0] || !weatherConditions[0].icon) {
    console.error('Missing weather conditions data', weatherConditions);
    return (
      <div className="alert alert-warning">
        Weather conditions data is incomplete. Please try again later.
      </div>
    );
  }

  const iconUrl = `https://openweathermap.org/img/wn/${weatherConditions[0].icon}@2x.png`;

  return (
    <div className="weather-card">
      <div className="weather-header">
        <div>
          <h2 className="location">
            <FaMapMarkerAlt className="me-2" />
            {location}
          </h2>
          <p className="date-time">
            <FaCalendarAlt className="me-2" />
            {currentDate}
          </p>
        </div>
      </div>

      <div className="weather-main">
        <div className="temperature">
          {Math.round(main.temp)}°C
        </div>
        <div className="weather-icon-container">
          <img 
            src={iconUrl} 
            alt={weatherConditions[0].description || 'weather icon'} 
            className="weather-icon"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://openweathermap.org/img/wn/10d@2x.png'; // Fallback icon
            }}
          />
          <p className="weather-description">
            {weatherConditions[0].description || 'Weather information'}
          </p>
        </div>
      </div>

      <div className="weather-details">
        <div className="detail-item">
          <WiThermometer className="detail-icon" />
          <span className="detail-label">Feels Like:</span>
          <span className="detail-value">{Math.round(main.feels_like || main.temp)}°C</span>
        </div>
        <div className="detail-item">
          <WiHumidity className="detail-icon" />
          <span className="detail-label">Humidity:</span>
          <span className="detail-value">{main.humidity || 'N/A'}%</span>
        </div>
        <div className="detail-item">
          <WiStrongWind className="detail-icon" />
          <span className="detail-label">Wind:</span>
          <span className="detail-value">{wind.speed || 'N/A'} m/s</span>
        </div>
        <div className="detail-item">
          <WiBarometer className="detail-icon" />
          <span className="detail-label">Pressure:</span>
          <span className="detail-value">{main.pressure || 'N/A'} hPa</span>
        </div>
      </div>
    </div>
  );
};

export default WeatherDisplay; 