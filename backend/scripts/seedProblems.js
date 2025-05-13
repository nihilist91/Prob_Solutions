const mongoose = require('mongoose');
const Problem = require('../models/Problem');
const User = require('../models/User');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI , {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Sample problems data
const sampleProblems = [
  {
    title: 'JavaScript Undefined vs Null',
    description: 'What is the difference between undefined and null in JavaScript? When should I use each one?',
    category: 'Programming',
    tags: ['JavaScript', 'Web Development', 'Basics'],
    status: 'Open'
  },
  {
    title: 'React State vs Props',
    description: 'I am new to React and struggle to understand when to use state vs. props. Can someone explain with practical examples?',
    category: 'Programming',
    tags: ['React', 'JavaScript', 'Frontend'],
    status: 'Open'
  },
  {
    title: 'MongoDB Aggregation Pipeline',
    description: 'I need help constructing a complex MongoDB aggregation pipeline for analytics tracking. Need to group records by date and perform calculations.',
    category: 'Programming',
    tags: ['MongoDB', 'Database', 'Backend'],
    status: 'Open'
  },
  {
    title: 'Docker Container Communication',
    description: 'My Docker containers cannot communicate with each other in my docker-compose setup. Need help troubleshooting network issues.',
    category: 'Technology',
    tags: ['Docker', 'DevOps', 'Networking'],
    status: 'Open'
  },
  {
    title: 'Python Memory Management',
    description: 'How does Python handle memory management under the hood? Specifically interested in garbage collection mechanisms.',
    category: 'Programming',
    tags: ['Python', 'Memory Management', 'Advanced'],
    status: 'Open'
  },
  {
    title: 'SQL Query Optimization',
    description: 'My SQL query is taking too long to execute on large datasets. Looking for strategies to optimize it without changing database structure.',
    category: 'Programming',
    tags: ['SQL', 'Database', 'Performance'],
    status: 'Open'
  }
];

// Seed function
const seedProblems = async () => {
  try {
    // Clean existing problems
    await Problem.deleteMany({});
    console.log('✓ Deleted existing problems');
    
    // Find admin user
    const admin = await User.findOne({ role: 'admin' });
    
    if (!admin) {
      console.log('No admin user found. Please make sure an admin user exists.');
      process.exit(1);
    }
    
    // Add user ID to each problem
    const problemsWithUser = sampleProblems.map(problem => ({
      ...problem,
      user: admin._id
    }));
    
    // Insert problems
    const insertedProblems = await Problem.insertMany(problemsWithUser);
    console.log(`✓ ${insertedProblems.length} problems inserted`);
    
    // Update user's problems array
    await User.findByIdAndUpdate(admin._id, {
      $push: { problems: { $each: insertedProblems.map(p => p._id) } }
    });
    console.log('✓ Updated user\'s problems array');
    
    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedProblems(); 