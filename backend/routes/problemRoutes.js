const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Problem = require('../models/Problem');
const User = require('../models/User');

// Middleware for authentication
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization').replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    const user = await User.findById(decoded.id);
    
    if (!user) {
      throw new Error();
    }
    
    req.token = token;
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Please authenticate' });
  }
};

// @route   GET /api/problems
// @desc    Get all problems with pagination and filtering
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, category, status, search, sort = '-createdAt' } = req.query;
    
    // Build query
    const query = {};
    
    // Add category filter if provided
    if (category) {
      query.category = category;
    }
    
    // Add status filter if provided
    if (status) {
      query.status = status;
    }
    
    // Add search filter if provided
    if (search) {
      query.$text = { $search: search };
    }
    
    // Execute query with pagination
    const problems = await Problem.find(query)
      .populate('user', 'username avatar')
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    
    // Get total count for pagination
    const count = await Problem.countDocuments(query);
    
    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      problems
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/problems/:id
// @desc    Get a single problem by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id)
      .populate('user', 'username avatar bio')
      .populate({
        path: 'solutions',
        populate: {
          path: 'user',
          select: 'username avatar'
        }
      });
    
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    
    res.status(200).json({
      success: true,
      problem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/problems
// @desc    Create a new problem
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, category, tags } = req.body;
    
    const problem = new Problem({
      title,
      description,
      category,
      tags: tags || [],
      user: req.user._id
    });
    
    await problem.save();
    
    // Update user's problems array
    await User.findByIdAndUpdate(req.user._id, {
      $push: { problems: problem._id }
    });
    
    res.status(201).json({
      success: true,
      problem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/problems/:id
// @desc    Update a problem
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    
    // Check if user owns the problem
    if (problem.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this problem' });
    }
    
    const { title, description, category, tags, status } = req.body;
    
    // Update fields
    if (title) problem.title = title;
    if (description) problem.description = description;
    if (category) problem.category = category;
    if (tags) problem.tags = tags;
    if (status) problem.status = status;
    
    problem.updatedAt = Date.now();
    
    await problem.save();
    
    res.status(200).json({
      success: true,
      problem
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/problems/:id
// @desc    Delete a problem
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    
    // Check if user owns the problem
    if (problem.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this problem' });
    }
    
    // Remove problem from user's problems array
    await User.findByIdAndUpdate(problem.user, {
      $pull: { problems: problem._id }
    });
    
    // Delete the problem
    await problem.remove();
    
    res.status(200).json({
      success: true,
      message: 'Problem deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/problems/:id/vote
// @desc    Upvote or downvote a problem
// @access  Private
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const { voteType } = req.body; // 'up' or 'down'
    
    if (!['up', 'down'].includes(voteType)) {
      return res.status(400).json({ success: false, message: 'Invalid vote type' });
    }
    
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    
    // Update vote count
    if (voteType === 'up') {
      problem.upvotes += 1;
    } else {
      problem.downvotes += 1;
    }
    
    await problem.save();
    
    res.status(200).json({
      success: true,
      upvotes: problem.upvotes,
      downvotes: problem.downvotes
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;