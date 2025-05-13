const mongoose = require('mongoose');

const ProblemSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    trim: true
  },
  images: [{
    type: String, // Store image paths
    trim: true
  }],
  imageUrls: [{
    type: String, // Store image URLs from external services
    trim: true
  }],
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Technology', 'Science', 'Mathematics', 'Programming', 'Business', 'Other']
  },
  tags: [{
    type: String,
    trim: true
  }],
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  solutions: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Solution'
  }],
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['Open', 'Solved', 'Closed'],
    default: 'Open'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for solution count
ProblemSchema.virtual('solutionCount').get(function() {
  return this.solutions && Array.isArray(this.solutions) ? this.solutions.length : 0;
});

// Index for search functionality
ProblemSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Problem', ProblemSchema);