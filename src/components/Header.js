import React, { useState, useEffect } from 'react';
import { FaSeedling, FaUserCircle } from 'react-icons/fa';
import { Modal, Button, Dropdown } from 'react-bootstrap';
import { AuthModal, Profile } from './Auth';
import { authService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import './Header.css';

const Header = () => {
  const navigate = useNavigate();
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showWeatherDataModal, setShowWeatherDataModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = authService.getStoredUser();
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const handleAboutClose = () => setShowAboutModal(false);
  const handleAboutShow = () => setShowAboutModal(true);

  const handleWeatherDataClose = () => setShowWeatherDataModal(false);
  const handleWeatherDataShow = () => setShowWeatherDataModal(true);

  const handleContactClose = () => setShowContactModal(false);
  const handleContactShow = () => setShowContactModal(true);
  
  const handleAuthClose = () => setShowAuthModal(false);
  const handleAuthShow = () => setShowAuthModal(true);
  
  const handleProfileClose = () => setShowProfileModal(false);
  const handleProfileShow = () => setShowProfileModal(true);
  
  const handleLogout = () => {
    authService.logout();
    setUser(null);
  };
  
  const handleAuthSuccess = (userData) => {
    setUser(userData);
  };
  
  const handleProfileUpdate = (userData) => {
    setUser(userData);
    // Also update local storage
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const navigateToAdmin = () => {
    navigate('/admin');
  };

  return (
    <header className="header">
      <div className="container header-container">
        <div className="logo-container">
          <a href="/" className="logo">
            <FaSeedling className="logo-icon" />
            FarmWeather
          </a>
          <p className="tagline">Helping farmers make climate-smart decisions</p>
        </div>
        <div className="header-links">
          <button className="header-link" onClick={handleWeatherDataShow}>
            Weather Data
          </button>
          <button className="header-link" onClick={handleAboutShow}>
            About
          </button>
          <button className="header-link" onClick={handleContactShow}>
            Contact
          </button>
          
          {user ? (
            <Dropdown align="end">
              <Dropdown.Toggle variant="link" id="user-dropdown" className="user-dropdown">
                <FaUserCircle className="user-icon" /> {user.name}
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Item onClick={handleProfileShow}>My Profile</Dropdown.Item>
                {user && user.role === 'admin' && (
                  <>
                    <Dropdown.Item onClick={navigateToAdmin}>Admin Dashboard</Dropdown.Item>
                    <Dropdown.Divider />
                  </>
                )}
                <Dropdown.Divider />
                <Dropdown.Item onClick={handleLogout}>Logout</Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          ) : (
            <div>
              <button className="header-link login-btn" onClick={handleAuthShow}>
                Login / Register
              </button>
              <button 
                className="header-link ms-2" 
                onClick={navigateToAdmin} 
                style={{textDecoration: 'none'}}
              >
                Admin
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* About Modal */}
      <Modal show={showAboutModal} onHide={handleAboutClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>About FarmWeather</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>FarmWeather is a dedicated platform for farmers and agricultural enthusiasts to make climate-smart decisions.</p>
          <p>Our application provides real-time weather data and crop suggestions based on current weather conditions to help optimize farming practices.</p>
          <p>We aim to support sustainable agriculture by providing actionable insights that consider both immediate weather conditions and long-term climate trends.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleAboutClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Weather Data Modal */}
      <Modal show={showWeatherDataModal} onHide={handleWeatherDataClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Weather Data Information</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Our weather data is sourced from the OpenWeatherMap API, providing accurate and up-to-date information.</p>
          <p>The app displays temperature, humidity, wind speed, and other key metrics to help you understand current conditions.</p>
          <p>Weather data is updated in real-time when you search for a location or use your current position.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleWeatherDataClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Contact Modal */}
      <Modal show={showContactModal} onHide={handleContactClose} centered>
        <Modal.Header closeButton>
          <Modal.Title>Contact Us</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Have questions or suggestions? We'd love to hear from you!</p>
          <p>Email: zain221h@gmail.com</p>
          <p>Phone: 8597661753, 9123360697</p>
          <p>Follow us on social media for updates and agricultural tips.</p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleContactClose}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Auth Modal */}
      <AuthModal 
        show={showAuthModal} 
        handleClose={handleAuthClose} 
        onAuthSuccess={handleAuthSuccess}
      />
      
      {/* Profile Modal */}
      <Profile 
        show={showProfileModal} 
        handleClose={handleProfileClose} 
        currentUser={user}
        onProfileUpdate={handleProfileUpdate}
      />
    </header>
  );
};

export default Header; 