import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import App from './App';
import { AuthProvider } from './contexts/AuthContext';
import axios from 'axios';

// Create a client for React Query
const queryClient = new QueryClient();

// Create a theme instance
const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
    background: {
      default: '#f5f5f5',
    },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
    h1: {
      fontSize: '2.5rem',
      fontWeight: 500,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 500,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 500,
    },
  },
});

// Set Axios default base URL based on environment
if (import.meta.env.MODE === 'production') {
  // When in production, use a fallback or deployed backend URL
  // Ideally this would be set via environment variables
  axios.defaults.baseURL = 'https://prob-solutions-api.onrender.com';
  
  // Fallback handling for API calls
  axios.interceptors.response.use(response => response, error => {
    // If API is unreachable, provide mock data or handle gracefully
    console.error('API Error:', error);
    
    // Check if error is a network error (API unreachable)
    if (!error.response) {
      // Return mock data for certain endpoints
      const url = error.config.url;
      
      // Show error message to user
      console.log(`API at ${axios.defaults.baseURL} is unavailable. Using fallback data.`);
      
      // Return a resolved promise with mock data
      if (url.includes('/api/problems')) {
        return Promise.resolve({ 
          data: { problems: [], message: 'Using offline data (API unavailable)' } 
        });
      }
      
      if (url.includes('/api/users/me')) {
        // For auth endpoints, redirect to login
        window.location.href = '/login';
        return Promise.reject(error);
      }
    }
    
    return Promise.reject(error);
  });
  
  console.log('Running in production mode with external backend');
} else {
  // In development, use the proxy configured in vite.config.js
  axios.defaults.baseURL = '';
  console.log('Running in development mode with proxy configuration');
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <AuthProvider>
            <App />
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </BrowserRouter>
  </React.StrictMode>
);