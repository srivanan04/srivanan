// context/AdminAuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';

const AdminAuthContext = createContext();

export const useAdminAuth = () => {
    const context = useContext(AdminAuthContext);
    if (!context) {
        throw new Error('useAdminAuth must be used within an AdminAuthProvider');
    }
    return context;
};

export const AdminAuthProvider = ({ children }) => {
    const [admin, setAdmin] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        const adminData = localStorage.getItem('adminUser');
        
        if (token && adminData) {
            setAdmin(JSON.parse(adminData));
        }
        setLoading(false);
    }, []);

    const login = async (credentials) => {
        try {
            console.log('🔐 Attempting REAL admin login with:', credentials);

            // Create request body
            const requestBody = {
                username: credentials.username,
                password: credentials.password
            };

            console.log('📤 Sending request body:', JSON.stringify(requestBody));

            // REAL API CALL - Use the actual backend
            const response = await fetch('http://localhost:8080/api/admin/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            console.log('📥 Response status:', response.status);
            console.log('📥 Response ok:', response.ok);

            // Get the response text first to see what's coming back
            const responseText = await response.text();
            console.log('📥 Raw response:', responseText);

            if (response.ok) {
                // Parse as JSON if response is OK
                const result = JSON.parse(responseText);
                console.log('✅ Real admin login response:', result);
                
                // Store the REAL JWT token from backend
                localStorage.setItem('adminToken', result.token);
                localStorage.setItem('adminUser', JSON.stringify({
                    id: result.id,
                    username: result.username,
                    email: result.email,
                    fullName: result.fullName,
                    role: result.role
                }));
                
                setAdmin({
                    id: result.id,
                    username: result.username,
                    email: result.email,
                    fullName: result.fullName,
                    role: result.role
                });
                
                return { success: true };
            } else {
                let errorMessage = 'Invalid admin credentials';
                
                // Try to parse error response
                try {
                    const errorData = JSON.parse(responseText);
                    errorMessage = errorData.message || errorData || errorMessage;
                    console.log('❌ Error response parsed:', errorData);
                } catch (e) {
                    console.log('❌ Error response (raw text):', responseText);
                    errorMessage = responseText || errorMessage;
                }
                
                return { 
                    success: false, 
                    message: `Login failed (${response.status}): ${errorMessage}` 
                };
            }

        } catch (error) {
            console.error('💥 Admin login error:', error);
            return { 
                success: false, 
                message: `Network error: ${error.message}` 
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        setAdmin(null);
    };

    const value = {
        admin,
        login,
        logout,
        loading
    };

    return (
        <AdminAuthContext.Provider value={value}>
            {children}
        </AdminAuthContext.Provider>
    );
};