import React, { useState, useEffect } from 'react';
import { authService } from '../../services/api';
import { useNavigate, useLocation } from 'react-router-dom';
import './Auth.css';

const Login = ({ onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [adminLoginRequired, setAdminLoginRequired] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const isStandalone = !onClose; // Check if this is a standalone login page

  useEffect(() => {
    if (isStandalone) {
      const redirectPath = sessionStorage.getItem('redirectAfterLogin');
      if (redirectPath && redirectPath.includes('/admin')) {
        setAdminLoginRequired(true);
      }
    }
  }, [isStandalone]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await authService.login({ email, password });
      setLoading(false);
      
      // If this is used as a component in a modal
      if (onLoginSuccess) {
        onLoginSuccess(result.user);
      }
      if (onClose) {
        onClose();
      }
      
      // If this is the standalone login page
      if (isStandalone) {
        // Check if there's a redirect path stored
        const redirectPath = sessionStorage.getItem('redirectAfterLogin');
        
        if (redirectPath && result.user.role === 'admin' && redirectPath.includes('/admin')) {
          sessionStorage.removeItem('redirectAfterLogin');
          navigate(redirectPath);
        } else if (result.user.role === 'admin') {
          navigate('/admin');
        } else if (adminLoginRequired && result.user.role !== 'admin') {
          // User tried to access admin but doesn't have admin role
          setError("You don't have admin privileges. Please log in with an admin account.");
        } else {
          navigate('/');
        }
      }
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className={`auth-form ${isStandalone ? 'standalone-auth' : ''}`}>
      <h2>Login</h2>
      
      {adminLoginRequired && isStandalone && (
        <div className="alert alert-info mb-3">
          <strong>Admin Access Required</strong>
          <p className="mb-0">Please log in with your admin credentials to access the dashboard.</p>
        </div>
      )}
      
      {error && <div className="alert alert-danger">{error}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group mb-3">
          <label htmlFor="email">Email</label>
          <input
            type="email"
            className="form-control"
            id="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group mb-3">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            className="form-control"
            id="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="btn btn-primary w-100"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
};

export default Login; 