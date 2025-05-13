import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

// Create the auth context
const AuthContext = createContext();

// Custom hook to use the auth context
export const useAuth = () => {
  return useContext(AuthContext);
};

// Provider component that wraps the app and makes auth object available to any child component that calls useAuth()
export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Set up axios request interceptor to add token to every request
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      config => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );
    
    // Clean up interceptor on unmount
    return () => {
      axios.interceptors.request.eject(requestInterceptor);
    };
  }, []);
  
  // Check if user is already logged in (from localStorage token)
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // Fetch user data with the token
      fetchUserData();
    } else {
      setLoading(false);
    }
  }, []);
  
  // Function to fetch user data using the token
  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/users/me', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      // Extract user data from the response and set it in state
      const userData = response.data.user;
      
      console.log('User profile data:', userData); // Log the user data for debugging
      
      // Include token in the currentUser object
      setCurrentUser({...userData, token});
      setLoading(false);
    } catch (err) {
      console.error('Error fetching user data:', err);
      localStorage.removeItem('token');
      delete axios.defaults.headers.common['Authorization'];
      setLoading(false);
    }
  };
  
  // Login function
  const login = async (email, password) => {
    try {
      setError('');
      const response = await axios.post('/api/users/login', { email, password }); // Changed from /api/auth/login to /api/users/login
      const { token, user } = response.data;
      
      // Save token to localStorage
      localStorage.setItem('token', token);
      
      // Set the default authorization header for all axios requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Include token in the currentUser object
      setCurrentUser({...user, token});
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
      return false;
    }
  };
  
  // Register function
  const register = async (username, email, password) => { // Changed 'name' to 'username'
    try {
      setError('');
      // Changed payload to send { username, email, password }
      const response = await axios.post('/api/users/register', { username, email, password }); 
      const { token, user } = response.data;
      
      // Save token to localStorage
      localStorage.setItem('token', token);
      
      // Set the default authorization header for all axios requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      // Include token in the currentUser object
      setCurrentUser({...user, token});
      return true;
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register');
      return false;
    }
  };
  
  // Logout function
  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setCurrentUser(null);
  };
  
  const value = {
    currentUser,
    setCurrentUser,
    isAuthenticated: !!currentUser,
    loading,
    error,
    login,
    register,
    logout
  };
  
  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};