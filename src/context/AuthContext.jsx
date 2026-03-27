
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function useAuth() {
    return useContext(AuthContext);
}

const API_URL = import.meta.env.VITE_API_URL || '';

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUser = () => {
            const userInfo = localStorage.getItem('userInfo');
            if (userInfo) {
                setCurrentUser(JSON.parse(userInfo));
            }
            setLoading(false);
        };
        checkUser();
    }, []);

    async function signup(email, password, name) {
        const res = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Registration failed');
        }

        localStorage.setItem('userInfo', JSON.stringify(data));
        setCurrentUser(data);
        return data;
    }

    async function login(email, password) {
        const res = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.message || 'Login failed');
        }

        localStorage.setItem('userInfo', JSON.stringify(data));
        setCurrentUser(data);
        return data;
    }

    async function logout() {
        localStorage.removeItem('userInfo');
        setCurrentUser(null);
    }

    const value = {
        currentUser,
        login,
        signup,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
}
