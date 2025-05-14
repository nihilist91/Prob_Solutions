const express = require('express');
const router = express.Router();
const Problem = require('../models/Problem');
const Solution = require('../models/Solution');
const User = require('../models/User');
const Analytics = require('../models/Analytics');
const { protect, authorize } = require('../middleware/authMiddleware');

// @route   GET /api/analytics/dashboard
// @desc    Get dashboard analytics
// @access  Private
router.get('/dashboard', protect, async (req, res) => {
  try {
    // Most viewed problems (last 30 days)
    const mostViewedProblems = await Analytics.aggregate([
      { 
        $match: { 
          lastViewed: { 
            $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) 
          }
        }
      },
      {
        $group: {
          _id: '$problem',
          totalViews: { $sum: '$views' },
          uniqueViewers: { $addToSet: '$uniqueViewers' },
          lastViewed: { $max: '$lastViewed' }
        }
      },
      { $sort: { totalViews: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: 'problems',
          localField: '_id',
          foreignField: '_id',
          as: 'problemDetails'
        }
      },
      {
        $unwind: '$problemDetails'
      },
      {
        $project: {
          _id: 1,
          totalViews: 1,
          uniqueViewCount: { $size: '$uniqueViewers' },
          lastViewed: 1,
          title: '$problemDetails.title',
          category: '$problemDetails.category',
          status: '$problemDetails.status'
        }
      }
    ]);

    // Recently active problems
    const recentlyActiveProblems = await Problem.find()
      .sort({ updatedAt: -1 })
      .limit(5)
      .populate('user', 'username')
      .select('title category status createdAt updatedAt');

    // Problem categories distribution
    const categoryDistribution = await Problem.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Solution statistics
    const solutionStats = await Solution.aggregate([
      {
        $group: {
          _id: null,
          totalSolutions: { $sum: 1 },
          acceptedSolutions: {
            $sum: { $cond: [{ $eq: ['$isAccepted', true] }, 1, 0] }
          }
        }
      }
    ]);

    // User activity (new users and active users)
    const userStats = {
      total: await User.countDocuments(),
      newLastMonth: await User.countDocuments({
        createdAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
      })
    };

    // Problem status distribution
    const statusDistribution = await Problem.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        mostViewedProblems,
        recentlyActiveProblems,
        categoryDistribution,
        solutionStats: solutionStats[0] || { totalSolutions: 0, acceptedSolutions: 0 },
        userStats,
        statusDistribution
      }
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error retrieving dashboard analytics'
    });
  }
});

// @route   POST /api/analytics/track-view/:id
// @desc    Track a problem view
// @access  Public
router.post('/track-view/:id', async (req, res) => {
  try {
    const problemId = req.params.id;
    const userId = req.body.userId || null;

    // Verify the problem exists
    const problem = await Problem.findById(problemId);
    if (!problem) {
      return res.status(404).json({
        success: false,
        message: 'Problem not found'
      });
    }

    // Find or create analytics record for today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let analytics = await Analytics.findOne({
      problem: problemId,
      createdAt: { $gte: today }
    });

    if (!analytics) {
      analytics = new Analytics({
        problem: problemId,
        views: 0,
        uniqueViewers: []
      });
    }

    // Increment views
    analytics.views += 1;
    analytics.lastViewed = Date.now();

    // Add unique viewer if user is logged in and not already counted
    if (userId && !analytics.uniqueViewers.includes(userId)) {
      analytics.uniqueViewers.push(userId);
    }

    await analytics.save();

    res.json({
      success: true,
      message: 'View tracked successfully'
    });
  } catch (error) {
    console.error('Track view error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error tracking view'
    });
  }
});

// @route   GET /api/analytics/problem/:id
// @desc    Get analytics for a specific problem
// @access  Private
router.get('/problem/:id', protect, async (req, res) => {
  try {
    const problemId = req.params.id;

    // Get daily view counts for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyViews = await Analytics.aggregate([
      {
        $match: {
          problem: mongoose.Types.ObjectId(problemId),
          createdAt: { $gte: thirtyDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          views: { $sum: '$views' },
          uniqueViewers: { $addToSet: '$uniqueViewers' }
        }
      },
      {
        $project: {
          _id: 0,
          date: {
            $dateFromParts: {
              year: '$_id.year',
              month: '$_id.month',
              day: '$_id.day'
            }
          },
          views: 1,
          uniqueViewers: { $size: '$uniqueViewers' }
        }
      },
      { $sort: { date: 1 } }
    ]);

    // Get total views
    const totalViews = await Analytics.aggregate([
      {
        $match: {
          problem: mongoose.Types.ObjectId(problemId)
        }
      },
      {
        $group: {
          _id: null,
          views: { $sum: '$views' },
          uniqueViewers: { $addToSet: '$uniqueViewers' }
        }
      },
      {
        $project: {
          _id: 0,
          views: 1,
          uniqueViewers: { $size: '$uniqueViewers' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        dailyViews,
        totalStats: totalViews[0] || { views: 0, uniqueViewers: 0 }
      }
    });
  } catch (error) {
    console.error('Problem analytics error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error retrieving problem analytics'
    });
  }
});

module.exports = router; 