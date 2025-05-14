const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const EmailTemplate = require('../models/EmailTemplate');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/email-templates
// @desc    Get all email templates
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const templates = await EmailTemplate.find()
      .populate('createdBy', 'username email')
      .sort({ updatedAt: -1 });
    
    res.json({ success: true, templates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/email-templates/:id
// @desc    Get a single email template by ID
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const template = await EmailTemplate.findById(req.params.id)
      .populate('createdBy', 'username email');
    
    if (!template) {
      return res.status(404).json({ success: false, message: 'Modèle non trouvé' });
    }
    
    res.json({ success: true, template });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/email-templates
// @desc    Create a new email template
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { name, subject, content, category, variables, isDefault } = req.body;
    
    const template = new EmailTemplate({
      name,
      subject,
      content,
      category,
      variables: variables || [],
      createdBy: req.user.id,
      isDefault: isDefault || false
    });
    
    await template.save();
    
    res.status(201).json({ 
      success: true, 
      message: 'Modèle créé avec succès',
      template 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/email-templates/:id
// @desc    Update an email template
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const { name, subject, content, category, variables, isDefault } = req.body;
    
    // Check if template exists
    let template = await EmailTemplate.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({ success: false, message: 'Modèle non trouvé' });
    }
    
    // Check if user is the creator or an admin
    if (template.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Vous n\'êtes pas autorisé à modifier ce modèle' 
      });
    }
    
    // Update template
    template = await EmailTemplate.findByIdAndUpdate(
      req.params.id,
      {
        name,
        subject,
        content,
        category,
        variables: variables || template.variables,
        isDefault: isDefault !== undefined ? isDefault : template.isDefault,
        updatedAt: Date.now()
      },
      { new: true, runValidators: true }
    );
    
    res.json({ 
      success: true, 
      message: 'Modèle mis à jour avec succès',
      template 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/email-templates/:id
// @desc    Delete an email template
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const template = await EmailTemplate.findById(req.params.id);
    
    if (!template) {
      return res.status(404).json({ success: false, message: 'Modèle non trouvé' });
    }
    
    // Check if user is the creator or an admin
    if (template.createdBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ 
        success: false, 
        message: 'Vous n\'êtes pas autorisé à supprimer ce modèle' 
      });
    }
    
    await template.remove();
    
    res.json({ 
      success: true, 
      message: 'Modèle supprimé avec succès' 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/email-templates/category/:category
// @desc    Get templates by category
// @access  Private
router.get('/category/:category', protect, async (req, res) => {
  try {
    const templates = await EmailTemplate.find({ category: req.params.category })
      .populate('createdBy', 'username email')
      .sort({ updatedAt: -1 });
    
    res.json({ success: true, templates });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router; 