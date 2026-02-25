import React, { useState, useEffect } from 'react';
import { Container, Table, Card, Button, Form, Row, Col, Pagination } from 'react-bootstrap';
import { FaCloudSun, FaMapMarkerAlt, FaUser, FaCalendarAlt, FaThermometerHalf, FaTint } from 'react-icons/fa';
import api from '../../services/api';
import './Admin.css';

const WeatherHistory = () => {
  const [weatherHistory, setWeatherHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  useEffect(() => {
    const fetchWeatherHistory = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/admin/weather-history?page=${currentPage}&limit=10`);
        setWeatherHistory(response.data.data);
        setTotalPages(response.data.totalPages);
        setError(null);
      } catch (err) {
        console.error('Error fetching weather history:', err);
        setError('Failed to load weather history. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherHistory();
  }, [currentPage]);

  const handleSearch = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const response = await api.get(`/admin/weather-history?location=${searchTerm}`);
      setWeatherHistory(response.data.data);
      setTotalPages(response.data.totalPages);
      setCurrentPage(1);
      setError(null);
    } catch (err) {
      console.error('Error searching weather history:', err);
      setError('Failed to search weather history. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const renderPagination = () => {
    const items = [];
    
    // Previous button
    items.push(
      <Pagination.Prev 
        key="prev"
        disabled={currentPage === 1}
        onClick={() => handlePageChange(currentPage - 1)}
      />
    );
    
    // Page numbers
    for (let number = 1; number <= totalPages; number++) {
      if (
        number === 1 || 
        number === totalPages || 
        (number >= currentPage - 1 && number <= currentPage + 1)
      ) {
        items.push(
          <Pagination.Item 
            key={number}
            active={number === currentPage}
            onClick={() => handlePageChange(number)}
          >
            {number}
          </Pagination.Item>
        );
      } else if (number === currentPage - 2 || number === currentPage + 2) {
        items.push(<Pagination.Ellipsis key={`ellipsis-${number}`} />);
      }
    }
    
    // Next button
    items.push(
      <Pagination.Next 
        key="next"
        disabled={currentPage === totalPages}
        onClick={() => handlePageChange(currentPage + 1)}
      />
    );
    
    return <Pagination>{items}</Pagination>;
  };

  if (loading && weatherHistory.length === 0) {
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
        <h1 className="mb-0">Weather Search History</h1>
      </div>
      
      <Row className="mb-4">
        <Col md={6}>
          <Form onSubmit={handleSearch}>
            <Form.Group>
              <Form.Label>Search by location</Form.Label>
              <div className="d-flex">
                <Form.Control
                  type="text"
                  placeholder="Enter location name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Button type="submit" variant="primary" className="ms-2">
                  Search
                </Button>
              </div>
            </Form.Group>
          </Form>
        </Col>
      </Row>
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      {loading && (
        <div className="text-center my-3">
          <div className="spinner-border spinner-border-sm" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
        </div>
      )}
      
      <Card>
        <Card.Body>
          <div className="table-container">
            <Table responsive className="admin-table">
              <thead>
                <tr>
                  <th>Location</th>
                  <th>User</th>
                  <th>Date</th>
                  <th>Temperature</th>
                  <th>Humidity</th>
                  <th>Wind Speed</th>
                  <th>Condition</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {weatherHistory.length > 0 ? (
                  weatherHistory.map(record => (
                    <tr key={record._id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaMapMarkerAlt className="me-2" />
                          {record.location}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaUser className="me-2" />
                          {record.user ? record.user.name : 'Anonymous'}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaCalendarAlt className="me-2" />
                          {new Date(record.date).toLocaleString()}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaThermometerHalf className="me-2" />
                          {record.temperature}°C
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaTint className="me-2" />
                          {record.humidity}%
                        </div>
                      </td>
                      <td>{record.windSpeed} m/s</td>
                      <td>
                        <div className="d-flex align-items-center">
                          <FaCloudSun className="me-2" />
                          {record.weatherCondition}
                        </div>
                      </td>
                      <td>
                        <Button size="sm" variant="outline-primary">
                          View Details
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="text-center">No weather history records found</td>
                  </tr>
                )}
              </tbody>
            </Table>
          </div>
          
          {!loading && weatherHistory.length > 0 && (
            <div className="pagination-container">
              {renderPagination()}
            </div>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
};

export default WeatherHistory; 