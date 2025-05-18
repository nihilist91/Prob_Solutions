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
const resourceRoutes = require('./routes/resourceRoutes');
const emailTemplateRoutes = require('./routes/emailTemplateRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const knowledgeRoutes = require('./routes/knowledgeRoutes');
const categoryRoutes = require('./routes/categoryRoutes');

// Initialize express app
const app = express();
const PORT = process.env.PORT || 10000;

// Configure CORS with specific options
app.use(cors({
  origin: [
    'https://prob-solutions-frontend.onrender.com',
    'https://prob-solutions.onrender.com',
    'https://problem-solutions-platform.windsurf.build',
    'https://prob-solutions-frontend.railway.app',
    'https://prob-solutions-platform.railway.app',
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

// API Routes
app.use('/api/users', userRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/solutions', solutionRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/email-templates', emailTemplateRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/categories', categoryRoutes);

// Serve static files from the React frontend app
const frontendBuildPath = path.join(__dirname, '../frontend/dist');
app.use(express.static(frontendBuildPath));

// API info route
app.get('/api', (req, res) => {
  res.send('Problem Solutions API is running...');
});

// Serve React app for any other routes (must be after API routes)
app.get('*', (req, res) => {
  res.sendFile(path.join(frontendBuildPath, 'index.html'));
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