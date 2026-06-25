import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import BookingService from '../../services/MachineryService';
import './MachineryBooking.css';

const MachineryBooking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    
    const [machinery, setMachinery] = useState(null);
    const [bookingData, setBookingData] = useState({
        startDate: '',
        endDate: '',
        quantity: 1
    });
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [isAvailable, setIsAvailable] = useState(true);

    useEffect(() => {
        fetchMachineryDetails();
    }, [id]);

    // Helper function to generate consistent colors from machinery names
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

    const fetchMachineryDetails = async () => {
        try {
            setFetchLoading(true);
            const machineryData = await BookingService.getMachineryById(id);
            setMachinery(machineryData);
        } catch (error) {
            console.error('Error fetching machinery details:', error);
            setMessage('❌ Error loading machinery details. Please try again.');
        } finally {
            setFetchLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setBookingData(prev => ({
            ...prev,
            [name]: name === 'quantity' ? parseInt(value) : value
        }));
    };

    const handleBookNow = async (e) => {
        e.preventDefault();
        
        if (!user) {
            setMessage('❌ Please login to book machinery');
            setTimeout(() => navigate('/login'), 1500);
            return;
        }

        // Validation
        if (!bookingData.startDate || !bookingData.endDate) {
            setMessage('❌ Please select start and end dates');
            return;
        }

        const startDate = new Date(bookingData.startDate);
        const endDate = new Date(bookingData.endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (startDate < today) {
            setMessage('❌ Start date cannot be in the past');
            return;
        }

        if (startDate >= endDate) {
            setMessage('❌ End date must be after start date');
            return;
        }

        if (bookingData.quantity < 1 || bookingData.quantity > (machinery?.availableQuantity || 1)) {
            setMessage(`❌ Quantity must be between 1 and ${machinery?.availableQuantity}`);
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const bookingRequest = {
                userId: 1, // Use actual user ID 1 from your database
                machineryId: parseInt(id),
                startDate: bookingData.startDate,
                endDate: bookingData.endDate,
                quantity: bookingData.quantity,
                status: 'CONFIRMED'
            };

            console.log('Sending booking request:', bookingRequest);

            const result = await BookingService.bookMachinery(bookingRequest);
            
            if (result.success) {
                setMessage('✅ Machinery booked successfully! Redirecting...');
                setTimeout(() => {
                    navigate('/dashboard');
                }, 2000);
            } else {
                setMessage(`❌ ${result.message || 'Booking failed'}`);
            }
        } catch (error) {
            console.error('Booking error:', error);
            setMessage(`❌ ${error.message || 'Booking failed. Please try again.'}`);
        } finally {
            setLoading(false);
        }
    };

    const calculateTotalDays = () => {
        if (bookingData.startDate && bookingData.endDate) {
            const start = new Date(bookingData.startDate);
            const end = new Date(bookingData.endDate);
            const diffTime = Math.abs(end - start);
            return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        }
        return 0;
    };

    const calculateTotalAmount = () => {
        if (!machinery) return 0;
        const days = calculateTotalDays();
        return days * machinery.pricePerDay * bookingData.quantity;
    };

    if (fetchLoading) {
        return (
            <div className="loading-container">
                <div className="loading">Loading machinery details...</div>
            </div>
        );
    }

    if (!machinery) {
        return (
            <div className="error-container">
                <div className="error-message">
                    ❌ Machinery not found. 
                    <button onClick={() => navigate('/machinery')} className="back-btn">
                        Back to Machinery List
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="machinery-booking-page">
            <div className="booking-container">
                <button onClick={() => navigate('/machinery')} className="back-button">
                    ← Back to Machinery
                </button>
                
                <h1>Book {machinery.name}</h1>
                
                <div className="machinery-details">
                    {/* Replaced image with colored name display */}
                    <div 
                        className="machinery-image-fallback"
                        style={{
                            backgroundColor: getColorFromName(machinery.name),
                        }}
                    >
                        {machinery.name}
                    </div>
                    <div className="details">
                        <p><strong>Description:</strong> {machinery.description}</p>
                        <p><strong>Price per day:</strong> ${machinery.pricePerDay}</p>
                        <p><strong>Available Quantity:</strong> {machinery.availableQuantity}</p>
                        <p><strong>Category:</strong> {machinery.category || 'Agricultural'}</p>
                    </div>
                </div>

                <form onSubmit={handleBookNow} className="booking-form">
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="startDate">Start Date:</label>
                            <input
                                type="date"
                                id="startDate"
                                name="startDate"
                                value={bookingData.startDate}
                                onChange={handleInputChange}
                                min={new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="endDate">End Date:</label>
                            <input
                                type="date"
                                id="endDate"
                                name="endDate"
                                value={bookingData.endDate}
                                onChange={handleInputChange}
                                min={bookingData.startDate || new Date().toISOString().split('T')[0]}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="quantity">Quantity:</label>
                        <input
                            type="number"
                            id="quantity"
                            name="quantity"
                            value={bookingData.quantity}
                            onChange={handleInputChange}
                            min="1"
                            max={machinery.availableQuantity}
                            required
                        />
                        <small>Maximum: {machinery.availableQuantity} available</small>
                    </div>

                    {bookingData.startDate && bookingData.endDate && (
                        <div className="booking-summary">
                            <h3>Booking Summary</h3>
                            <div className="summary-details">
                                <p><strong>Total Days:</strong> {calculateTotalDays()}</p>
                                <p><strong>Daily Rate:</strong> ${machinery.pricePerDay}</p>
                                <p><strong>Quantity:</strong> {bookingData.quantity}</p>
                                <p className="total-amount">
                                    <strong>Total Amount:</strong> ${calculateTotalAmount().toFixed(2)}
                                </p>
                            </div>
                        </div>
                    )}

                    {message && (
                        <div className={`message ${message.includes('✅') ? 'success' : 'error'}`}>
                            {message}
                        </div>
                    )}

                    <div className="form-actions">
                        <button 
                            type="button" 
                            onClick={() => navigate('/machinery')}
                            className="btn-secondary"
                            disabled={loading}
                        >
                            Cancel
                        </button>
                        <button 
                            type="submit" 
                            disabled={loading || !bookingData.startDate || !bookingData.endDate}
                            className="btn-primary"
                        >
                            {loading ? (
                                <>
                                    <span className="spinner"></span>
                                    Booking...
                                </>
                            ) : (
                                'Confirm Booking'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default MachineryBooking;