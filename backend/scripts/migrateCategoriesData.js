/**
 * This script migrates existing problem categories to the new Category model
 * Run with: node backend/scripts/migrateCategoriesData.js
 */

const mongoose = require('mongoose');
const Problem = require('../models/Problem');
const Category = require('../models/Category');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Connect to DB
mongoose.connect(process.env.MONGODB_URI , {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

const migrateCategories = async () => {
  try {
    console.log('Starting category migration...');
    
    // Get existing problems
    const problems = await Problem.find({});
    console.log(`Found ${problems.length} problems to process`);
    
    if (problems.length === 0) {
      console.log('No problems found to migrate');
      process.exit(0);
    }
    
    // Create admin user if one exists
    const User = require('../models/User');
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.error('No admin user found in the database');
      process.exit(1);
    }
    
    console.log(`Using admin user ${adminUser.username} for category creation`);
    
    // Extract unique categories from problems
    const existingCategories = new Set();
    problems.forEach(problem => {
      if (problem.category && typeof problem.category === 'string') {
        existingCategories.add(problem.category);
      }
    });
    
    console.log(`Found ${existingCategories.size} unique categories: ${Array.from(existingCategories).join(', ')}`);
    
    // Create category documents for each unique category
    const categoryMap = {};
    
    for (const categoryName of existingCategories) {
      // Check if category already exists
      let category = await Category.findOne({ name: categoryName });
      
      if (!category) {
        // Create new category
        category = new Category({
          name: categoryName,
          description: `Category for ${categoryName} related problems`,
          createdBy: adminUser._id,
          useCount: 0, // Will increment below
        });
        
        await category.save();
        console.log(`Created new category: ${categoryName}`);
      } else {
        console.log(`Category ${categoryName} already exists`);
      }
      
      categoryMap[categoryName] = category._id;
    }
    
    // Update all problems to use the new category references
    let updatedCount = 0;
    
    for (const problem of problems) {
      if (problem.category && typeof problem.category === 'string') {
        const categoryId = categoryMap[problem.category];
        
        if (categoryId) {
          problem.category = categoryId;
          await problem.save();
          
          // Increment category use count
          await Category.findByIdAndUpdate(categoryId, { $inc: { useCount: 1 } });
          
          updatedCount++;
        }
      }
    }
    
    console.log(`Updated ${updatedCount} problems with new category references`);
    console.log('Migration completed successfully');
    
    // Exit the script
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

// Run the migration
migrateCategories(); 