const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware'); // Assuming you have this middleware
const Resource = require('../models/Resource');

// @desc    Get all resources
// @route   GET /api/resources
// @access  Public
router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find().populate('uploadedBy', 'username email');
    res.json(resources);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @desc    Get a single resource by ID
// @route   GET /api/resources/:id
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id).populate('uploadedBy', 'username email');
    if (!resource) {
      return res.status(404).json({ msg: 'Resource not found' });
    }
    res.json(resource);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Resource not found' });
    }
    res.status(500).send('Server Error');
  }
});

// @desc    Create a new resource
// @route   POST /api/resources
// @access  Private/Admin
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    console.log('Resource creation request body:', req.body);
    const { name, description, link, category, tags, type, size, lastUpdated } = req.body;
    
    // Create new resource document
    const newResource = new Resource({
      name,
      description: description || 'No description provided', // Provide fallback for required field
      link,
      category,
      tags: Array.isArray(tags) ? tags : (typeof tags === 'string' ? tags.split(',').map(tag => tag.trim()) : []),
      type: type || 'application', // Provide fallback for required field
      size,
      lastUpdated: lastUpdated || new Date(),
      uploadedBy: req.user._id // Use _id not id
    });

    console.log('New resource to save:', newResource);
    const resource = await newResource.save();
    res.status(201).json(resource);
  } catch (err) {
    console.error('Error creating resource:', err);
    // Send more detailed error message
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

// @desc    Update a resource
// @route   PUT /api/resources/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  const { name, description, link, category, tags, type, size, lastUpdated } = req.body;
  try {
    let resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ msg: 'Resource not found' });
    }

    // Update fields
    resource.name = name || resource.name;
    resource.description = description || resource.description;
    resource.link = link || resource.link;
    resource.category = category || resource.category;
    
    // Handle tags properly whether they're a string or array
    if (tags) {
      resource.tags = Array.isArray(tags) 
        ? tags 
        : tags.split(',').map(tag => tag.trim());
    }
    
    resource.type = type || resource.type;
    resource.size = size || resource.size;
    resource.lastUpdated = lastUpdated || Date.now(); // Or allow specific date from req.body

    await resource.save();
    res.json(resource);
  } catch (err) {
    console.error('Error updating resource:', err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Resource not found' });
    }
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

// @desc    Delete a resource
// @route   DELETE /api/resources/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ msg: 'Resource not found' });
    }

    // Updated to use deleteOne() instead of remove() which is deprecated
    await Resource.deleteOne({ _id: req.params.id });
    res.json({ msg: 'Resource removed' });
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Resource not found' });
    }
    res.status(500).send('Server Error');
  }
});

module.exports = router;
