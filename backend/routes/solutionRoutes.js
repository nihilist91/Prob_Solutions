const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Solution = require('../models/Solution');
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

// @route   GET /api/solutions
// @desc    Get all solutions with pagination
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    
    const solutions = await Solution.find()
      .populate('user', 'username avatar')
      .populate('problem', 'title')
      .sort(sort)
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    
    const count = await Solution.countDocuments();
    
    res.status(200).json({
      success: true,
      count,
      totalPages: Math.ceil(count / limit),
      currentPage: parseInt(page),
      solutions
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/solutions/:id
// @desc    Get a single solution by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const solution = await Solution.findById(req.params.id)
      .populate('user', 'username avatar bio')
      .populate('problem', 'title description category');
    
    if (!solution) {
      return res.status(404).json({ success: false, message: 'Solution not found' });
    }
    
    res.status(200).json({
      success: true,
      solution
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/solutions
// @desc    Create a new solution for a problem
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { content, problemId, attachments } = req.body;
    
    // Check if problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    
    const solution = new Solution({
      content,
      problem: problemId,
      user: req.user._id,
      attachments: attachments || []
    });
    
    await solution.save();
    
    // The post-save middleware in the Solution model will handle updating the Problem and User
    
    res.status(201).json({
      success: true,
      solution
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/solutions/:id
// @desc    Update a solution
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const solution = await Solution.findById(req.params.id);
    
    if (!solution) {
      return res.status(404).json({ success: false, message: 'Solution not found' });
    }
    
    // Check if user owns the solution
    if (solution.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this solution' });
    }
    
    const { content, attachments } = req.body;
    
    // Update fields
    if (content) solution.content = content;
    if (attachments) solution.attachments = attachments;
    
    solution.updatedAt = Date.now();
    
    await solution.save();
    
    res.status(200).json({
      success: true,
      solution
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/solutions/:id
// @desc    Delete a solution
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const solution = await Solution.findById(req.params.id);
    
    if (!solution) {
      return res.status(404).json({ success: false, message: 'Solution not found' });
    }
    
    // Check if user owns the solution
    if (solution.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this solution' });
    }
    
    // Remove solution from problem's solutions array
    await Problem.findByIdAndUpdate(solution.problem, {
      $pull: { solutions: solution._id }
    });
    
    // Remove solution from user's solutions array
    await User.findByIdAndUpdate(solution.user, {
      $pull: { solutions: solution._id }
    });
    
    // Delete the solution
    await solution.remove();
    
    res.status(200).json({
      success: true,
      message: 'Solution deleted successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/solutions/:id/vote
// @desc    Upvote or downvote a solution
// @access  Private
router.post('/:id/vote', auth, async (req, res) => {
  try {
    const { voteType } = req.body; // 'up' or 'down'
    
    if (!['up', 'down'].includes(voteType)) {
      return res.status(400).json({ success: false, message: 'Invalid vote type' });
    }
    
    const solution = await Solution.findById(req.params.id);
    
    if (!solution) {
      return res.status(404).json({ success: false, message: 'Solution not found' });
    }
    
    // Update vote count
    if (voteType === 'up') {
      solution.upvotes += 1;
    } else {
      solution.downvotes += 1;
    }
    
    await solution.save();
    
    res.status(200).json({
      success: true,
      upvotes: solution.upvotes,
      downvotes: solution.downvotes
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/solutions/:id/accept
// @desc    Mark a solution as accepted
// @access  Private
router.put('/:id/accept', auth, async (req, res) => {
  try {
    const solution = await Solution.findById(req.params.id);
    
    if (!solution) {
      return res.status(404).json({ success: false, message: 'Solution not found' });
    }
    
    const problem = await Problem.findById(solution.problem);
    
    // Check if user owns the problem
    if (problem.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Only the problem owner can accept a solution' 
      });
    }
    
    // Mark solution as accepted
    solution.isAccepted = true;
    await solution.save();
    
    // Update problem status to solved
    problem.status = 'Solved';
    await problem.save();
    
    res.status(200).json({
      success: true,
      solution,
      message: 'Solution marked as accepted'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;