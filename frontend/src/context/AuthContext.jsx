import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('gymhunter_token');
    const storedUser = localStorage.getItem('gymhunter_user');
    if (token && storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, username, hasProfile } = response.data;
      
      localStorage.setItem('gymhunter_token', token);
      
      const userData = { email, username, hasProfile };
      localStorage.setItem('gymhunter_user', JSON.stringify(userData));
      setUser(userData);
      
      return userData;
    } finally {
      setLoading(false);
    }
  };

  const register = async (username, email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { username, email, password });
      const { token, hasProfile } = response.data;
      
      localStorage.setItem('gymhunter_token', token);
      
      const userData = { email, username, hasProfile };
      localStorage.setItem('gymhunter_user', JSON.stringify(userData));
      setUser(userData);
      
      return userData;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('gymhunter_token');
    localStorage.removeItem('gymhunter_user');
    setUser(null);
  };

  const setHasProfile = (value) => {
    if (user) {
      const updatedUser = { ...user, hasProfile: value };
      localStorage.setItem('gymhunter_user', JSON.stringify(updatedUser));
      setUser(updatedUser);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setHasProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
