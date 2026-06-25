import api from './api';

const AdminService = {
    // Admin Authentication
    async login(credentials) {
        try {
            const response = await api.post('/auth/admin/login', credentials);
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Login failed' };
        }
    },

    // Get all bookings
    async getAllBookings() {
        try {
            const response = await api.get('/admin/bookings');
            return response.data;
        } catch (error) {
            console.error('Error fetching bookings:', error);
            throw error;
        }
    },

    // Get all users
    async getAllUsers() {
        try {
            const response = await api.get('/admin/users');
            return response.data;
        } catch (error) {
            console.error('Error fetching users:', error);
            throw error;
        }
    },

    // Update booking status
    async updateBookingStatus(bookingId, status) {
        try {
            const response = await api.put(`/admin/bookings/${bookingId}/status`, { status });
            return response.data;
        } catch (error) {
            console.error('Error updating booking status:', error);
            throw error;
        }
    },

    // Get dashboard statistics
    async getDashboardStats() {
        try {
            const response = await api.get('/admin/dashboard/stats');
            return response.data;
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            throw error;
        }
    },

    // Delete user
    async deleteUser(userId) {
        try {
            await api.delete(`/admin/users/${userId}`);
        } catch (error) {
            console.error('Error deleting user:', error);
            throw error;
        }
    },

    // Verify admin token
    async verifyToken(token) {
        try {
            const response = await api.post('/auth/verify', { token });
            return response.data;
        } catch (error) {
            throw error.response?.data || { message: 'Token verification failed' };
        }
    }
};

export default AdminService;