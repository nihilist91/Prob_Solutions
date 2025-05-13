const mongoose = require('mongoose');

const SolutionSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Please provide a solution content'],
    trim: true
  },
  problem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Problem',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  upvotes: {
    type: Number,
    default: 0
  },
  downvotes: {
    type: Number,
    default: 0
  },
  isAccepted: {
    type: Boolean,
    default: false
  },
  attachments: [{
    type: String
  }],
  imageUrls: [{
    type: String, // Store image URLs from external services
    trim: true
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Middleware to update the problem when a solution is added
SolutionSchema.post('save', async function() {
  try {
    const Problem = mongoose.model('Problem');
    await Problem.findByIdAndUpdate(this.problem, {
      $addToSet: { solutions: this._id },
      $set: { updatedAt: Date.now() }
    });
  } catch (err) {
    console.error('Error updating problem with new solution:', err);
  }
});

// Middleware to update the user when a solution is added
SolutionSchema.post('save', async function() {
  try {
    const User = mongoose.model('User');
    await User.findByIdAndUpdate(this.user, {
      $addToSet: { solutions: this._id }
    });
  } catch (err) {
    console.error('Error updating user with new solution:', err);
  }
});

module.exports = mongoose.model('Solution', SolutionSchema);