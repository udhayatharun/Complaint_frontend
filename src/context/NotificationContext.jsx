import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const NotificationContext = createContext();

export function useNotifications() {
    return useContext(NotificationContext);
}

const API_URL = import.meta.env.VITE_API_URL || '';

export function NotificationProvider({ children }) {
    const { currentUser } = useAuth();
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = async () => {
        if (!currentUser) {
            setNotifications([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/api/notifications`, {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`
                }
            });
            const data = await res.json();
            if (res.ok) {
                setNotifications(data);
            }
        } catch (error) {
            console.error("Error fetching notifications: ", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // Poll for new notifications every 10 seconds to simulate real-time
        const intervalId = setInterval(fetchNotifications, 10000);
        return () => clearInterval(intervalId);
    }, [currentUser]);

    async function addNotification(title, description, type = 'info') {
        if (!currentUser || !currentUser.isAdmin) return;

        try {
            const res = await fetch(`${API_URL}/api/notifications`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${currentUser.token}`
                },
                body: JSON.stringify({ title, description, type })
            });
            
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            
            setNotifications([data, ...notifications]);
            return data.id || data._id;
        } catch (error) {
            console.error("Error adding notification: ", error);
            throw error;
        }
    }

    const value = {
        notifications,
        loading,
        addNotification,
        refreshNotifications: fetchNotifications
    };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
}
