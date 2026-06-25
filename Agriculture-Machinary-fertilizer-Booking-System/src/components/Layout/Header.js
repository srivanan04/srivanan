import React from 'react';
import { useAuth } from '../../context/AuthContext';
// Remove this line: import './Header.css';

const Header = () => {
  const auth = useAuth();
  const { user, logout } = auth || {};

  const headerStyle = {
    backgroundColor: '#2c5f2d',
    color: 'white',
    padding: '1rem 2rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  };

  const navStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '1200px',
    margin: '0 auto'
  };

  const logoStyle = {
    fontSize: '1.5rem',
    fontWeight: 'bold',
    color: 'white',
    textDecoration: 'none'
  };

  const navLinksStyle = {
    display: 'flex',
    gap: '1.5rem',
    alignItems: 'center'
  };

  const linkStyle = {
    color: 'white',
    textDecoration: 'none',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    transition: 'background-color 0.3s'
  };

  return (
    <header style={headerStyle}>
      <nav style={navStyle}>
        <a href="/" style={logoStyle}>AgriSmart</a>
        <div style={navLinksStyle}>
          <a href="/" style={linkStyle}>Home</a>
          <a href="/machinery" style={linkStyle}>Machinery</a>
          <a href="/fertilizers" style={linkStyle}>Fertilizers</a>
          <a href="/soil-test" style={linkStyle}>Soil Test</a>
          {user ? (
            <>
              <span>Welcome, {user.name}</span>
              <a href="/dashboard" style={linkStyle}>Dashboard</a>
              <button onClick={logout} style={linkStyle}>Logout</button>
            </>
          ) : (
            <a href="/login" style={linkStyle}>Login</a>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;