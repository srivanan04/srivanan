// Authentication utilities

// Save token to localStorage
export const saveAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

// Get token from localStorage
export const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Remove token from localStorage (logout)
export const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

// Check if user is authenticated
export const isAuthenticated = () => {
  const token = getAuthToken();
  return !!token; // Returns true if token exists
};

// Get user info from token
export const getUserFromToken = () => {
  const token = getAuthToken();
  if (!token) return null;
  
  try {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    console.error('Error parsing user data:', error);
    return null;
  }
};

// Save user data
export const saveUserData = (userData) => {
  localStorage.setItem('userData', JSON.stringify(userData));
};

// Remove user data
export const removeUserData = () => {
  localStorage.removeItem('userData');
};

// Complete logout function
export const logout = () => {
  removeAuthToken();
  removeUserData();
  window.location.href = '/login';
};