import React, { useState } from 'react';
import { fertilizerAPI } from '../../services/api';
import { useAuth } from '../context/AuthContext';


const FertilizerModal = ({ fertilizer, onClose, onSuccess }) => {
  const [quantity, setQuantity] = useState(1);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { user } = useAuth();

  React.useEffect(() => {
    if (user?.address) {
      setDeliveryAddress(user.address);
    }
  }, [user]);

  const calculateTotalPrice = () => {
    return fertilizer.pricePerKg * quantity;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (quantity > fertilizer.stockQuantity) {
      setError(`Only ${fertilizer.stockQuantity} kg available in stock`);
      setLoading(false);
      return;
    }

    try {
      const orderData = {
        user: { id: user.id },
        fertilizer: { id: fertilizer.id },
        quantity: quantity,
        deliveryAddress: deliveryAddress,
        totalPrice: calculateTotalPrice()
      };

      await fertilizerAPI.createOrder(orderData);
      onSuccess();
    } catch (error) {
      setError(error.response?.data || 'Order failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const totalPrice = calculateTotalPrice();

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>Order {fertilizer.name}</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="fertilizer-info">
          <p><strong>Type:</strong> {fertilizer.type}</p>
          <p><strong>Composition:</strong> {fertilizer.composition}</p>
          <p><strong>Available Stock:</strong> {fertilizer.stockQuantity} kg</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Quantity (kg):</label>
            <input
              type="number"
              min="1"
              max={fertilizer.stockQuantity}
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              required
            />
            <small>Maximum: {fertilizer.stockQuantity} kg</small>
          </div>
          
          <div className="form-group">
            <label>Delivery Address:</label>
            <textarea
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              rows="3"
              required
              placeholder="Enter complete delivery address..."
            />
          </div>

          <div className="price-summary">
            <h3>Order Summary</h3>
            <div className="price-details">
              <div className="price-item">
                <span>Price per kg:</span>
                <span>${fertilizer.pricePerKg}</span>
              </div>
              <div className="price-item">
                <span>Quantity:</span>
                <span>{quantity} kg</span>
              </div>
              <div className="price-total">
                <span>Total Price:</span>
                <span>${totalPrice}</span>
              </div>
            </div>
          </div>
          
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary">
              {loading ? 'Placing Order...' : `Place Order - $${totalPrice}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FertilizerModal;