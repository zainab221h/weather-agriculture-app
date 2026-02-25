import React, { useState, useEffect } from 'react';
import { Container, Table, Card, Button, Form, Badge, Modal } from 'react-bootstrap';
import { FaSeedling, FaThermometerHalf, FaTint, FaMapMarkerAlt } from 'react-icons/fa';
import api from '../../services/api';
import './Admin.css';

const CropsList = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Add state for modals
  const [viewModalShow, setViewModalShow] = useState(false);
  const [editModalShow, setEditModalShow] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    tempMin: '',
    tempMax: '',
    humidityMin: '',
    humidityMax: '',
    waterRequirements: '',
    growthDuration: '',
    soil: '',
    regions: []
  });

  useEffect(() => {
    const fetchCrops = async () => {
      try {
        setLoading(true);
        const response = await api.get('/admin/crops');
        setCrops(response.data.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching crops:', err);
        setError('Failed to load crops data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchCrops();
  }, []);

  const filteredCrops = crops.filter(crop => 
    crop.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (crop.description && crop.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  
  // Handle view crop
  const handleViewCrop = (crop) => {
    setSelectedCrop(crop);
    setViewModalShow(true);
  };
  
  // Handle edit crop
  const handleEditCrop = (crop) => {
    setSelectedCrop(crop);
    setFormData({
      name: crop.name,
      description: crop.description || '',
      tempMin: crop.tempMin,
      tempMax: crop.tempMax,
      humidityMin: crop.humidityMin,
      humidityMax: crop.humidityMax,
      waterRequirements: crop.waterRequirements,
      growthDuration: crop.growthDuration,
      soil: crop.soil,
      regions: crop.regions
    });
    setEditModalShow(true);
  };
  
  // Handle form input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };
  
  // Handle regions change
  const handleRegionsChange = (e) => {
    const regions = e.target.value.split(',').map(region => region.trim());
    setFormData({
      ...formData,
      regions
    });
  };
  
  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put(`/admin/crops/${selectedCrop._id}`, formData);
      
      // Update the crops list with the updated crop
      setCrops(crops.map(crop => 
        crop._id === selectedCrop._id ? response.data.data : crop
      ));
      
      setEditModalShow(false);
      // Show success message
      alert('Crop updated successfully');
    } catch (err) {
      console.error('Error updating crop:', err);
      alert('Failed to update crop. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="text-center my-5">
        <div className="spinner-border" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <Container className="admin-dashboard py-4">
      <div className="admin-toolbar">
        <h1 className="mb-0">Crop Management</h1>
        <Form.Group>
          <Form.Control
            type="text"
            placeholder="Search crops..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Form.Group>
      </div>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <Card>
        <Card.Body>
          <div className="table-container">
            <Table responsive className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Temperature Range</th>
                  <th>Humidity Range</th>
                  <th>Water Requirements</th>
                  <th>Growth Duration</th>
                  <th>Regions</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCrops.length > 0 ? (
                  filteredCrops.map(crop => (
                    <tr key={crop._id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaSeedling className="me-2" style={{ color: '#2ecc71' }} />
                          {crop.name}
                        </div>
                        <small className="text-muted">{crop.soil}</small>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaThermometerHalf className="me-2" style={{ color: '#e74c3c' }} />
                          {crop.tempMin}°C - {crop.tempMax}°C
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaTint className="me-2" style={{ color: '#3498db' }} />
                          {crop.humidityMin}% - {crop.humidityMax}%
                        </div>
                      </td>
                      <td>{crop.waterRequirements}</td>
                      <td>{crop.growthDuration}</td>
                      <td>
                        <div className="d-flex align-items-center flex-wrap">
                          <FaMapMarkerAlt className="me-2" style={{ color: '#9b59b6' }} />
                          {crop.regions.map((region, index) => (
                            <Badge key={index} bg="info" className="me-1 mb-1">{region}</Badge>
                          ))}
                        </div>
                      </td>
                      <td>
                        <Button 
                          size="sm" 
                          variant="outline-primary" 
                          className="me-1 mb-1"
                          onClick={() => handleViewCrop(crop)}
                        >
                          View
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline-secondary" 
                          className="mb-1"
                          onClick={() => handleEditCrop(crop)}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center">No crops found</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>
      
      {/* View Crop Modal */}
      <Modal show={viewModalShow} onHide={() => setViewModalShow(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Crop Details</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCrop && (
            <div>
              <h4>{selectedCrop.name}</h4>
              {selectedCrop.description && (
                <p className="mb-3">{selectedCrop.description}</p>
              )}
              <div className="row mb-3">
                <div className="col-md-6">
                  <p><strong>Temperature Range:</strong> {selectedCrop.tempMin}°C - {selectedCrop.tempMax}°C</p>
                  <p><strong>Humidity Range:</strong> {selectedCrop.humidityMin}% - {selectedCrop.humidityMax}%</p>
                  <p><strong>Water Requirements:</strong> {selectedCrop.waterRequirements}</p>
                </div>
                <div className="col-md-6">
                  <p><strong>Growth Duration:</strong> {selectedCrop.growthDuration}</p>
                  <p><strong>Soil Type:</strong> {selectedCrop.soil}</p>
                  <p>
                    <strong>Regions:</strong>{' '}
                    {selectedCrop.regions.join(', ')}
                  </p>
                </div>
              </div>
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setViewModalShow(false)}>
            Close
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Crop Modal */}
      <Modal show={editModalShow} onHide={() => setEditModalShow(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Edit Crop</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedCrop && (
            <Form onSubmit={handleSubmit}>
              <Form.Group className="mb-3">
                <Form.Label>Name</Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                />
              </Form.Group>
              
              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Min Temperature (°C)</Form.Label>
                    <Form.Control
                      type="number"
                      name="tempMin"
                      value={formData.tempMin}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Max Temperature (°C)</Form.Label>
                    <Form.Control
                      type="number"
                      name="tempMax"
                      value={formData.tempMax}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Min Humidity (%)</Form.Label>
                    <Form.Control
                      type="number"
                      name="humidityMin"
                      value={formData.humidityMin}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </div>
                <div className="col-md-6">
                  <Form.Group className="mb-3">
                    <Form.Label>Max Humidity (%)</Form.Label>
                    <Form.Control
                      type="number"
                      name="humidityMax"
                      value={formData.humidityMax}
                      onChange={handleInputChange}
                      required
                    />
                  </Form.Group>
                </div>
              </div>
              
              <Form.Group className="mb-3">
                <Form.Label>Water Requirements</Form.Label>
                <Form.Control
                  type="text"
                  name="waterRequirements"
                  value={formData.waterRequirements}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Growth Duration</Form.Label>
                <Form.Control
                  type="text"
                  name="growthDuration"
                  value={formData.growthDuration}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Soil Type</Form.Label>
                <Form.Control
                  type="text"
                  name="soil"
                  value={formData.soil}
                  onChange={handleInputChange}
                  required
                />
              </Form.Group>
              
              <Form.Group className="mb-3">
                <Form.Label>Regions (comma separated)</Form.Label>
                <Form.Control
                  type="text"
                  name="regions"
                  value={formData.regions.join(', ')}
                  onChange={handleRegionsChange}
                  required
                />
              </Form.Group>
              
              <div className="d-flex justify-content-end">
                <Button variant="secondary" className="me-2" onClick={() => setEditModalShow(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Save Changes
                </Button>
              </div>
            </Form>
          )}
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default CropsList; 