// Mock data for testing when backend is not available
const mockMachinery = [
    {
        id: 1,
        name: "John Deere Tractor",
        description: "Powerful 75HP tractor suitable for various farming operations",
        pricePerDay: 150.00,
        availableQuantity: 3,
        category: "Tractor",
        imageUrl: "/images/tractor.jpg"
    },
    {
        id: 2,
        name: "Combine Harvester",
        description: "Efficient harvesting machine for grains and cereals",
        pricePerDay: 300.00,
        availableQuantity: 1,
        category: "Harvester",
        imageUrl: "https://via.placeholder.com/300x200/2196F3/FFFFFF?text=Combine+Harvester"
    },
    {
        id: 3,
        name: "Rotavator",
        description: "Soil preparation equipment for perfect tilling",
        pricePerDay: 80.00,
        availableQuantity: 5,
        category: "Soil Preparation",
        imageUrl: "https://via.placeholder.com/300x200/FF9800/FFFFFF?text=Rotavator"
    },
    {
        id: 4,
        name: "Seed Drill",
        description: "Precision seeding machine for optimal crop spacing",
        pricePerDay: 120.00,
        availableQuantity: 2,
        category: "Seeding",
        imageUrl: "https://via.placeholder.com/300x200/9C27B0/FFFFFF?text=Seed+Drill"
    },
    {
        id: 5,
        name: "Irrigation Pump",
        description: "High-capacity water pump for irrigation systems",
        pricePerDay: 50.00,
        availableQuantity: 8,
        category: "Irrigation",
        imageUrl: "https://via.placeholder.com/300x200/00BCD4/FFFFFF?text=Irrigation+Pump"
    },
    {
        id: 6,
        name: "Sprayer",
        description: "Crop protection sprayer with wide coverage",
        pricePerDay: 70.00,
        availableQuantity: 4,
        category: "Crop Protection",
        imageUrl: "https://via.placeholder.com/300x200/8BC34A/FFFFFF?text=Sprayer"
    }
];

export const getMockMachinery = () => {
    return [...mockMachinery]; // Return a copy to avoid mutation
};

export default mockMachinery;