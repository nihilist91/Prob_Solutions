const mongoose = require('mongoose');

const AnalyticsSchema = new mongoose.Schema({
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  views: {
    type: Number,
    default: 0
  },
  uniqueViewers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  lastViewed: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create compound index for faster querying
AnalyticsSchema.index({ problem: 1, createdAt: 1 });

module.exports = mongoose.model('Analytics', AnalyticsSchema); 