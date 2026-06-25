import React from 'react';
import { useAuth } from '../../context/AuthContext';
import './HomePage.css';

const HomePage = () => {
  const { user } = useAuth();

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <h1>AgriSmart</h1>
          <h2>Welcome to Modern Farming Management</h2>
          <p>Your complete solution for booking machinery, ordering fertilizers, and soil testing - all in one platform.</p>
          <div className="hero-buttons">
            {!user ? (
              <>
                <a href="/login" className="btn btn-primary">Get Started</a>
                <a href="/register" className="btn btn-secondary">Create Account</a>
              </>
            ) : (
              <a href="/dashboard" className="btn btn-primary">Go to Dashboard</a>
            )}
          </div>
        </div>
        <div className="hero-image">
          <div className="placeholder-image">🌾</div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2>Our Services</h2>
          <div className="features-grid">
            
            <div className="feature-card">
              <div className="feature-icon">🚜</div>
              <h3>Machinery Booking</h3>
              <p>Book farming equipment on hourly or daily basis. Track availability and manage your bookings efficiently.</p>
              <a href="/machinery" className="feature-link">Explore Machinery →</a>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🌱</div>
              <h3>Fertilizer Orders</h3>
              <p>Order organic and chemical fertilizers. Get recommendations based on your soil test results.</p>
              <a href="/fertilizers" className="feature-link">Order Fertilizers →</a>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🧪</div>
              <h3>Soil Testing</h3>
              <p>Get comprehensive soil analysis with personalized recommendations for optimal crop growth.</p>
              <a href="/soil-test" className="feature-link">Test Your Soil →</a>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Smart Dashboard</h3>
              <p>Monitor all your farming activities, track orders, and get insights for better decision making.</p>
              <a href="/dashboard" className="feature-link">View Dashboard →</a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section">
        <div className="container">
          <div className="stats-grid">
            <div className="stat-item">
              <h3>500+</h3>
              <p>Happy Farmers</p>
            </div>
            <div className="stat-item">
              <h3>50+</h3>
              <p>Machinery Types</p>
            </div>
            <div className="stat-item">
              <h3>1000+</h3>
              <p>Successful Bookings</p>
            </div>
            <div className="stat-item">
              <h3>95%</h3>
              <p>Satisfaction Rate</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;