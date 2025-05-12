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
  const { name, description, link, category, tags, type, size } = req.body;
  try {
    const newResource = new Resource({
      name,
      description,
      link,
      category,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      type,
      size,
      uploadedBy: req.user.id // Comes from protect middleware
    });

    const resource = await newResource.save();
    res.status(201).json(resource);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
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
    resource.tags = tags ? tags.split(',').map(tag => tag.trim()) : resource.tags;
    resource.type = type || resource.type;
    resource.size = size || resource.size;
    resource.lastUpdated = lastUpdated || Date.now(); // Or allow specific date from req.body

    await resource.save();
    res.json(resource);
  } catch (err) {
    console.error(err.message);
    if (err.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Resource not found' });
    }
    res.status(500).send('Server Error');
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

    await resource.remove(); // or resource.deleteOne() in newer mongoose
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
