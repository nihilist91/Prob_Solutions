const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const Category = require('../models/Category');

// @desc    Get all categories
// @route   GET /api/categories
// @access  Public
router.get('/', async (req, res) => {
  try {
    // Include sorting by use count to show most popular categories first
    const categories = await Category.find()
      .sort({ useCount: -1, name: 1 })
      .populate('createdBy', 'username');
    
    res.json(categories);
  } catch (err) {
    console.error('Error fetching categories:', err.message);
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// @desc    Get a single category
// @route   GET /api/categories/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const category = await Category.findById(req.params.id)
      .populate('createdBy', 'username');
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    res.json(category);
  } catch (err) {
    console.error('Error fetching category:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    // Check if category already exists (case-insensitive)
    const existingCategory = await Category.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });
    
    if (existingCategory) {
      return res.status(400).json({ 
        message: 'A category with this name already exists'
      });
    }
    
    const newCategory = new Category({
      name,
      description: description || `Category for ${name} related problems`,
      createdBy: req.user._id
    });
    
    const category = await newCategory.save();
    
    res.status(201).json(category);
  } catch (err) {
    console.error('Error creating category:', err.message);
    res.status(500).json({ 
      message: 'Server Error', 
      error: err.message,
      validationErrors: err.errors ? Object.keys(err.errors).map(key => ({
        field: key,
        message: err.errors[key].message
      })) : null
    });
  }
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin or Creator
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    let category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Check if user is admin or the creator of this category
    if (category.createdBy.toString() !== req.user._id.toString() && 
        req.user.role !== 'admin') {
      return res.status(403).json({ 
        message: 'Not authorized to update this category'
      });
    }
    
    // Check if new name already exists (if changing the name)
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({ 
        name: { $regex: new RegExp(`^${name}$`, 'i') },
        _id: { $ne: category._id }
      });
      
      if (existingCategory) {
        return res.status(400).json({ 
          message: 'A category with this name already exists'
        });
      }
    }
    
    category.name = name || category.name;
    category.description = description || category.description;
    
    await category.save();
    
    res.json(category);
  } catch (err) {
    console.error('Error updating category:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.status(500).json({ 
      message: 'Server Error', 
      error: err.message
    });
  }
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin only
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    // Check if category is in use
    const Problem = require('../models/Problem');
    const problemCount = await Problem.countDocuments({ category: category._id });
    
    if (problemCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete category that is being used by ${problemCount} problems`
      });
    }
    
    await Category.deleteOne({ _id: req.params.id });
    
    res.json({ message: 'Category removed successfully' });
  } catch (err) {
    console.error('Error deleting category:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

// @desc    Increment category use count
// @route   PUT /api/categories/:id/increment
// @access  Private
router.put('/:id/increment', protect, async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id,
      { $inc: { useCount: 1 } },
      { new: true }
    );
    
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }
    
    res.json(category);
  } catch (err) {
    console.error('Error incrementing category use count:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Category not found' });
    }
    res.status(500).json({ message: 'Server Error', error: err.message });
  }
});

module.exports = router; 