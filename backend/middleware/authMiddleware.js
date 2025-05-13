const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Assuming you have a User model

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];
      console.log('Token received:', token.substring(0, 15) + '...');

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
      console.log('Token decoded successfully, user ID:', decoded.id);

      // Get user from the token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        console.log('User not found for ID:', decoded.id);
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }

      console.log('User authenticated:', req.user.username || req.user.email);
      next();
    } catch (error) {
      console.error('Auth error details:', {
        name: error.name,
        message: error.message,
        stack: error.stack
      });
      return res.status(401).json({ message: `Not authorized, token failed: ${error.message}` });
    }
  } else {
    token = null;
  }

  if (!token) {
    console.log('No auth token provided in request');
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const authorize = (roles) => {
  return (req, res, next) => {
    if (!req.user || (roles && !roles.includes(req.user.role))) {
      return res.status(403).json({ message: 'User role not authorized' });
    }
    next();
  };
};

module.exports = { protect, authorize };
