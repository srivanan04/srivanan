import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const BookingService = {
    bookMachinery: async (bookingData) => {
        try {
            console.log('Sending booking request to:', `${API_BASE_URL}/bookings/machinery`);
            const response = await axios.post(`${API_BASE_URL}/bookings/machinery`, bookingData, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 5000
            });
            console.log('Booking response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Booking service error:', error);
            
            if (error.response) {
                throw new Error(error.response.data.message || 'Booking failed');
            } else if (error.request) {
                throw new Error('No response from server. Please check if backend is running.');
            } else {
                throw new Error('Failed to make booking request');
            }
        }
    },

    getAllMachinery: async () => {
        try {
            console.log('Fetching machinery from backend...');
            const response = await axios.get(`${API_BASE_URL}/machinery`, { 
                timeout: 5000,
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });
            console.log('Backend response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching machinery from backend:', error);
            // Fallback to mock data with proper logos
            return getFallbackMachineryData();
        }
    },

    getMachineryById: async (machineryId) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/machinery/${machineryId}`, { 
                timeout: 3000 
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching machinery details:', error);
            // Fallback to mock data
            const fallbackData = getFallbackMachineryData();
            return fallbackData.find(m => m.id === parseInt(machineryId)) || fallbackData[0];
        }
    },

    healthCheck: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/machinery`, { timeout: 3000 });
            return { available: true, data: response.data };
        } catch (error) {
            return { available: false, error: error.message };
        }
    }
};

// Fallback data with proper logos
const getFallbackMachineryData = () => {
    return [
        {
            id: 1,
            name: "John Deere Tractor",
            description: "Powerful 75HP tractor suitable for various farming operations. Perfect for plowing, tilling, and hauling.",
            pricePerDay: 150.00,
            availableQuantity: 3,
            category: "Tractor",
           imageUrl: ""
        },
        {
            id: 2,
            name: "Combine Harvester",
            description: "Efficient harvesting machine for grains and cereals. High capacity with advanced grain handling.",
            pricePerDay: 300.00,
            availableQuantity: 1,
            category: "Harvester",
            imageUrl: ""
        },
        {
            id: 3,
            name: "Rotavator",
            description: "Soil preparation equipment for perfect tilling. Creates ideal seedbed for planting.",
            pricePerDay: 80.00,
            availableQuantity: 5,
            category: "Soil Preparation",
            imageUrl: ""
        },
        {
            id: 4,
            name: "Seed Drill",
            description: "Precision seeding machine for optimal crop spacing. Ensures uniform seed distribution.",
            pricePerDay: 120.00,
            availableQuantity: 2,
            category: "Seeding",
            imageUrl: ""
        },
        {
            id: 5,
            name: "Irrigation Pump",
            description: "High-capacity water pump for irrigation systems. Diesel powered with automatic pressure control.",
            pricePerDay: 50.00,
            availableQuantity: 8,
            category: "Irrigation",
            imageUrl: ""
        },
        {
            id: 6,
            name: "Crop Sprayer",
            description: "Advanced crop protection sprayer with wide coverage. GPS guided precision spraying.",
            pricePerDay: 70.00,
            availableQuantity: 4,
            category: "Crop Protection",
            imageUrl: ""
        }
    ];
};

export default BookingService;