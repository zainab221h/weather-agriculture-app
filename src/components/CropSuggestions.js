import React, { useState, useEffect } from 'react';
import { 
  GiWheat, GiCorn, GiPlantSeed, GiTomato, GiPotato, 
  GiCottonFlower
} from 'react-icons/gi';
import './CropSuggestions.css';
import { cropService } from '../services/api';

const CropSuggestions = ({ weather }) => {
  const [cropRecommendations, setCropRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!weather || !weather.main) return;

    const fetchCropRecommendations = async () => {
      setLoading(true);
      try {
        const response = await cropService.getCropRecommendations(weather);
        setCropRecommendations(response.data);
      } catch (err) {
        setError('Failed to fetch crop recommendations');
        console.error('Error fetching crop recommendations:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCropRecommendations();
  }, [weather]);

  if (!weather || !weather.main) return null;
  if (loading) {
    return (
      <div className="crop-suggestions text-center py-4">
        <div className="spinner-border" style={{color: "#606C38"}} role="status">
          <span className="visually-hidden">Loading crop recommendations...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="crop-suggestions">
        <h2>Crop Recommendations</h2>
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      </div>
    );
  }

  const { temp, humidity } = weather.main;
  const currentMonth = new Date().getMonth() + 1; // 1-12 for Jan-Dec

  // Map icon names to actual components
  const getIconComponent = (iconName) => {
    const iconMap = {
      GiWheat: <GiWheat />,
      GiCorn: <GiCorn />,
      GiPlantSeed: <GiPlantSeed />,
      GiTomato: <GiTomato />,
      GiPotato: <GiPotato />,
      GiCottonFlower: <GiCottonFlower />,
      // Add more icon mappings as needed
    };
    
    return iconMap[iconName] || <GiPlantSeed />;
  };

  // Month names for the calendar
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="crop-suggestions">
      <h2>Crop Recommendations</h2>
      <div className="current-conditions mb-3">
        <strong>Current Conditions:</strong> {Math.round(temp)}°C, {humidity}% humidity
      </div>
      
      <div className="crop-list">
        {cropRecommendations.map((crop, index) => (
          <div key={index} className="crop-card">
            <div className="crop-header">
              <span className="crop-icon">{getIconComponent(crop.icon)}</span>
              <span className="crop-name">{crop.name}</span>
            </div>
            <div className="crop-details">
              <div className="crop-detail">
                <span className="crop-detail-label">Suitability:</span>
                <span className={`crop-detail-value suitability-${crop.suitability.toLowerCase()}`}>
                  {crop.suitability} ({Math.round(crop.overallScore)}%)
                </span>
              </div>
              <div className="crop-detail">
                <span className="crop-detail-label">Temperature:</span>
                <span className="crop-detail-value">
                  {crop.optimalTemp}
                  {temp < crop.tempMin && <span className="condition-note"> (Too cold)</span>}
                  {temp > crop.tempMax && <span className="condition-note"> (Too hot)</span>}
                </span>
              </div>
              <div className="crop-detail">
                <span className="crop-detail-label">Humidity:</span>
                <span className="crop-detail-value">
                  {crop.optimalHumidity}
                  {humidity < crop.humidityMin && <span className="condition-note"> (Too dry)</span>}
                  {humidity > crop.humidityMax && <span className="condition-note"> (Too humid)</span>}
                </span>
              </div>
              <div className="crop-detail">
                <span className="crop-detail-label">Soil:</span>
                <span className="crop-detail-value">{crop.soil}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="crop-calendar">
        <h3>Crop Calendar</h3>
        <div className="calendar-legend">
          <div className="legend-item">
            <div className="legend-color planting"></div>
            <span>Planting</span>
          </div>
          <div className="legend-item">
            <div className="legend-color harvesting"></div>
            <span>Harvesting</span>
          </div>
        </div>
        
        <table className="calendar-grid">
          <thead>
            <tr className="months-header">
              <th></th> {/* Empty cell for alignment */}
              {months.map((month, index) => (
                <th key={index} className={`month-label ${index + 1 === currentMonth ? 'current-month' : ''}`}>
                  {month}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cropRecommendations.map((crop, cropIndex) => (
              <tr key={cropIndex} className="growing-season">
                <td className="season-label">{crop.name}</td>
                {months.map((_, monthIndex) => {
                  const monthNum = monthIndex + 1;
                  const isPlanting = crop.seasons.planting.includes(monthNum);
                  const isHarvesting = crop.seasons.harvesting.includes(monthNum);
                  const isCurrent = monthNum === currentMonth;
                  
                  let blockClass = '';
                  if (isPlanting) blockClass = 'planting';
                  else if (isHarvesting) blockClass = 'harvesting';
                  else blockClass = 'inactive';
                  
                  if (isCurrent) blockClass += ' current-month';
                  
                  const seasonType = isPlanting ? 'Planting' : isHarvesting ? 'Harvesting' : 'Not growing';
                  
                  return (
                    <td 
                      key={monthIndex} 
                      className="month-block" 
                      title={`${crop.name}: ${seasonType} in ${months[monthIndex]}`}
                    >
                      <div className={`month-block-inner ${blockClass}`}></div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CropSuggestions; 