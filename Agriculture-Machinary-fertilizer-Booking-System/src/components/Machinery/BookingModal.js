import React, { useState } from 'react';
import { machineryAPI } from '../../services/api';
import { useAuth } from '../context/AuthContext';
//import './BookingModal.css';

const BookingModal = ({ machinery, onClose, onSuccess }) => {
  const [startTime, setStartTime] = useState('');
  const [duration, setDuration] = useState(4);
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { user } = useAuth();

  // Calculate default start time (tomorrow 8 AM)
  const getDefaultStartTime = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(8, 0, 0, 0);
    return tomorrow.toISOString().slice(0, 16);
  };

  React.useEffect(() => {
    setStartTime(getDefaultStartTime());
  }, []);

  const calculateTotalCost = () => {
    if (duration >= 8) {
      // Use daily rate for 8+ hours
      return machinery.dailyRate;
    } else {
      // Use hourly rate
      return machinery.hourlyRate * duration;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const bookingData = {
        user: { id: user.id },
        machinery: { id: machinery.id },
        startTime: startTime,
        duration: duration,
        specialRequirements: specialRequirements,
        totalCost: calculateTotalCost()
      };

      await machineryAPI.createBooking(bookingData);
      onSuccess();
    } catch (error) {
      setError(error.response?.data || 'Booking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalCost = calculateTotalCost();

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Book {machinery.name}</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="machine-info">
          <p><strong>Category:</strong> {machinery.category}</p>
          <p><strong>Rate:</strong> ${machinery.hourlyRate}/hour or ${machinery.dailyRate}/day</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Start Date & Time:</label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              required
              min={new Date().toISOString().slice(0, 16)}
            />
          </div>
          
          <div className="form-group">
            <label>Duration (hours):</label>
            <select
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value))}
              required
            >
              <option value={2}>2 hours</option>
              <option value={4}>4 hours</option>
              <option value={6}>6 hours</option>
              <option value={8}>Full day (8+ hours)</option>
            </select>
            <small>8+ hours charged at daily rate</small>
          </div>
          
          <div className="form-group">
            <label>Special Requirements:</label>
            <textarea
              value={specialRequirements}
              onChange={(e) => setSpecialRequirements(e.target.value)}
              rows="3"
              placeholder="Any special instructions or requirements..."
            />
          </div>

          <div className="cost-summary">
            <h3>Cost Summary</h3>
            <div className="cost-details">
              <div className="cost-item">
                <span>Duration:</span>
                <span>{duration} hours</span>
              </div>
              <div className="cost-item">
                <span>Rate:</span>
                <span>${duration >= 8 ? machinery.dailyRate : machinery.hourlyRate}/hour</span>
              </div>
              <div className="cost-total">
                <span>Total Cost:</span>
                <span>${totalCost}</span>
              </div>
            </div>
          </div>
          
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Booking...' : `Confirm Booking - $${totalCost}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;