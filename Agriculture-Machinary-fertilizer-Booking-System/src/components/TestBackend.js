import React, { useEffect, useState } from 'react';
import BookingService from '../services/BookingService';

const TestBackend = () => {
    const [status, setStatus] = useState('checking');

    useEffect(() => {
        checkBackend();
    }, []);

    const checkBackend = async () => {
        try {
            const result = await BookingService.healthCheck();
            setStatus(result.available ? 'connected' : 'disconnected');
        } catch (error) {
            setStatus('disconnected');
        }
    };

    return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
            <h2>Backend Status: {status}</h2>
            <button onClick={checkBackend}>Check Again</button>
        </div>
    );
};

export default TestBackend;