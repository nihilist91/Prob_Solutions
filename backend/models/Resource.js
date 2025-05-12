const mongoose = require('mongoose');

const ResourceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide a resource name'],
    trim: true,
    maxlength: [100, 'Name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide a description'],
    trim: true,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  link: {
    type: String,
    required: [true, 'Please provide a link'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    // Consider making this an enum if you have predefined categories
    // enum: ['development', 'browsers', 'guides', 'utilities', 'troubleshooting'] 
  },
  tags: [{
    type: String,
    trim: true
  }],
  type: { // e.g., 'application', 'guide', 'tool'
    type: String,
    required: [true, 'Please specify the resource type'],
    trim: true
  },
  size: { // e.g., '70 MB', '1.2 GB'
    type: String,
    trim: true
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    // required: true // Optional: make it mandatory for a user to be associated
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for searching by name or tags
ResourceSchema.index({ name: 'text', tags: 'text', category: 'text' });

module.exports = mongoose.model('Resource', ResourceSchema);
