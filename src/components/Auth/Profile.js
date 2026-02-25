import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { authService } from '../../services/api';
import './Auth.css';

const Profile = ({ show, handleClose, currentUser, onProfileUpdate }) => {
  const [name, setName] = useState('');
  const [farmLocation, setFarmLocation] = useState('');
  const [preferredCrops, setPreferredCrops] = useState([]);
  const [savedLocations, setSavedLocations] = useState([]);
  const [newLocation, setNewLocation] = useState('');
  const [newCrop, setNewCrop] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [tokenError, setTokenError] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setFarmLocation(currentUser.farmLocation || '');
      setPreferredCrops(currentUser.preferredCrops || []);
      setSavedLocations(currentUser.savedLocations || []);
      // Reset any errors when user data changes
      setError('');
      setTokenError(false);
    }
  }, [currentUser]);

  // Check if token is valid
  useEffect(() => {
    const checkToken = async () => {
      if (show && currentUser) {
        try {
          // Try to get current user to validate token
          await authService.getCurrentUser();
          setTokenError(false);
        } catch (err) {
          if (err.response && err.response.status === 401) {
            setTokenError(true);
          }
        }
      }
    };
    
    checkToken();
  }, [show, currentUser]);

  const handleAddLocation = () => {
    if (newLocation.trim() && !savedLocations.includes(newLocation.trim())) {
      setSavedLocations([...savedLocations, newLocation.trim()]);
      setNewLocation('');
    }
  };

  const handleRemoveLocation = (location) => {
    setSavedLocations(savedLocations.filter(loc => loc !== location));
  };

  const handleAddCrop = () => {
    if (newCrop.trim() && !preferredCrops.includes(newCrop.trim())) {
      setPreferredCrops([...preferredCrops, newCrop.trim()]);
      setNewCrop('');
    }
  };

  const handleRemoveCrop = (crop) => {
    setPreferredCrops(preferredCrops.filter(c => c !== crop));
  };

  const handleRelogin = () => {
    // Close the profile modal
    handleClose();
    
    // Clear the token and user from localStorage
    authService.logout();
    
    // Trigger a page reload to reset the app state
    window.location.reload();
  };

  const handleLogout = () => {
    // Close the profile modal
    handleClose();
    
    // Clear the token and user from localStorage
    authService.logout();
    
    // Trigger a page reload to reset the app state
    window.location.reload();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    // Check if token exists
    if (!localStorage.getItem('token')) {
      setLoading(false);
      setTokenError(true);
      return;
    }

    try {
      const updatedUser = await authService.updateProfile({
        name,
        farmLocation,
        preferredCrops,
        savedLocations
      });
      
      setLoading(false);
      setSuccess('Profile updated successfully!');
      
      if (onProfileUpdate) {
        onProfileUpdate(updatedUser.user);
      }
      
      setTimeout(() => {
        setSuccess('');
      }, 3000);
    } catch (err) {
      setLoading(false);
      // Check for authentication errors
      if (err.response && err.response.status === 401) {
        setTokenError(true);
      } else {
        setError(err.response?.data?.message || 'Failed to update profile. Please try again.');
      }
    }
  };

  return (
    <Modal show={show} onHide={handleClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Your Profile</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {tokenError ? (
          <div>
            <Alert variant="warning">
              Your session has expired or is invalid. Please log in again.
            </Alert>
            <div className="text-center">
              <Button variant="primary" onClick={handleRelogin}>
                Return to Login
              </Button>
            </div>
          </div>
        ) : (
          <>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}
            
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Full Name</Form.Label>
                <Form.Control
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  value={currentUser?.email}
                  disabled
                />
                <Form.Text className="text-muted">
                  You cannot change your email address.
                </Form.Text>
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Farm Location</Form.Label>
                <Form.Control
                  type="text"
                  value={farmLocation}
                  onChange={(e) => setFarmLocation(e.target.value)}
                  placeholder="Enter your primary farm location"
                />
              </Form.Group>
              
              <Form.Group className="mb-4">
                <Form.Label>Saved Locations</Form.Label>
                <div className="d-flex mb-2">
                  <Form.Control
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Add a location you frequently check"
                    className="me-2"
                  />
                  <Button variant="outline-primary" onClick={handleAddLocation}>
                    Add
                  </Button>
                </div>
                
                <div className="saved-items">
                  {savedLocations.length === 0 ? (
                    <p className="text-muted">No saved locations yet</p>
                  ) : (
                    savedLocations.map((location, index) => (
                      <div key={index} className="saved-item">
                        <span>{location}</span>
                        <Button
                          variant="link"
                          className="text-danger p-0 ms-2"
                          onClick={() => handleRemoveLocation(location)}
                        >
                          Remove
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </Form.Group>
              
              <Form.Group className="mb-4">
                <Form.Label>Preferred Crops</Form.Label>
                <div className="d-flex mb-2">
                  <Form.Control
                    type="text"
                    value={newCrop}
                    onChange={(e) => setNewCrop(e.target.value)}
                    placeholder="Add crops you're interested in"
                    className="me-2"
                  />
                  <Button variant="outline-primary" onClick={handleAddCrop}>
                    Add
                  </Button>
                </div>
                
                <div className="saved-items">
                  {preferredCrops.length === 0 ? (
                    <p className="text-muted">No preferred crops yet</p>
                  ) : (
                    preferredCrops.map((crop, index) => (
                      <div key={index} className="saved-item">
                        <span>{crop}</span>
                        <Button
                          variant="link"
                          className="text-danger p-0 ms-2"
                          onClick={() => handleRemoveCrop(crop)}
                        >
                          Remove
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              </Form.Group>
              
              <div className="d-grid gap-2 mb-4">
                <Button
                  variant="primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading ? 'Updating...' : 'Save Changes'}
                </Button>
              </div>

              <hr />
              
              <div className="d-grid gap-2">
                <Button
                  variant="danger"
                  type="button"
                  onClick={handleLogout}
                >
                  Logout
                </Button>
              </div>
            </Form>
          </>
        )}
      </Modal.Body>
    </Modal>
  );
};

export default Profile; 