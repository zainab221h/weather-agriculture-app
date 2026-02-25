import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Main App
import App from './App';

// Auth Components
import { Login, Register } from './components/Auth';

// Admin Components
import {
  AdminLayout,
  AdminDashboard,
  UsersList,
  CropsList,
  WeatherHistory
} from './components/Admin';

// Auth Service
import { authService } from './services/api';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const isLoggedIn = authService.isLoggedIn();
  const currentUser = authService.getStoredUser();
  const hasRequiredRole = !requiredRole || (currentUser && currentUser.role === requiredRole);
  
  if (!isLoggedIn || (requiredRole && !hasRequiredRole)) {
    // Store the redirect path in session storage
    sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
    return <Navigate to="/login" />;
  }
  
  return children;
};

const Router = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<App />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Admin Routes */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<UsersList />} />
          <Route path="crops" element={<CropsList />} />
          <Route path="weather-history" element={<WeatherHistory />} />
        </Route>
        
        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
};

export default Router; 