import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import './MyBookings.css';

const MyBookings = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(Date.now());
  const [cancellingId, setCancellingId] = useState(null);

  // Fetch bookings data
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        setLoading(true);
        console.log('Fetching bookings for user:', user?.id);

        if (!user?.id) {
          setError('User not found');
          return;
        }

        const response = await fetch(`http://localhost:8080/api/bookings/user/${user.id}`);
        console.log('Bookings response status:', response.status);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch bookings: ${response.status}`);
        }
        
        const result = await response.json();
        console.log('Full API response:', result);

        // Handle the correct response format
        let bookingsData = [];
        if (result.success && Array.isArray(result.bookings)) {
          bookingsData = result.bookings;
        } else if (Array.isArray(result)) {
          // If response is directly an array (fallback)
          bookingsData = result;
        } else {
          console.warn('Unexpected response format:', result);
          bookingsData = [];
        }

        console.log('Processed bookings data:', bookingsData);

        // Sort bookings by date (newest first)
        const sortedBookings = bookingsData.sort((a, b) => {
          const dateA = new Date(a.bookingDate || a.orderDate || a.startTime || 0);
          const dateB = new Date(b.bookingDate || b.orderDate || b.startTime || 0);
          return dateB - dateA;
        });

        setBookings(sortedBookings);
        setError(null);

      } catch (err) {
        console.error('Error fetching bookings:', err);
        setError(`Failed to load bookings: ${err.message}`);
        
        // FALLBACK: Use demo data if backend fails
        setBookings(getDemoBookings());
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [user?.id, lastUpdate]);

  // Demo data for fallback
  const getDemoBookings = () => {
    return [
      {
        id: 1,
        type: 'machinery',
        name: 'John Deere Tractor',
        bookingDate: new Date().toISOString(),
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'CONFIRMED',
        totalCost: 450.00,
        icon: '🚜',
        demo: true
      },
      {
        id: 2,
        type: 'fertilizer',
        name: 'NPK 20-20-20',
        orderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'DELIVERED',
        totalPrice: 135.00,
        quantity: 3,
        icon: '🧪',
        demo: true
      }
    ];
  };

  // Cancel booking function
  const cancelBooking = async (bookingId, bookingType = 'machinery') => {
    try {
      setCancellingId(bookingId);
      console.log('Cancelling booking:', bookingId, 'type:', bookingType);

      const endpoint = bookingType === 'machinery' 
        ? `http://localhost:8080/api/bookings/cancel/machinery/${bookingId}`
        : `http://localhost:8080/api/bookings/cancel/fertilizer/${bookingId}`;

      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to cancel booking: ${response.status}`);
      }

      const result = await response.json();
      console.log('Cancel booking result:', result);

      if (result.success) {
        // Update local state to reflect cancellation
        setBookings(prevBookings => 
          prevBookings.map(booking => 
            booking.id === bookingId 
              ? { ...booking, status: 'CANCELLED' }
              : booking
          )
        );
        alert('Booking cancelled successfully!');
      } else {
        throw new Error(result.message || 'Failed to cancel booking');
      }

    } catch (err) {
      console.error('Error cancelling booking:', err);
      
      // If it's a demo booking, just update locally
      const booking = bookings.find(b => b.id === bookingId);
      if (booking && booking.demo) {
        setBookings(prevBookings => 
          prevBookings.map(b => 
            b.id === bookingId ? { ...b, status: 'CANCELLED' } : b
          )
        );
        alert('Demo booking cancelled!');
      } else {
        alert(`Failed to cancel booking: ${err.message}`);
      }
    } finally {
      setCancellingId(null);
    }
  };

  // Refresh function
  const refreshBookings = () => {
    console.log('Refreshing bookings...');
    setLastUpdate(Date.now());
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { 
        year: 'numeric',
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  // Format date range for machinery
  const formatDateRange = (startString, endString) => {
    if (!startString || !endString) return 'Dates not set';
    
    try {
      const start = new Date(startString);
      const end = new Date(endString);
      
      const startFormatted = start.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      });
      
      const endFormatted = end.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
      });
      
      return `${startFormatted} - ${endFormatted}`;
    } catch (error) {
      return 'Invalid dates';
    }
  };

  // Calculate duration in days
  const calculateDuration = (startString, endString) => {
    if (!startString || !endString) return 0;
    
    try {
      const start = new Date(startString);
      const end = new Date(endString);
      const diffTime = Math.abs(end - start);
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    } catch (error) {
      return 0;
    }
  };

  // Get status badge class
  const getStatusClass = (status) => {
    if (!status) return 'status-pending';
    
    const statusUpper = status.toUpperCase();
    switch (statusUpper) {
      case 'CONFIRMED':
      case 'ACTIVE':
        return 'status-confirmed';
      case 'PENDING':
        return 'status-pending';
      case 'COMPLETED':
      case 'DELIVERED':
        return 'status-completed';
      case 'CANCELLED':
        return 'status-cancelled';
      default:
        return 'status-pending';
    }
  };

  // Check if booking can be cancelled
  const canCancelBooking = (booking) => {
    if (booking.demo) return true; // Demo bookings can be cancelled
    
    const status = booking.status?.toUpperCase();
    return status === 'PENDING' || status === 'CONFIRMED';
  };

  // Filter bookings by status
  const activeBookings = bookings.filter(booking => {
    const status = booking.status?.toUpperCase();
    return !['COMPLETED', 'DELIVERED', 'CANCELLED'].includes(status);
  });

  const completedBookings = bookings.filter(booking => {
    const status = booking.status?.toUpperCase();
    return status === 'COMPLETED' || status === 'DELIVERED';
  });

  const cancelledBookings = bookings.filter(booking => {
    const status = booking.status?.toUpperCase();
    return status === 'CANCELLED';
  });

  if (loading) {
    return (
      <div className="my-bookings-page">
        <div className="container">
          <div className="loading-spinner">Loading your bookings...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-bookings-page">
      {/* Header - Simplified without recent bookings */}
      <div className="bookings-header">
        <div className="container">
          <div className="header-content">
            <div className="header-text">
              <h1>My Bookings</h1>
              <p>Manage and track your machinery and fertilizer orders</p>
              {bookings.some(b => b.demo) && (
                <div className="demo-notice">
                  ⚠️ Using demo data - Backend connection issue
                </div>
              )}
            </div>
            <div className="header-actions">
              <button onClick={refreshBookings} className="refresh-btn">
                🔄 Refresh
              </button>
              <a href="/machinery" className="book-more-btn">
                Book More Machinery
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="container">
        {error && (
          <div className="error-message">
            {error}
            <button onClick={refreshBookings} className="retry-btn">
              Try Again
            </button>
          </div>
        )}

        {/* REMOVED: Statistics boxes section */}

        {/* Active Bookings Section */}
        <section className="bookings-section">
          <h2>Active Bookings ({activeBookings.length})</h2>
          {activeBookings.length > 0 ? (
            <div className="bookings-grid">
              {activeBookings.map(booking => (
                <BookingCard 
                  key={booking.id} 
                  booking={booking} 
                  formatDate={formatDate}
                  formatDateRange={formatDateRange}
                  calculateDuration={calculateDuration}
                  getStatusClass={getStatusClass}
                  onCancel={cancelBooking}
                  cancellingId={cancellingId}
                  canCancel={canCancelBooking(booking)}
                />
              ))}
            </div>
          ) : (
            <div className="no-bookings">
              <div className="no-bookings-icon">📋</div>
              <h3>No Active Bookings</h3>
              <p>You don't have any active bookings at the moment.</p>
              <div className="action-buttons">
                <a href="/machinery" className="cta-button">
                  Book Machinery
                </a>
                <a href="/fertilizers" className="cta-button secondary">
                  Order Fertilizers
                </a>
              </div>
            </div>
          )}
        </section>

        {/* Completed Bookings Section */}
        {completedBookings.length > 0 && (
          <section className="bookings-section">
            <h2>Completed Orders ({completedBookings.length})</h2>
            <div className="bookings-grid">
              {completedBookings.map(booking => (
                <BookingCard 
                  key={booking.id} 
                  booking={booking} 
                  formatDate={formatDate}
                  formatDateRange={formatDateRange}
                  calculateDuration={calculateDuration}
                  getStatusClass={getStatusClass}
                  onCancel={cancelBooking}
                  cancellingId={cancellingId}
                  canCancel={false}
                />
              ))}
            </div>
          </section>
        )}

        {/* Cancelled Bookings Section */}
        {cancelledBookings.length > 0 && (
          <section className="bookings-section">
            <h2>Cancelled Bookings ({cancelledBookings.length})</h2>
            <div className="bookings-grid">
              {cancelledBookings.map(booking => (
                <BookingCard 
                  key={booking.id} 
                  booking={booking} 
                  formatDate={formatDate}
                  formatDateRange={formatDateRange}
                  calculateDuration={calculateDuration}
                  getStatusClass={getStatusClass}
                  onCancel={cancelBooking}
                  cancellingId={cancellingId}
                  canCancel={false}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

// Booking Card Component
const BookingCard = ({ 
  booking, 
  formatDate, 
  formatDateRange, 
  calculateDuration, 
  getStatusClass, 
  onCancel, 
  cancellingId,
  canCancel 
}) => {
  const handleCancel = () => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      const bookingType = booking.type || 'machinery';
      onCancel(booking.id, bookingType);
    }
  };

  const isMachinery = booking.type === 'machinery' || booking.machinery;
  const isFertilizer = booking.type === 'fertilizer' || booking.fertilizer;

  return (
    <div className="booking-card">
      <div className="booking-header">
        <div className="booking-icon">
          {booking.icon || (isMachinery ? '🚜' : isFertilizer ? '🧪' : '📦')}
        </div>
        <div className="booking-title">
          <h3>{booking.name || 'Unknown Item'}</h3>
          <span className={`status-badge ${getStatusClass(booking.status)}`}>
            {booking.status || 'PENDING'}
          </span>
        </div>
      </div>
      
      <div className="booking-details">
        <div className="detail-item">
          <span className="label">Order ID:</span>
          <span className="value">#{booking.id}</span>
        </div>
        
        <div className="detail-item">
          <span className="label">Order Date:</span>
          <span className="value">{formatDate(booking.bookingDate || booking.orderDate)}</span>
        </div>
        
        {isMachinery && booking.startTime && booking.endTime && (
          <>
            <div className="detail-item">
              <span className="label">Rental Period:</span>
              <span className="value">{formatDateRange(booking.startTime, booking.endTime)}</span>
            </div>
            <div className="detail-item">
              <span className="label">Duration:</span>
              <span className="value">{calculateDuration(booking.startTime, booking.endTime)} days</span>
            </div>
          </>
        )}
        
        {isFertilizer && booking.quantity && (
          <div className="detail-item">
            <span className="label">Quantity:</span>
            <span className="value">{booking.quantity} kg</span>
          </div>
        )}
        
        <div className="detail-item">
          <span className="label">Total Amount:</span>
          <span className="value price">
            ${(booking.totalCost || booking.totalPrice || 0).toFixed(2)}
          </span>
        </div>

        {booking.demo && (
          <div className="detail-item">
            <span className="label demo-label">Note:</span>
            <span className="value demo-value">Demo Data</span>
          </div>
        )}
      </div>

      <div className="booking-actions">
        <button className="btn-outline">View Details</button>
        {canCancel && (
          <button 
            className="btn-danger"
            onClick={handleCancel}
            disabled={cancellingId === booking.id}
          >
            {cancellingId === booking.id ? 'Cancelling...' : 'Cancel Booking'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MyBookings;