import React from 'react';
import { FaSeedling, FaHeart } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="container footer-container">
        <div className="footer-info">
          <div className="footer-logo">
            <FaSeedling /> FarmWeather
          </div>
          <p className="footer-text">Helping farmers make climate-smart decisions</p>
        </div>
        <div className="footer-credits">
          <p>Made with <FaHeart style={{color: '#e25555'}} /> for agriculture</p>
          <p>© 2025 FarmWeather. All Rights Reserved.</p>
        </div>
      </div>

      {/* Weather Data Modal */}
      <div className="modal fade" id="weatherDataModal" tabIndex="-1" aria-labelledby="weatherDataModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="weatherDataModalLabel">Weather Data</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <h6>Data Source</h6>
              <p>All weather data is provided by the OpenWeather API, one of the leading providers of weather data worldwide.</p>
              
              <h6>Weather Metrics</h6>
              <p>Our application displays the following weather metrics:</p>
              <ul>
                <li><strong>Temperature:</strong> Current temperature in Celsius</li>
                <li><strong>Humidity:</strong> Air moisture content in percentage</li>
                <li><strong>Wind Speed:</strong> Wind speed in km/h</li>
                <li><strong>Pressure:</strong> Atmospheric pressure in hPa</li>
                <li><strong>Cloudiness:</strong> Cloud cover in percentage</li>
                <li><strong>Visibility:</strong> Visibility distance in km</li>
                <li><strong>Sunrise/Sunset:</strong> Times for sunrise and sunset</li>
              </ul>
              
              <h6>Data Refresh</h6>
              <p>Weather data is refreshed each time you search for a location or click on the "Current Location" button.</p>
              
              <h6>Limitations</h6>
              <p>Weather forecasts are subject to change and have a typical accuracy range of 80-85%. For critical agricultural decisions, we recommend consulting multiple sources.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-close-modal" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>

      {/* About Modal */}
      <div className="modal fade" id="aboutModal" tabIndex="-1" aria-labelledby="aboutModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="aboutModalLabel">About FarmWeather</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <p>FarmWeather is a specialized weather application designed specifically for farmers and agricultural professionals.</p>
              
              <h6>Our Mission</h6>
              <p>To provide accurate, timely, and relevant weather information to help farmers make informed decisions that optimize crop yields and reduce weather-related risks.</p>
              
              <h6>Features</h6>
              <ul>
                <li>Real-time weather data for any location worldwide</li>
                <li>Crop recommendations based on current weather conditions</li>
                <li>Planting and harvesting calendar for common crops</li>
                <li>Mobile-friendly design for access in the field</li>
              </ul>
              
              <h6>Technology</h6>
              <p>Built with React.js and powered by the OpenWeather API, FarmWeather combines modern web technologies with reliable weather data sources.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-close-modal" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>

      {/* Contact Modal */}
      <div className="modal fade" id="contactModal" tabIndex="-1" aria-labelledby="contactModalLabel" aria-hidden="true">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="contactModalLabel">Contact Us</h5>
              <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div className="modal-body">
              <p>We'd love to hear from you! Please reach out with any questions, feedback, or suggestions.</p>
              
              <h6>Contact Information</h6>
              <ul className="list-unstyled">
                <li><strong>Email:</strong> info@farmweather.com</li>
                <li><strong>Phone:</strong> +1 (555) 123-4567</li>
                <li><strong>Address:</strong> 123 Agriculture Way, Farmington, CA 95230</li>
              </ul>
              
              <h6>Support Hours</h6>
              <p>Monday - Friday: 8:00 AM - 6:00 PM (PST)<br />
              Saturday: 9:00 AM - 2:00 PM (PST)<br />
              Sunday: Closed</p>
              
              <h6>Follow Us</h6>
              <p>Connect with us on social media for updates, tips, and agricultural insights.</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-close-modal" data-bs-dismiss="modal">Close</button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer; 