const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a category name'],
    unique: true,
    trim: true,
    maxlength: [50, 'Category name cannot be more than 50 characters']
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  problemCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Create index for faster searches
CategorySchema.index({ name: 'text' });

module.exports = mongoose.model('Category', CategorySchema); 