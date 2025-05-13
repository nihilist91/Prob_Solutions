require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

// Import routes (to be created)
const userRoutes = require('./routes/userRoutes');
const problemRoutes = require('./routes/problemRoutes');
const solutionRoutes = require('./routes/solutionRoutes');
const resourceRoutes = require('./routes/resourceRoutes'); // Add this line

// Initialize express app
const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS with specific options
app.use(cors({
  origin: [
    'https://prob-solutions-frontend.onrender.com',
    'https://prob-solutions.onrender.com',
    'https://prob-solutions-api.onrender.com',
    'https://jade-axolotl-116e27.netlify.app',
    'http://localhost:3000'
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use(express.json());
app.use(morgan('dev'));

// Serve static files from uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/users', userRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/solutions', solutionRoutes);
app.use('/api/resources', resourceRoutes); // Add this line

// Root route
app.get('/', (req, res) => {
  res.send('Problem Solutions API is running...');
});

// API routes are already defined above with proper prefixes

// Fallback route - redirect non-API routes to the frontend
app.use((req, res, next) => {
  // Check if this is a non-API route
  if (!req.path.startsWith('/api/') && !req.path.startsWith('/uploads/')) {
    // Root path should show API info message instead of redirecting
    if (req.path === '/') {
      return res.send('Problem Solutions API is running...');
    }
    
    // Only redirect if request is made directly to the API domain
    // This prevents redirection loops
    if (req.get('host').includes('api') || req.get('host').includes('backend')) {
      const frontendURL = process.env.FRONTEND_URL || 'https://prob-solutions.onrender.com';
      
      // Extract the path, remove any accidental index.html
      const path = req.originalUrl.replace(/\/index\.html$/, '');
      
      // Redirect to the frontend with the clean path
      return res.redirect(302, `${frontendURL}${path}`);
    }
  }
  next();
});

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/problem-solutions', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('Connected to MongoDB');
    // Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to connect to MongoDB', err);
  });

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});