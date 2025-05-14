const mongoose = require('mongoose');
const Category = require('../models/Category');
require('dotenv').config();

// Initial categories to seed
const initialCategories = [
  'Technology',
  'Science',
  'Mathematics',
  'Programming',
  'Business',
  'Computer Science',
  'Electronics',
  'Networking',
  'Mobile Development',
  'Web Development',
  'Data Science',
  'Artificial Intelligence',
  'Other'
];

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/problem-solutions', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log('Connected to MongoDB');

    try {
      // Check existing categories
      const existingCategories = await Category.find();
      console.log(`Found ${existingCategories.length} existing categories`);

      // Get categories that don't exist yet
      const existingNames = new Set(existingCategories.map(cat => cat.name.toLowerCase()));
      const categoriesToAdd = initialCategories.filter(
        cat => !existingNames.has(cat.toLowerCase())
      );

      if (categoriesToAdd.length === 0) {
        console.log('All categories already exist, no need to seed');
      } else {
        // Create documents for new categories
        const categoryDocs = categoriesToAdd.map(name => ({
          name,
          problemCount: 0
        }));

        // Insert new categories
        const result = await Category.insertMany(categoryDocs);
        console.log(`Successfully added ${result.length} new categories`);
      }
    } catch (error) {
      console.error('Error seeding categories:', error);
    } finally {
      mongoose.disconnect();
      console.log('Disconnected from MongoDB');
    }
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB', err);
  }); 