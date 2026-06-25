import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './dash.css';

const Dashboard = () => {
    const { user } = useAuth();
    const [dashboardData, setDashboardData] = useState({
        activities: []
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Fetch dashboard data
    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError('');

            setDashboardData({
                activities: generateRecentActivities()
            });

        } catch (error) {
            console.error('Dashboard error:', error);
            setError('Failed to load dashboard data. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Generate recent activities
    const generateRecentActivities = () => {
        const activities = [];
        const now = new Date();
        
        // Add default activities
        const defaultActivities = [
            { id: 'activity-1', action: 'Welcome to AgriSmart Dashboard', date: new Date().toLocaleDateString(), type: 'system' },
            { id: 'activity-2', action: 'System updated successfully', date: new Date(now - 86400000).toLocaleDateString(), type: 'system' },
            { id: 'activity-3', action: 'New features available', date: new Date(now - 172800000).toLocaleDateString(), type: 'update' },
            { id: 'activity-4', action: 'Explore machinery booking options', date: new Date(now - 259200000).toLocaleDateString(), type: 'info' },
            { id: 'activity-5', action: 'Check fertilizer inventory', date: new Date(now - 345600000).toLocaleDateString(), type: 'info' }
        ];
        
        return defaultActivities;
    };

    useEffect(() => {
        fetchDashboardData();
    }, [user]);

    // Quick actions data
    const quickActions = [
        {
            id: 1,
            title: 'Book Machinery',
            description: 'Rent agricultural machinery and equipment',
            icon: '🚜',
            color: '#4CAF50',
            link: '/machinery'
        },
        {
            id: 2,
            title: 'Order Fertilizers',
            description: 'Purchase high-quality fertilizers for your crops',
            icon: '🧪',
            color: '#2196F3',
            link: '/fertilizers'
        },
        {
            id: 3,
            title: 'My Bookings',
            description: 'View and manage your current bookings',
            icon: '📋',
            color: '#FF9800',
            link: '/my-bookings'
        },
        {
            id: 4,
            title: 'Crop Advisory',
            description: 'Get expert advice for your crops',
            icon: '🌱',
            color: '#9C27B0',
            link: '/advisory'
        }
    ];

    // Farming tips
    const farmingTips = [
        "Water your plants early in the morning to reduce evaporation.",
        "Rotate crops annually to maintain soil health and prevent diseases.",
        "Use organic compost to improve soil structure and fertility.",
        "Monitor soil pH regularly for optimal nutrient absorption.",
        "Practice integrated pest management to reduce chemical usage."
    ];

    if (loading) {
        return (
            <div className="dashboard-page">
                <div className="container">
                    <div className="loading-spinner">
                        <div>Loading your dashboard...</div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-page">
                <div className="container">
                    <div className="error-message">
                        {error}
                        <button 
                            onClick={fetchDashboardData}
                            style={{ 
                                marginLeft: '10px', 
                                padding: '8px 16px',
                                background: '#007bff',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        >
                            Retry
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            {/* Header Section */}
            <div className="dashboard-header">
                <div className="container">
                    <div className="header-content">
                        <div className="welcome-section">
                            <h1>Welcome back, {user?.name || 'Farmer'}! 👋</h1>
                            <p>Here's what's happening with your farm today</p>
                            {user?.email && (
                                <div className="user-email">
                                    <span className="email-label">Logged in as:</span>
                                    <span className="email-value">{user.email}</span>
                                </div>
                            )}
                        </div>
                        <div className="weather-widget">
                            <div className="weather-icon">🌤️</div>
                            <div className="weather-info">
                                <div className="temperature">24°C</div>
                                <div className="weather-desc">Partly Cloudy</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container">
                {/* REMOVED: Statistics Grid Section */}

                {/* Main Dashboard Content */}
                <div className="dashboard-content">
                    {/* Left Column */}
                    <div className="left-column">
                        {/* Quick Actions */}
                        <div className="card quick-actions-card">
                            <div className="card-header">
                                <div>
                                    <h3>Quick Actions</h3>
                                    <div className="actions-subtitle">Get things done quickly</div>
                                </div>
                                <a href="/all-actions" className="view-all">View All</a>
                            </div>
                            <div className="actions-grid">
                                {quickActions.map(action => (
                                    <a 
                                        key={action.id} 
                                        href={action.link} 
                                        className="action-card"
                                        style={{ '--action-color': action.color }}
                                    >
                                        <div className="action-header">
                                            <div 
                                                className="action-icon"
                                                style={{ color: action.color }}
                                            >
                                                {action.icon}
                                            </div>
                                            <div className="action-title">{action.title}</div>
                                        </div>
                                        <div className="action-description">{action.description}</div>
                                        <div className="action-arrow">→</div>
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Recent Activities */}
                        <div className="card">
                            <div className="card-header">
                                <div>
                                    <h3>Recent Activities</h3>
                                    <div className="actions-subtitle">Latest updates from your farm</div>
                                </div>
                                <button 
                                    className="refresh-btn-small"
                                    onClick={fetchDashboardData}
                                    title="Refresh activities"
                                >
                                    🔄
                                </button>
                            </div>
                            <div className="activities-list">
                                {dashboardData.activities.length > 0 ? (
                                    dashboardData.activities.map(activity => (
                                        <div key={activity.id} className="activity-item">
                                            <div 
                                                className="activity-icon"
                                                style={{ 
                                                    color: activity.type === 'new' ? '#4CAF50' : 
                                                           activity.type === 'system' ? '#2196F3' : '#FF9800'
                                                }}
                                            >
                                                {activity.type === 'new' ? '🆕' : 
                                                 activity.type === 'system' ? '⚙️' : '🔄'}
                                            </div>
                                            <div className="activity-details">
                                                <div className="activity-action">{activity.action}</div>
                                                <div className="activity-date">{activity.date}</div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="no-activities">No recent activities</div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="right-column">
                        {/* REMOVED: Recent Bookings Section */}

                        {/* Farming Tips */}
                        <div className="card tips-card">
                            <h3>💡 Farming Tips</h3>
                            <div className="tips-list">
                                {farmingTips.map((tip, index) => (
                                    <div key={index} className="tip-item">
                                        <div className="tip-icon">💡</div>
                                        <div className="tip-content">{tip}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;