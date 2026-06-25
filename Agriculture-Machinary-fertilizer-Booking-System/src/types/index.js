// User types
// Note: In JS, we use comments for documentation instead of interfaces

// User object structure
/*
{
  id: string,
  email: string,
  name: string,
  role: 'farmer' | 'admin',
  phone?: string,
  address?: string
}
*/

// Auth types
/*
LoginCredentials: {
  email: string,
  password: string
}

RegisterData: {
  name: string,
  email: string,
  password: string,
  phone?: string,
  address?: string
}
*/

// Machinery types
/*
Machinery: {
  id: string,
  name: string,
  type: string,
  description: string,
  pricePerDay: number,
  available: boolean,
  image?: string
}

Booking: {
  id: string,
  machineryId: string,
  userId: string,
  startDate: string,
  endDate: string,
  totalPrice: number,
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
}
*/

// Fertilizer types
/*
Fertilizer: {
  id: string,
  name: string,
  type: string,
  description: string,
  price: number,
  quantity: number,
  suitableCrops: string[]
}
*/

// Soil Test types
/*
SoilTest: {
  id: string,
  userId: string,
  phLevel: number,
  nitrogen: number,
  phosphorus: number,
  potassium: number,
  recommendations: string[],
  testDate: string
}
*/

// You can also export constants for type validation
export const USER_ROLES = {
  FARMER: 'farmer',
  ADMIN: 'admin'
};

export const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};