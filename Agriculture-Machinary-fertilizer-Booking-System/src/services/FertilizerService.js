import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const FertilizerService = {
    getAllFertilizers: async () => {
        try {
            console.log('Fetching fertilizers from backend...');
            const response = await axios.get(`${API_BASE_URL}/fertilizers`, { 
                timeout: 5000,
                headers: {
                    'Cache-Control': 'no-cache'
                }
            });
            console.log('Fertilizers response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Error fetching fertilizers:', error);
            // Fallback to mock data
            return getFallbackFertilizerData();
        }
    },

    bookFertilizer: async (bookingData) => {
        try {
            console.log('Sending fertilizer booking request:', bookingData);
            const response = await axios.post(`${API_BASE_URL}/bookings/fertilizer`, bookingData, {
                headers: {
                    'Content-Type': 'application/json',
                },
                timeout: 5000
            });
            console.log('Fertilizer booking response:', response.data);
            return response.data;
        } catch (error) {
            console.error('Fertilizer booking error:', error);
            
            if (error.response) {
                throw new Error(error.response.data.message || 'Fertilizer booking failed');
            } else if (error.request) {
                throw new Error('No response from server. Please check if backend is running.');
            } else {
                throw new Error('Failed to make fertilizer booking request: ' + error.message);
            }
        }
    }
};

// Fallback data
const getFallbackFertilizerData = () => {
    return [
        {
            id: 1,
            name: "NPK 20-20-20",
            description: "Balanced fertilizer for overall plant growth",
            composition: "Nitrogen 20%, Phosphorus 20%, Potassium 20%",
            pricePerKg: 45.00,
            stockQuantity: 500,
            type: "CHEMICAL",
           
        },
        {
            id: 2,
            name: "Vermicompost",
            description: "Organic fertilizer from worm composting",
            composition: "Organic matter, beneficial microbes",
            pricePerKg: 25.00,
            stockQuantity: 300,
            type: "ORGANIC",
           
        },
        {
            id: 3,
            name: "Urea",
            description: "High nitrogen content for leafy growth",
            composition: "Nitrogen 46%",
            pricePerKg: 30.00,
            stockQuantity: 400,
            type: "CHEMICAL",
            
        }
    ];
};

export default FertilizerService;