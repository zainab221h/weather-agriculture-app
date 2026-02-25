import React from 'react';
import { Outlet } from 'react-router-dom';
import { Container, Row, Col, Nav } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './Admin.css';

const AdminLayout = () => {
  return (
    <Container fluid className="admin-layout">
      <Row>
        <Col md={3} lg={2} className="admin-sidebar">
          <div className="admin-sidebar-header">
            <h3>Admin Panel</h3>
          </div>
          <Nav className="flex-column">
            <Nav.Item>
              <Link to="/admin" className="nav-link">
                Dashboard
              </Link>
            </Nav.Item>
            <Nav.Item>
              <Link to="/admin/users" className="nav-link">
                Users
              </Link>
            </Nav.Item>
            <Nav.Item>
              <Link to="/admin/crops" className="nav-link">
                Crops
              </Link>
            </Nav.Item>
            <Nav.Item>
              <Link to="/admin/weather-history" className="nav-link">
                Weather History
              </Link>
            </Nav.Item>
          </Nav>
        </Col>
        <Col md={9} lg={10} className="admin-content">
          <Outlet />
        </Col>
      </Row>
    </Container>
  );
};

export default AdminLayout; 