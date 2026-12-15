import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('inkwell_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('inkwell_token'));
  const [loading, setLoading] = useState(true);

  // Synchronize user session on load
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('inkwell_token');
      if (!storedToken) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        setUser(response.data.user);
        localStorage.setItem('inkwell_user', JSON.stringify(response.data.user));
      } catch (err) {
        console.warn('Session verification failed, logging out.');
        setUser(null);
        setToken(null);
        localStorage.removeItem('inkwell_token');
        localStorage.removeItem('inkwell_user');
      } finally {
        setLoading(false);
      }
    };

    const handleUnauthorized = () => {
      setUser(null);
      setToken(null);
    };

    window.addEventListener('auth:unauthorized', handleUnauthorized);
    checkAuth();

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { token: newToken, user: newUser } = response.data;
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('inkwell_token', newToken);
    localStorage.setItem('inkwell_user', JSON.stringify(newUser));
    return newUser;
  };

  const register = async (name, email, password, role) => {
    const response = await api.post('/auth/register', { name, email, password, role });
    const { token: newToken, user: newUser } = response.data;
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('inkwell_token', newToken);
    localStorage.setItem('inkwell_user', JSON.stringify(newUser));
    return newUser;
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('inkwell_token');
    localStorage.removeItem('inkwell_user');
  };

  const toggleBookmark = (postId) => {
    if (!user) return false;
    const currentBookmarks = user.bookmarks || [];
    const isBookmarked = currentBookmarks.some((b) => (typeof b === 'object' ? b._id === postId : b === postId));

    let updatedBookmarks;
    if (isBookmarked) {
      updatedBookmarks = currentBookmarks.filter((b) => (typeof b === 'object' ? b._id !== postId : b !== postId));
    } else {
      updatedBookmarks = [...currentBookmarks, postId];
    }

    const updatedUser = { ...user, bookmarks: updatedBookmarks };
    setUser(updatedUser);
    localStorage.setItem('inkwell_user', JSON.stringify(updatedUser));
    return !isBookmarked;
  };

  const updateUser = (updatedData) => {
    const newUser = { ...user, ...updatedData };
    setUser(newUser);
    localStorage.setItem('inkwell_user', JSON.stringify(newUser));
  };

  const isAuthor = user && (user.role === 'author' || user.role === 'admin');
  const isAdmin = user && user.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        toggleBookmark,
        updateUser,
        isAuthor,
        isAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
