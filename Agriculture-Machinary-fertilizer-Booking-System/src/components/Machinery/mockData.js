// Mock data for development and testing
export const mockMachinery = [
  {
    id: 1,
    name: "John Deere Tractor",
    description: "Powerful 75HP tractor suitable for various farming operations. Perfect for plowing, tilling, and hauling.",
    category: "Tractor",
    imageUrl: "",
    pricePerDay: 150.00,
    dailyRate: 150.00,
    availableQuantity: 3,
    available: true,
    location: "Farm Equipment Center"
  },
  {
    id: 2,
    name: "Combine Harvester",
    description: "Efficient harvesting machine for grains and cereals. High capacity with advanced grain handling.",
    category: "Harvester",
    imageUrl: "/images/harvester.jpg",
    pricePerDay: 300.00,
    dailyRate: 300.00,
    availableQuantity: 1,
    available: true,
    location: "Main Storage"
  },
  {
    id: 3,
    name: "Rotavator",
    description: "Soil preparation equipment for perfect tilling. Creates ideal seedbed for planting.",
    category: "Soil Preparation",
    imageUrl: "/images/rotavator.jpg",
    pricePerDay: 80.00,
    dailyRate: 80.00,
    availableQuantity: 5,
    available: true,
    location: "Equipment Yard"
  },
  {
    id: 4,
    name: "Seed Drill",
    description: "Precision seeding machine for optimal crop spacing and depth control.",
    category: "Seeding",
    imageUrl: "/images/seed-drill.jpg",
    pricePerDay: 120.00,
    dailyRate: 120.00,
    availableQuantity: 2,
    available: true,
    location: "Farm Equipment Center"
  },
  {
    id: 5,
    name: "Irrigation Pump",
    description: "High-capacity water pump for efficient irrigation systems and water management.",
    category: "Irrigation",
    imageUrl: "/images/irrigation-pump.jpg",
    pricePerDay: 50.00,
    dailyRate: 50.00,
    availableQuantity: 8,
    available: true,
    location: "Water Systems"
  },
  {
    id: 6,
    name: "Crop Sprayer",
    description: "Advanced crop protection sprayer with wide coverage and precise application.",
    category: "Crop Protection",
    imageUrl: "/images/sprayer.jpg",
    pricePerDay: 70.00,
    dailyRate: 70.00,
    availableQuantity: 4,
    available: true,
    location: "Chemical Storage"
  }
];

export const getMockMachinery = () => {
  return mockMachinery.map(item => ({ ...item }));
};

// Export for other components if needed
export const mockFertilizers = [
  {
    id: 1,
    name: "NPK 20-20-20",
    description: "Balanced fertilizer for overall plant growth",
    type: "Chemical",
    composition: "Nitrogen 20%, Phosphorus 20%, Potassium 20%",
    pricePerKg: 45.00,
    stockQuantity: 500,
    imageUrl: "/images/npk-fertilizer.jpg",
    available: true
  },
  {
    id: 2,
    name: "Vermicompost",
    description: "Organic fertilizer from worm composting",
    type: "Organic",
    composition: "Organic matter, beneficial microbes",
    pricePerKg: 25.00,
    stockQuantity: 300,
    imageUrl: "/images/vermicompost.jpg",
    available: true
  }
];

export default mockMachinery;