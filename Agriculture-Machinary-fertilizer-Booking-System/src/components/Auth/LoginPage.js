import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import './Auth.css';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Basic validation
      if (!email || !password) {
        throw new Error('Please fill in all fields');
      }

      // Simulate API call - replace this with actual API call
      const loginSuccess = await simulateLoginAPI(email, password);
      
      if (loginSuccess) {
        // For demo purposes - create user data
        const userData = { 
          id: '1', 
          name: email.split('@')[0], 
          email: email, 
          role: 'farmer' 
        };
        const token = 'demo-auth-token';
        
        login(userData, token);
        navigate('/dashboard');
      } else {
        throw new Error('Invalid email or password');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Simulate API call - replace with actual API
  const simulateLoginAPI = (email, password) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // For demo, accept any non-empty credentials
        resolve(email && password);
      }, 1000);
    });
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Login to AgriSmart</h2>
        
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="email">Email:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              disabled={loading}
            />
          </div>
          
          <div className="form-group">
            <label htmlFor="password">Password:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>
          
          <button 
            type="submit" 
            className="auth-btn"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-link">
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
        
        {/* Demo credentials */}
        <div className="demo-credentials">
          <p><strong>Demo:</strong> Use any email and password</p>
          <p><strong>Example:</strong> farmer@example.com / anypassword</p>
        </div>

        {/* Admin login link */}
        <div className="admin-login-link">
          <p>Are you an administrator? <Link to="/admin/login">Login here</Link></p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;