import React, { useState } from 'react';
import { Modal, Button, Nav } from 'react-bootstrap';
import Login from './Login';
import Register from './Register';

const AuthModal = ({ show, handleClose, onAuthSuccess }) => {
  const [activeTab, setActiveTab] = useState('login');

  const handleLoginSuccess = (user) => {
    console.log('Login successful, user:', user);
    if (onAuthSuccess) {
      onAuthSuccess(user);
    }
    handleClose();
  };

  const handleRegisterSuccess = (user) => {
    console.log('Registration successful, user:', user);
    if (onAuthSuccess) {
      onAuthSuccess(user);
    }
    handleClose();
  };

  const switchTab = (tab) => {
    console.log('Switching to tab:', tab);
    setActiveTab(tab);
  };

  console.log('AuthModal render - activeTab:', activeTab, 'show:', show);

  return (
    <Modal show={show} onHide={handleClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          {activeTab === 'login' ? 'Login to FarmWeather' : 'Create an Account'}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Nav variant="tabs" className="mb-3">
          <Nav.Item>
            <Nav.Link 
              onClick={() => switchTab('login')}
              active={activeTab === 'login'}
              style={{ cursor: 'pointer' }}
            >
              Login
            </Nav.Link>
          </Nav.Item>
          <Nav.Item>
            <Nav.Link 
              onClick={() => switchTab('register')}
              active={activeTab === 'register'}
              style={{ cursor: 'pointer' }}
            >
              Register
            </Nav.Link>
          </Nav.Item>
        </Nav>
        
        {activeTab === 'login' ? (
          <Login onLoginSuccess={handleLoginSuccess} />
        ) : (
          <Register onRegisterSuccess={handleRegisterSuccess} onClose={handleClose} />
        )}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>
          Cancel
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default AuthModal; 