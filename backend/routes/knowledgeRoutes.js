const express = require('express');
const router = express.Router();
const KnowledgeArticle = require('../models/KnowledgeArticle');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/knowledge
// @desc    Get all knowledge articles
// @access  Public
router.get('/', async (req, res) => {
  try {
    const filters = {};
    
    // Add status filter (only published for non-authenticated users)
    if (!req.headers.authorization) {
      filters.status = 'published';
      filters.isPublic = true;
    }
    
    // Category filter
    if (req.query.category) {
      filters.category = req.query.category;
    }
    
    // Subcategory filter
    if (req.query.subcategory) {
      filters.subcategory = req.query.subcategory;
    }
    
    // Search query
    if (req.query.search) {
      filters.$text = { $search: req.query.search };
    }
    
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    // Execute query
    const articles = await KnowledgeArticle.find(filters)
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('author', 'username email')
      .populate('updatedBy', 'username');
    
    // Get total count for pagination
    const total = await KnowledgeArticle.countDocuments(filters);
    
    res.json({
      success: true,
      count: articles.length,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit)
      },
      data: articles
    });
  } catch (error) {
    console.error('Error fetching knowledge articles:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/knowledge/categories
// @desc    Get all categories and subcategories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    // Aggregate categories and their subcategories
    const categories = await KnowledgeArticle.aggregate([
      { $match: { status: 'published', isPublic: true } },
      {
        $group: {
          _id: {
            category: '$category',
            subcategory: '$subcategory'
          },
          count: { $sum: 1 }
        }
      },
      {
        $group: {
          _id: '$_id.category',
          subcategories: {
            $push: {
              name: '$_id.subcategory',
              count: '$count'
            }
          },
          count: { $sum: '$count' }
        }
      },
      {
        $project: {
          _id: 0,
          name: '$_id',
          subcategories: 1,
          count: 1
        }
      },
      { $sort: { name: 1 } }
    ]);
    
    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   GET /api/knowledge/:id
// @desc    Get a single knowledge article
// @access  Public (published) / Private (drafts)
router.get('/:id', async (req, res) => {
  try {
    const article = await KnowledgeArticle.findById(req.params.id)
      .populate('author', 'username email')
      .populate('updatedBy', 'username')
      .populate('relatedProblems', 'title');
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    // Check if article is published or user is authenticated
    if (article.status !== 'published' && !req.headers.authorization) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: This article is not published'
      });
    }
    
    // Increment view count
    article.views += 1;
    await article.save();
    
    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Error fetching article:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   POST /api/knowledge
// @desc    Create a new knowledge article
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { title, content, category, subcategory, tags, relatedProblems, status, isPublic } = req.body;
    
    const article = await KnowledgeArticle.create({
      title,
      content,
      category,
      subcategory: subcategory || '',
      tags: tags || [],
      author: req.user.id,
      relatedProblems: relatedProblems || [],
      status: status || 'draft',
      isPublic: isPublic === false ? false : true
    });
    
    res.status(201).json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Error creating article:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   PUT /api/knowledge/:id
// @desc    Update a knowledge article
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    let article = await KnowledgeArticle.findById(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    // Check ownership or admin role
    if (article.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not authorized to update this article'
      });
    }
    
    // Update fields
    const { title, content, category, subcategory, tags, relatedProblems, status, isPublic, attachments } = req.body;
    
    const updatedData = {
      title: title || article.title,
      content: content || article.content,
      category: category || article.category,
      subcategory: subcategory !== undefined ? subcategory : article.subcategory,
      tags: tags || article.tags,
      relatedProblems: relatedProblems || article.relatedProblems,
      status: status || article.status,
      isPublic: isPublic !== undefined ? isPublic : article.isPublic,
      updatedBy: req.user.id,
      attachments: attachments || article.attachments
    };
    
    article = await KnowledgeArticle.findByIdAndUpdate(
      req.params.id,
      updatedData,
      { new: true, runValidators: true }
    ).populate('author', 'username email')
     .populate('updatedBy', 'username');
    
    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    console.error('Error updating article:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

// @route   DELETE /api/knowledge/:id
// @desc    Delete a knowledge article
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const article = await KnowledgeArticle.findById(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article not found'
      });
    }
    
    // Check ownership or admin role
    if (article.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: You are not authorized to delete this article'
      });
    }
    
    await article.remove();
    
    res.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting article:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error'
    });
  }
});

module.exports = router; 