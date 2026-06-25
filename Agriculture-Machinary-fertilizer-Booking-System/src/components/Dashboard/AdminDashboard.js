import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext'; // Fixed import path
import AdminService from '../../services/AdminService';
import './AdminDashboard.css';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [stats, setStats] = useState({});
    const [bookings, setBookings] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { admin, logout } = useAdminAuth();
    const navigate = useNavigate();

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            const [statsData, bookingsData, usersData] = await Promise.all([
                AdminService.getDashboardStats(),
                AdminService.getAllBookings(),
                AdminService.getAllUsers()
            ]);
            setStats(statsData);
            setBookings(bookingsData);
            setUsers(usersData);
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            alert('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const handleStatusUpdate = async (bookingId, newStatus) => {
        try {
            await AdminService.updateBookingStatus(bookingId, newStatus);
            // Refresh bookings data
            const updatedBookings = await AdminService.getAllBookings();
            setBookings(updatedBookings);
            alert('Booking status updated successfully');
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to update booking status');
        }
    };

    const handleDeleteUser = async (userId) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await AdminService.deleteUser(userId);
                // Refresh users data
                const updatedUsers = await AdminService.getAllUsers();
                setUsers(updatedUsers);
                alert('User deleted successfully');
            } catch (error) {
                console.error('Error deleting user:', error);
                alert('Failed to delete user');
            }
        }
    };

    if (loading) {
        return (
            <div className="admin-loading">
                <div className="spinner"></div>
                <p>Loading Admin Dashboard...</p>
            </div>
        );
    }

    return (
        <div className="admin-dashboard">
            {/* Header */}
            <header className="admin-header">
                <div className="admin-header-content">
                    <h1>Admin Dashboard</h1>
                    <div className="admin-actions">
                        <span>Welcome, {admin?.name}</span>
                        <button onClick={handleLogout} className="logout-btn">
                            Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* Navigation */}
            <nav className="admin-nav">
                <button 
                    className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
                    onClick={() => setActiveTab('dashboard')}
                >
                    Dashboard
                </button>
                <button 
                    className={`nav-btn ${activeTab === 'bookings' ? 'active' : ''}`}
                    onClick={() => setActiveTab('bookings')}
                >
                    Bookings
                </button>
                <button 
                    className={`nav-btn ${activeTab === 'users' ? 'active' : ''}`}
                    onClick={() => setActiveTab('users')}
                >
                    Users
                </button>
            </nav>

            {/* Main Content */}
            <main className="admin-main">
                {activeTab === 'dashboard' && (
                    <div className="dashboard-tab">
                        <h2>Overview</h2>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <h3>Total Users</h3>
                                <div className="stat-number">{stats.totalUsers || 0}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Total Bookings</h3>
                                <div className="stat-number">{stats.totalBookings || 0}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Active Bookings</h3>
                                <div className="stat-number">{stats.activeBookings || 0}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Total Revenue</h3>
                                <div className="stat-number">${stats.totalRevenue || 0}</div>
                            </div>
                            <div className="stat-card">
                                <h3>Pending Bookings</h3>
                                <div className="stat-number">{stats.pendingBookings || 0}</div>
                            </div>
                        </div>

                        <div className="recent-activity">
                            <h3>Recent Bookings</h3>
                            <div className="activity-list">
                                {bookings.slice(0, 5).map(booking => (
                                    <div key={booking.id} className="activity-item">
                                        <div className="activity-info">
                                            <strong>{booking.user?.name}</strong> booked <strong>{booking.machinery?.name}</strong>
                                        </div>
                                        <div className="activity-date">
                                            {new Date(booking.bookingDate).toLocaleDateString()}
                                        </div>
                                        <span className={`status-badge ${booking.status}`}>
                                            {booking.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'bookings' && (
                    <div className="bookings-tab">
                        <h2>All Bookings</h2>
                        <div className="bookings-table-container">
                            <table className="bookings-table">
                                <thead>
                                    <tr>
                                        <th>Booking ID</th>
                                        <th>User</th>
                                        <th>Machinery</th>
                                        <th>Dates</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bookings.map(booking => (
                                        <tr key={booking.id}>
                                            <td>#{booking.id}</td>
                                            <td>
                                                <div>
                                                    <strong>{booking.user?.name}</strong>
                                                    <br />
                                                    <small>{booking.user?.email}</small>
                                                </div>
                                            </td>
                                            <td>{booking.machinery?.name}</td>
                                            <td>
                                                {new Date(booking.startDate).toLocaleDateString()} - {' '}
                                                {new Date(booking.endDate).toLocaleDateString()}
                                                <br />
                                                <small>{booking.totalDays} days</small>
                                            </td>
                                            <td>${booking.totalAmount}</td>
                                            <td>
                                                <span className={`status-badge ${booking.status}`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td>
                                                <select 
                                                    value={booking.status}
                                                    onChange={(e) => handleStatusUpdate(booking.id, e.target.value)}
                                                    className="status-select"
                                                >
                                                    <option value="PENDING">Pending</option>
                                                    <option value="CONFIRMED">Confirmed</option>
                                                    <option value="COMPLETED">Completed</option>
                                                    <option value="CANCELLED">Cancelled</option>
                                                </select>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="users-tab">
                        <h2>Registered Users</h2>
                        <div className="users-table-container">
                            <table className="users-table">
                                <thead>
                                    <tr>
                                        <th>User ID</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Role</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {users.map(user => (
                                        <tr key={user.id}>
                                            <td>#{user.id}</td>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>{user.phone || 'N/A'}</td>
                                            <td>
                                                <span className={`role-badge ${user.role}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                            <td>
                                                {user.role !== 'ADMIN' && (
                                                    <button 
                                                        onClick={() => handleDeleteUser(user.id)}
                                                        className="delete-btn"
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;