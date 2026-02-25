import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaUsers, FaSeedling, FaCloudSun, FaChartBar } from 'react-icons/fa';
import api from '../../services/api';
import './Admin.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    userCount: 0,
    cropCount: 0,
    weatherHistoryCount: 0,
    topLocations: [],
    recentSearches: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        setLoading(true);
        const response = await api.get('/admin/dashboard');
        setStats(response.data.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Failed to load dashboard data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardStats();
  }, []);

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
      <h1 className="mb-4">Admin Dashboard</h1>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <Row className="stats-cards mb-4">
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted">Total Users</h6>
                  <h3>{stats.userCount}</h3>
                </div>
                <FaUsers className="stats-icon" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted">Crop Varieties</h6>
                  <h3>{stats.cropCount}</h3>
                </div>
                <FaSeedling className="stats-icon" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted">Weather Searches</h6>
                  <h3>{stats.weatherHistoryCount}</h3>
                </div>
                <FaCloudSun className="stats-icon" />
              </div>
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={3} sm={6} className="mb-3">
          <Card className="h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="text-muted">Total Data Points</h6>
                  <h3>{stats.userCount + stats.cropCount + stats.weatherHistoryCount}</h3>
                </div>
                <FaChartBar className="stats-icon" />
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      <Row>
        <Col md={6} className="mb-4">
          <Card className="h-100">
            <Card.Header>
              <h5 className="mb-0">Top Searched Locations</h5>
            </Card.Header>
            <Card.Body>
              {stats.topLocations.length > 0 ? (
                <ul className="list-group list-group-flush">
                  {stats.topLocations.map((location, index) => (
                    <li key={index} className="list-group-item d-flex justify-content-between align-items-center">
                      {location._id}
                      <span className="badge bg-primary rounded-pill">{location.count}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No search data available yet</p>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        <Col md={6} className="mb-4">
          <Card className="h-100">
            <Card.Header>
              <h5 className="mb-0">Recent Searches</h5>
            </Card.Header>
            <Card.Body>
              {stats.recentSearches.length > 0 ? (
                <ul className="list-group list-group-flush">
                  {stats.recentSearches.map((search, index) => (
                    <li key={index} className="list-group-item">
                      <div className="d-flex w-100 justify-content-between">
                        <h6 className="mb-1">{search.location}</h6>
                        <small>{new Date(search.date).toLocaleDateString()}</small>
                      </div>
                      <p className="mb-1 text-muted">
                        {search.user ? `By: ${search.user.name}` : 'Anonymous'}
                      </p>
                      <small>Temp: {search.temperature}°C, Humidity: {search.humidity}%</small>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">No recent searches available</p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard; 