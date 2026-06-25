import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import FertilizerService from '../../services/FertilizerService';
import './FertilizerList.css';

const FertilizerList = () => {
    const [fertilizers, setFertilizers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFertilizer, setSelectedFertilizer] = useState(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [orderData, setOrderData] = useState({ quantity: 1, deliveryAddress: '' });
    const [message, setMessage] = useState('');
    const { user } = useAuth();

    useEffect(() => {
        loadFertilizers();
    }, []);

    const loadFertilizers = async () => {
        try {
            setLoading(true);
            const data = await FertilizerService.getAllFertilizers();
            setFertilizers(data);
        } catch (error) {
            console.error('Error loading fertilizers:', error);
            setMessage('Error loading fertilizers');
        } finally {
            setLoading(false);
        }
    };

    // Helper function to generate consistent colors from fertilizer names
    const getColorFromName = (name) => {
        const colors = [
            '#4CAF50', // Green
            '#2196F3', // Blue
            '#FF9800', // Orange
            '#9C27B0', // Purple
            '#00BCD4', // Cyan
            '#8BC34A', // Light Green
            '#FF5722', // Deep Orange
            '#607D8B'  // Blue Grey
        ];
        
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        
        return colors[Math.abs(hash) % colors.length];
    };

    const handleImageError = (e, item) => {
        console.log('Image failed to load for:', item.name);
        
        // Create a simple colored div as fallback instead of external URL
        const parent = e.target.parentElement;
        const fallbackDiv = document.createElement('div');
        fallbackDiv.className = 'fertilizer-image-fallback';
        fallbackDiv.style.backgroundColor = getColorFromName(item.name);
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
        
        // Replace the broken image with our fallback div
        parent.replaceChild(fallbackDiv, e.target);
    };

    // Function to render image or fallback
    const renderImage = (item) => {
        // If no image URL or empty string, show fallback immediately
        if (!item.imageUrl) {
            return (
                <div 
                    className="fertilizer-image-fallback"
                    style={{
                        backgroundColor: getColorFromName(item.name),
                    }}
                >
                    {item.name}
                </div>
            );
        }

        // If there's an image URL, try to load it
        return (
            <img 
                src={item.imageUrl} 
                alt={item.name}
                className="fertilizer-image"
                onError={(e) => handleImageError(e, item)}
            />
        );
    };

    const handleOrderNow = (fertilizer) => {
        if (!user) {
            alert('Please login to order fertilizers');
            return;
        }
        setSelectedFertilizer(fertilizer);
        setOrderData({ quantity: 1, deliveryAddress: '' });
        setShowOrderModal(true);
        setMessage('');
    };

    const handleOrderSubmit = async (e) => {
        e.preventDefault();
        
        if (!orderData.quantity || orderData.quantity <= 0) {
            setMessage('Please enter a valid quantity');
            return;
        }

        if (!orderData.deliveryAddress.trim()) {
            setMessage('Please enter delivery address');
            return;
        }

        if (orderData.quantity > selectedFertilizer.stockQuantity) {
            setMessage(`Only ${selectedFertilizer.stockQuantity} kg available in stock`);
            return;
        }

        try {
            const bookingData = {
                userId: user.id || 1,
                fertilizerId: selectedFertilizer.id,
                quantity: orderData.quantity,
                deliveryAddress: orderData.deliveryAddress
            };

            const result = await FertilizerService.bookFertilizer(bookingData);
            
            if (result.success) {
                setMessage(`✅ ${result.message}`);
                setShowOrderModal(false);
                // Refresh fertilizers to update stock
                loadFertilizers();
            } else {
                setMessage(`❌ ${result.message}`);
            }
        } catch (error) {
            console.error('Order error:', error);
            setMessage(`❌ ${error.message}`);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setOrderData(prev => ({
            ...prev,
            [name]: name === 'quantity' ? parseInt(value) || 1 : value
        }));
    };

    const calculateTotal = () => {
        if (!selectedFertilizer) return 0;
        return (selectedFertilizer.pricePerKg * orderData.quantity).toFixed(2);
    };

    if (loading) {
        return <div className="loading">Loading fertilizers...</div>;
    }

    return (
        <div className="fertilizer-list-page">
            <div className="page-header">
                <h1>Available Fertilizers</h1>
                <p>Order high-quality fertilizers for your crops</p>
            </div>

            {message && (
                <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
                    {message}
                </div>
            )}

            <div className="fertilizer-grid">
                {fertilizers.map(fertilizer => (
                    <div key={fertilizer.id} className="fertilizer-card">
                        <div className="fertilizer-image-container">
                            {renderImage(fertilizer)}
                            <div className={`type-badge ${fertilizer.type.toLowerCase()}`}>
                                {fertilizer.type}
                            </div>
                            {fertilizer.stockQuantity === 0 && (
                                <div className="out-of-stock-badge">Out of Stock</div>
                            )}
                            {fertilizer.stockQuantity > 0 && fertilizer.stockQuantity < 50 && (
                                <div className="low-stock-badge">Low Stock</div>
                            )}
                        </div>
                        
                        <div className="fertilizer-info">
                            <h3>{fertilizer.name}</h3>
                            <p className="description">{fertilizer.description}</p>
                            
                            <div className="fertilizer-details">
                                <div className="detail-item">
                                    <span className="label">Composition:</span>
                                    <span className="value">{fertilizer.composition}</span>
                                </div>
                                <div className="detail-item">
                                    <span className="label">Stock:</span>
                                    <span className="value">{fertilizer.stockQuantity} kg</span>
                                </div>
                                <div className="detail-item">
                                    <span className="label">Price:</span>
                                    <span className="value price">${fertilizer.pricePerKg} /kg</span>
                                </div>
                            </div>

                            <button 
                                onClick={() => handleOrderNow(fertilizer)}
                                className="order-now-btn"
                                disabled={fertilizer.stockQuantity === 0}
                            >
                                {fertilizer.stockQuantity === 0 ? 'Out of Stock' : 'Order Now'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Order Modal */}
            {showOrderModal && selectedFertilizer && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h2>Order {selectedFertilizer.name}</h2>
                            <button 
                                className="close-btn"
                                onClick={() => setShowOrderModal(false)}
                            >
                                ×
                            </button>
                        </div>
                        
                        <form onSubmit={handleOrderSubmit} className="order-form">
                            <div className="form-group">
                                <label>Quantity (kg):</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={orderData.quantity}
                                    onChange={handleInputChange}
                                    min="1"
                                    max={selectedFertilizer.stockQuantity}
                                    required
                                />
                                <small>Max: {selectedFertilizer.stockQuantity} kg available</small>
                            </div>

                            <div className="form-group">
                                <label>Delivery Address:</label>
                                <textarea
                                    name="deliveryAddress"
                                    value={orderData.deliveryAddress}
                                    onChange={handleInputChange}
                                    placeholder="Enter your delivery address..."
                                    required
                                    rows="3"
                                />
                            </div>

                            <div className="order-summary">
                                <h4>Order Summary</h4>
                                <div className="summary-item">
                                    <span>Price per kg:</span>
                                    <span>${selectedFertilizer.pricePerKg}</span>
                                </div>
                                <div className="summary-item">
                                    <span>Quantity:</span>
                                    <span>{orderData.quantity} kg</span>
                                </div>
                                <div className="summary-item total">
                                    <span>Total Amount:</span>
                                    <span>${calculateTotal()}</span>
                                </div>
                            </div>

                            <div className="modal-actions">
                                <button 
                                    type="button" 
                                    className="btn-secondary"
                                    onClick={() => setShowOrderModal(false)}
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="btn-primary"
                                >
                                    Confirm Order
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FertilizerList;