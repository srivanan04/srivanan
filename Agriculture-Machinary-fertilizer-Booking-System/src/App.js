import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import './App.css';

// Import components
import Header from './components/Layout/Header';
import HomePage from './components/Home/HomePage';
import LoginPage from './components/Auth/LoginPage';
import RegisterPage from './components/Auth/RegisterPage';
import UserDashboard from './components/Dashboard/UserDashboard';
import MachineryList from './components/Machinery/MachineryList';
import FertilizerList from './components/Fertilizer/FertilizerList';
import SoilTestPage from './components/SoilTest/SoilTestPage';
import MachineryBooking from './components/Machinery/MachineryBooking';
import MyBookings from './components/MyBookings/MyBookings';

// Import admin components - Fixed import paths
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/Dashboard/AdminDashboard'; // Fixed: Now points to correct location

// Protected Route Components
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('authToken');
  return token ? children : <Navigate to="/login" />;
};

const ProtectedAdminRoute = ({ children }) => {
  const adminToken = localStorage.getItem('adminToken');
  const adminUser = localStorage.getItem('adminUser');
  
  // More robust check for admin authentication
  if (adminToken && adminUser) {
    try {
      const adminData = JSON.parse(adminUser);
      // Additional check for admin role if needed
      if (adminData.role === 'ADMIN' || adminData.role === 'SUPER_ADMIN') {
        return children;
      }
    } catch (error) {
      console.error('Error parsing admin data:', error);
    }
  }
  
  return <Navigate to="/admin/login" />;
};

function App() {
  return (
    <AuthProvider>
      <AdminAuthProvider>
        <Router future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true
        }}>
          <div className="App">
            <Header />
            <main className="main-content">
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* User Routes - Protected */}
                <Route path="/dashboard" element={
                  <ProtectedRoute>
                    <UserDashboard />
                  </ProtectedRoute>
                } />
                <Route path="/machinery" element={
                  <ProtectedRoute>
                    <MachineryList />
                  </ProtectedRoute>
                } />
                <Route path="/machinery/book/:id" element={
                  <ProtectedRoute>
                    <MachineryBooking />
                  </ProtectedRoute>
                } />
                <Route path="/fertilizers" element={
                  <ProtectedRoute>
                    <FertilizerList />
                  </ProtectedRoute>
                } />
                <Route path="/soil-test" element={
                  <ProtectedRoute>
                    <SoilTestPage />
                  </ProtectedRoute>
                } />
                <Route path="/my-bookings" element={
                  <ProtectedRoute>
                    <MyBookings />
                  </ProtectedRoute>
                } />
                
                {/* Admin Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={
                  <ProtectedAdminRoute>
                    <AdminDashboard />
                  </ProtectedAdminRoute>
                } />
                
                {/* Catch all route - redirect to home */}
                <Route path="*" element={<Navigate to="/" />} />
              </Routes>
            </main>
          </div>
        </Router>
      </AdminAuthProvider>
    </AuthProvider>
  );
}

export default App;