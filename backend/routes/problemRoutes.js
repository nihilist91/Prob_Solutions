const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const Problem = require('../models/Problem');
const User = require('../models/User');
const Category = require('../models/Category');
const upload = require('../utils/fileUpload');
const path = require('path');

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
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }
    
    // Execute query with pagination
    const problems = await Problem.find(query)
      .populate('user', 'username avatar')
      .populate('category', 'name')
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
      .populate('category', 'name description')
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
router.post('/', auth, upload.array('images', 5), async (req, res) => {
  try {
    const { title, description, category, tags, imageUrls } = req.body;
    
    // Validate category exists
    let categoryObj;
    
    // Check if we received a category ID or a new category name
    if (mongoose.Types.ObjectId.isValid(category)) {
      // Category ID provided
      categoryObj = await Category.findById(category);
      if (!categoryObj) {
        return res.status(404).json({ 
          success: false, 
          message: 'Category not found' 
        });
      }
      
      // Increment category use count
      await Category.findByIdAndUpdate(category, { $inc: { useCount: 1 } });
    } else {
      // New category name provided
      // First check if a similar category already exists
      const existingCategory = await Category.findOne({ 
        name: { $regex: new RegExp(`^${category}$`, 'i') }
      });
      
      if (existingCategory) {
        // Use existing category
        categoryObj = existingCategory;
        await Category.findByIdAndUpdate(existingCategory._id, { $inc: { useCount: 1 } });
      } else {
        // Create new category
        const newCategory = new Category({
          name: category,
          description: `Category for ${category} related problems`,
          createdBy: req.user._id,
          useCount: 1
        });
        
        categoryObj = await newCategory.save();
      }
    }
    
    // Handle uploaded images
    const images = [];
    if (req.files && req.files.length > 0) {
      req.files.forEach(file => {
        // Store relative path from uploads directory
        const relativePath = `/uploads/problems/${file.filename}`;
        images.push(relativePath);
      });
    }
    
    // Parse imageUrls if provided
    let parsedImageUrls = [];
    if (imageUrls) {
      // If imageUrls is a string (JSON array), parse it
      if (typeof imageUrls === 'string') {
        try {
          parsedImageUrls = JSON.parse(imageUrls);
        } catch (e) {
          // If it's not valid JSON but a single URL, add it as a string
          parsedImageUrls = [imageUrls];
        }
      } else if (Array.isArray(imageUrls)) {
        // If it's already an array, use it directly
        parsedImageUrls = imageUrls;
      }
    }
    
    const problem = new Problem({
      title,
      description,
      category: categoryObj._id,
      tags: tags || [],
      images, // Add images array
      imageUrls: parsedImageUrls,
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
router.put('/:id', auth, upload.array('images', 5), async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    
    // Check if user owns the problem
    if (problem.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this problem' });
    }
    
    const { title, description, category, tags, status, imageUrls } = req.body;
    
    // Update category if changed
    if (category) {
      // Check if we received a category ID or a new category name
      let categoryObj;
      
      if (mongoose.Types.ObjectId.isValid(category)) {
        // Category ID provided
        categoryObj = await Category.findById(category);
        if (!categoryObj) {
          return res.status(404).json({ 
            success: false, 
            message: 'Category not found' 
          });
        }
        
        // Only increment count if category is different from current
        if (!problem.category.equals(categoryObj._id)) {
          // Increment new category use count
          await Category.findByIdAndUpdate(categoryObj._id, { $inc: { useCount: 1 } });
        }
      } else {
        // New category name provided
        // First check if a similar category already exists
        const existingCategory = await Category.findOne({ 
          name: { $regex: new RegExp(`^${category}$`, 'i') }
        });
        
        if (existingCategory) {
          // Use existing category
          categoryObj = existingCategory;
          
          // Only increment count if category is different from current
          if (!problem.category.equals(existingCategory._id)) {
            await Category.findByIdAndUpdate(existingCategory._id, { $inc: { useCount: 1 } });
          }
        } else {
          // Create new category
          const newCategory = new Category({
            name: category,
            description: `Category for ${category} related problems`,
            createdBy: req.user._id,
            useCount: 1
          });
          
          categoryObj = await newCategory.save();
        }
      }
      
      problem.category = categoryObj._id;
    }
    
    // Handle uploaded images
    if (req.files && req.files.length > 0) {
      const newImages = req.files.map(file => `/uploads/problems/${file.filename}`);
      
      // If keepExistingImages is not set to true, replace all images
      if (req.body.keepExistingImages !== 'true') {
        problem.images = newImages;
      } else {
        // Otherwise, append new images to existing ones
        problem.images = [...problem.images, ...newImages];
      }
    }
    
    // Handle imageUrls from external sources (ImgBB)
    if (imageUrls) {
      let parsedImageUrls = [];
      
      // If imageUrls is a string (JSON array), parse it
      if (typeof imageUrls === 'string') {
        try {
          parsedImageUrls = JSON.parse(imageUrls);
        } catch (e) {
          // If it's not valid JSON but a single URL, add it as a string
          parsedImageUrls = [imageUrls];
        }
      } else if (Array.isArray(imageUrls)) {
        // If it's already an array, use it directly
        parsedImageUrls = imageUrls;
      }
      
      // If keepExistingImages is not set to true, replace all imageUrls
      if (req.body.keepExistingImages !== 'true') {
        problem.imageUrls = parsedImageUrls;
      } else {
        // Otherwise, append new imageUrls to existing ones
        problem.imageUrls = [...(problem.imageUrls || []), ...parsedImageUrls];
      }
    }
    
    // Update fields
    if (title) problem.title = title;
    if (description) problem.description = description;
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

// @route   DELETE /api/problems/images/:id/:imageIndex
// @desc    Delete a specific image from a problem
// @access  Private
router.delete('/images/:id/:imageIndex', auth, async (req, res) => {
  try {
    const problem = await Problem.findById(req.params.id);
    
    if (!problem) {
      return res.status(404).json({ success: false, message: 'Problem not found' });
    }
    
    // Check if user owns the problem
    if (problem.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to update this problem' });
    }
    
    const imageIndex = parseInt(req.params.imageIndex);
    
    // Check if image index is valid
    if (isNaN(imageIndex) || imageIndex < 0 || imageIndex >= problem.images.length) {
      return res.status(400).json({ success: false, message: 'Invalid image index' });
    }
    
    // Remove image from array
    problem.images.splice(imageIndex, 1);
    
    await problem.save();
    
    res.status(200).json({
      success: true,
      message: 'Image removed successfully',
      images: problem.images
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;