import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BookingService from '../../services/MachineryService';
import { getMockMachinery } from './mockData';
import './MachineryList.css';

const MachineryList = () => {
    const [machinery, setMachinery] = useState([]);
    const [loading, setLoading] = useState(true);
    const [backendStatus, setBackendStatus] = useState('checking');
    const [usingMockData, setUsingMockData] = useState(false);
    const navigate = useNavigate();
    const { user } = useAuth();

    useEffect(() => {
        loadMachineryData();
    }, []);

    const loadMachineryData = async () => {
        try {
            setLoading(true);
            console.log('Loading machinery data from backend...');
            
            // Check backend status
            const health = await BookingService.healthCheck();
            setBackendStatus(health.available ? 'connected' : 'disconnected');
            
            // Try to load machinery data from backend
            const data = await BookingService.getAllMachinery();
            console.log('Loaded machinery data from backend:', data);
            
            if (data && Array.isArray(data) && data.length > 0) {
                setMachinery(data);
                setUsingMockData(false);
            } else {
                console.log('No data received from backend, using mock data');
                const mockData = getMockMachinery();
                setMachinery(mockData);
                setUsingMockData(true);
            }
        } catch (error) {
            console.error('Error loading machinery from backend:', error);
            setBackendStatus('disconnected');
            // Use mock data as fallback
            console.log('Using mock data as fallback');
            const mockData = getMockMachinery();
            setMachinery(mockData);
            setUsingMockData(true);
        } finally {
            setLoading(false);
        }
    };

    const handleBookNow = (machineryId) => {
        console.log('Book Now clicked for machinery ID:', machineryId);
        
        if (!user) {
            alert('Please login to book machinery');
            navigate('/login');
            return;
        }
        
        if (usingMockData) {
            alert('This is demo data. In a real application, you would be redirected to booking page.');
            return;
        }
        
        navigate(`/machinery/book/${machineryId}`);
    };

    const handleImageError = (e, item) => {
        console.log('Image failed to load for:', item.name);
        
        // Create a simple colored div as fallback instead of external URL
        const parent = e.target.parentElement;
        const fallbackDiv = document.createElement('div');
        fallbackDiv.className = 'image-fallback';
        fallbackDiv.style.backgroundColor = '#4caf50';
        fallbackDiv.style.width = '100%';
        fallbackDiv.style.height = '100%';
        fallbackDiv.style.display = 'flex';
        fallbackDiv.style.alignItems = 'center';
        fallbackDiv.style.justifyContent = 'center';
        fallbackDiv.style.color = 'white';
        fallbackDiv.style.fontWeight = 'bold';
        fallbackDiv.style.fontSize = '16px';
        fallbackDiv.style.textAlign = 'center';
        fallbackDiv.style.padding = '10px';
        fallbackDiv.textContent = item.name;
        
        parent.replaceChild(fallbackDiv, e.target);
    };

    const getColorFromName = (name) => {
        return '#4caf50';
    };

    const handleRetry = () => {
        loadMachineryData();
    };

    const getAvailableQuantity = (item) => {
        if (item.availableQuantity !== undefined) {
            return item.availableQuantity;
        }
        return item.available ? 1 : 0;
    };

    const getPrice = (item) => {
        return item.pricePerDay || item.dailyRate || 0;
    };

    const isAvailable = (item) => {
        const quantity = getAvailableQuantity(item);
        return quantity > 0 && item.available !== false;
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading">
                    <div className="spinner"></div>
                    <p>Loading machinery data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="machinery-list-page">
            <div className="page-header">
                <h1>Available Machinery</h1>
                <p>Book agricultural machinery for your farming needs</p>
                
                <div className={`backend-status ${backendStatus}`}>
                    {backendStatus === 'connected' && !usingMockData ? (
                        <span>✅ Backend Connected - Using Real Data</span>
                    ) : usingMockData ? (
                        <span>🔄 Using Demo Data - Backend Not Available</span>
                    ) : (
                        <span>⚠️ Backend Connection Failed</span>
                    )}
                </div>
            </div>

            {machinery.length > 0 ? (
                <>
                    <div className="machinery-stats">
                        <div className="stat-card">
                            <span className="stat-number">{machinery.length}</span>
                            <span className="stat-label">Total Machines</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-number">
                                {machinery.filter(item => isAvailable(item)).length}
                            </span>
                            <span className="stat-label">Available Now</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-number">
                                ${Math.min(...machinery.map(item => getPrice(item)).filter(price => price > 0))}
                            </span>
                            <span className="stat-label">Starting From</span>
                        </div>
                    </div>

                    <div className="machinery-grid">
                        {machinery.map(item => {
                            const availableQuantity = getAvailableQuantity(item);
                            const price = getPrice(item);
                            const itemAvailable = isAvailable(item);
                            
                            return (
                                <div key={item.id} className="machinery-card">
                                    <div className="image-container">
                                        <img 
                                            src={item.imageUrl} 
                                            alt={item.name}
                                            className="machinery-image"
                                            onError={(e) => handleImageError(e, item)}
                                        />
                                        {!itemAvailable && (
                                            <div className="out-of-stock-badge">Out of Stock</div>
                                        )}
                                        {itemAvailable && availableQuantity < 3 && (
                                            <div className="low-stock-badge">Low Stock</div>
                                        )}
                                    </div>
                                    
                                    <div className="machinery-info">
                                        <h3>{item.name}</h3>
                                        <p className="description">{item.description}</p>
                                        
                                        <div className="machinery-details">
                                            <div className="detail-item">
                                                <span className="label">Price:</span>
                                                <span className="value price">${price}/day</span>
                                            </div>
                                            {item.location && (
                                                <div className="detail-item">
                                                    <span className="label">Location:</span>
                                                    <span className="value">{item.location}</span>
                                                </div>
                                            )}
                                        </div>

                                        <button 
                                            onClick={() => handleBookNow(item.id)}
                                            className={`book-now-btn ${!itemAvailable ? 'disabled' : ''}`}
                                            disabled={!itemAvailable}
                                        >
                                            {!itemAvailable ? 'Out of Stock' : 
                                             usingMockData ? 'Try Booking (Demo)' : 'Book Now'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </>
            ) : (
                <div className="empty-container">
                    <div className="empty-message">
                        <h3>No Machinery Available</h3>
                        <p>We couldn't find any machinery to display.</p>
                        <button onClick={handleRetry} className="retry-btn">
                            Try Again
                        </button>
                    </div>
                </div>
            )}

            <div className="page-footer">
                <p>Need help? Contact our support team for assistance with machinery booking.</p>
                {usingMockData && (
                    <div className="demo-notice">
                        <strong>Demo Mode:</strong> You are viewing sample data. 
                        {backendStatus === 'disconnected' ? 
                            ' The backend server is not available.' : 
                            ' Backend is running but no data was returned.'}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MachineryList;