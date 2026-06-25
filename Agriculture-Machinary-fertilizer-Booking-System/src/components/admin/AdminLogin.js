import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';
import './AdminLogin.css';

const AdminLogin = () => {
    const [credentials, setCredentials] = useState({
        username: '', // Changed from email to username
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAdminAuth();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setCredentials({
            ...credentials,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const result = await login(credentials);
            if (result.success) {
                navigate('/admin/dashboard');
            } else {
                setError(result.message);
            }
        } catch (error) {
            setError('Login failed. Please try again.');
            console.error('Login error:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">
            <div className="admin-login-container">
                <div className="admin-login-card">
                    <div className="admin-login-header">
                        <h1>Admin Login</h1>
                        <p>Access the administration panel</p>
                    </div>

                    {error && (
                        <div className="admin-login-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="admin-login-form">
                        <div className="form-group">
                            <label htmlFor="username">Username</label> {/* Changed from email */}
                            <input
                                type="text"
                                id="username"
                                name="username"
                                value={credentials.username}
                                onChange={handleChange}
                                required
                                placeholder="Enter admin username"
                                disabled={loading}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={credentials.password}
                                onChange={handleChange}
                                required
                                placeholder="Enter admin password"
                                disabled={loading}
                            />
                        </div>

                        <button 
                            type="submit" 
                            className="admin-login-btn"
                            disabled={loading}
                        >
                            {loading ? 'Logging in...' : 'Login as Admin'}
                        </button>
                    </form>

                    <div className="admin-login-demo">
                        <h3>Demo Credentials:</h3>
                        <p><strong>Username:</strong> admin</p> {/* Changed from email */}
                        <p><strong>Password:</strong> admin123</p>
                    </div>

                    <div className="admin-login-footer">
                        <Link to="/" className="back-to-home">
                            ← Back to Home
                        </Link>
                        <Link to="/login" className="user-login-link">
                            User Login →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;