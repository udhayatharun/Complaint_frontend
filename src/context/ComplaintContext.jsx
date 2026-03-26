import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

const ComplaintContext = createContext();

export function useComplaints() {
    return useContext(ComplaintContext);
}

const API_URL = import.meta.env.VITE_API_URL || '';

export function ComplaintProvider({ children }) {
    const { currentUser } = useAuth();
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchComplaints = async () => {
        if (!currentUser) {
            setComplaints([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await fetch(`${API_URL}/api/complaints`, {
                headers: {
                    Authorization: `Bearer ${currentUser.token}`
                }
            });
            const data = await res.json();
            if (res.ok) {
                setComplaints(data);
            }
        } catch (error) {
            console.error("Error fetching complaints: ", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComplaints();
        // Since we removed Firestore real-time listeners, we poll every 15s to keep it somewhat live
        const intervalId = setInterval(fetchComplaints, 15000);
        return () => clearInterval(intervalId);
    }, [currentUser]);

    async function addComplaint(title, description, category) {
        if (!currentUser) return;
        
        try {
            const res = await fetch(`${API_URL}/api/complaints`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${currentUser.token}`
                },
                body: JSON.stringify({ title, description, category })
            });
            
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            
            // Instantly update state for better UX
            setComplaints([data, ...complaints]);
            return data.id || data._id;
        } catch (error) {
            console.error("Error adding complaint: ", error);
            throw error;
        }
    }

    async function updateComplaint(id, updates) {
        if (!currentUser || !currentUser.isAdmin) return;
        
        try {
            const res = await fetch(`${API_URL}/api/complaints/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${currentUser.token}`
                },
                body: JSON.stringify(updates)
            });
            
            const data = await res.json();
            if (!res.ok) throw new Error(data.message);
            
            setComplaints(complaints.map(c => (c.id === id || c._id === id) ? { ...c, ...updates } : c));
        } catch (error) {
            console.error("Error updating complaint: ", error);
            throw error;
        }
    }

    const value = {
        complaints,
        loading,
        addComplaint,
        updateComplaint,
        refreshComplaints: fetchComplaints
    };

    return (
        <ComplaintContext.Provider value={value}>
            {children}
        </ComplaintContext.Provider>
    );
}
