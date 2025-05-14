require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const KnowledgeArticle = require('../models/KnowledgeArticle');
const EmailTemplate = require('../models/EmailTemplate');
const User = require('../models/User');

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI , {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    console.log('Connected to MongoDB');
    seedData();
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

const seedData = async () => {
  try {
    // First, find an admin user to associate with the records
    const adminUser = await User.findOne({ role: 'admin' });
    
    if (!adminUser) {
      console.error('No admin user found. Please run createAdmin.js first.');
      process.exit(1);
    }

    // Clear existing data
    await KnowledgeArticle.deleteMany({});
    await EmailTemplate.deleteMany({});
    
    console.log('Existing knowledge articles and email templates cleared');

    // Create knowledge articles
    const knowledgeArticles = [
      {
        title: 'How to Create an Effective Problem Description',
        content: `<h2>Writing Effective Problem Descriptions</h2>
        <p>A well-written problem description helps others understand and solve your issue more efficiently. Follow these guidelines to create an effective problem description:</p>
        
        <h3>1. Be Specific and Clear</h3>
        <p>Start with a clear, concise title that summarizes the problem. In the description, explain what happened, what you expected to happen, and provide any relevant error messages.</p>
        
        <h3>2. Include Reproducible Steps</h3>
        <p>List the exact steps to reproduce the issue:</p>
        <ol>
          <li>Step 1: Log in to the system</li>
          <li>Step 2: Navigate to specific page</li>
          <li>Step 3: Click on specific button</li>
          <li>Step 4: Observe the error</li>
        </ol>
        
        <h3>3. Provide Context</h3>
        <p>Include information about your environment:</p>
        <ul>
          <li>Operating system and version</li>
          <li>Browser type and version (if applicable)</li>
          <li>Software version or configuration</li>
          <li>Any recent changes that might be relevant</li>
        </ul>
        
        <h3>4. Add Visual Support</h3>
        <p>When possible, include screenshots, logs, or code snippets that demonstrate the issue. Visual evidence can significantly speed up the problem-solving process.</p>
        
        <h3>5. Be Constructive</h3>
        <p>Focus on facts rather than frustrations. A neutral, technical description helps others concentrate on solutions rather than emotions.</p>
        
        <h3>Example of a Good Problem Description</h3>
        <blockquote>
          <p><strong>Title:</strong> Unable to submit form on Chrome browser</p>
          <p><strong>Description:</strong> When attempting to submit the contact form on the website, the submission button becomes unresponsive. This happens consistently on Chrome v109.0.5414.75 on Windows 10, but works as expected on Firefox. No JavaScript errors appear in the console. This started happening after the form validation updates pushed on January 15, 2023.</p>
          <p><strong>Steps to reproduce:</strong></p>
          <ol>
            <li>Go to www.example.com/contact</li>
            <li>Fill out all required fields</li>
            <li>Click on the "Submit" button</li>
          </ol>
          <p><strong>Expected:</strong> Form submits and confirmation page appears</p>
          <p><strong>Actual:</strong> Button appears to click but no submission occurs and no error message appears</p>
        </blockquote>`,
        category: 'Documentation',
        subcategory: 'Problem Reporting',
        tags: ['documentation', 'problem-solving', 'guidelines', 'best-practices'],
        author: adminUser._id,
        status: 'published',
        views: 42,
        isPublic: true
      },
      {
        title: 'Troubleshooting Common API Integration Issues',
        content: `<h2>Common API Integration Issues and Solutions</h2>
        
        <p>When working with APIs, developers often encounter similar challenges. This guide covers the most common issues and their solutions.</p>
        
        <h3>Authentication Problems</h3>
        <p>Authentication errors are among the most frequent API issues:</p>
        <ul>
          <li><strong>401 Unauthorized errors</strong> - Check if your API key or token is valid and not expired</li>
          <li><strong>403 Forbidden errors</strong> - Verify that your account has the necessary permissions for the requested operation</li>
        </ul>
        
        <h4>Solution:</h4>
        <pre><code>// Example of proper API authentication with headers
fetch('https://api.example.com/data', {
  headers: {
    'Authorization': 'Bearer ' + apiToken,
    'Content-Type': 'application/json'
  }
})</code></pre>
        
        <h3>Rate Limiting</h3>
        <p>Many APIs impose rate limits to prevent abuse:</p>
        <ul>
          <li>Implement exponential backoff for retries</li>
          <li>Cache responses when appropriate</li>
          <li>Batch requests when possible</li>
        </ul>
        
        <h4>Solution:</h4>
        <pre><code>// Implementing simple exponential backoff
async function fetchWithRetry(url, options, retries = 3, backoff = 300) {
  try {
    return await fetch(url, options);
  } catch (err) {
    if (retries <= 0) throw err;
    
    await new Promise(resolve => setTimeout(resolve, backoff));
    return fetchWithRetry(url, options, retries - 1, backoff * 2);
  }
}</code></pre>
        
        <h3>Data Format Issues</h3>
        <p>Mismatched data formats often cause integration problems:</p>
        <ul>
          <li>Always validate request bodies against API documentation</li>
          <li>Check content-type headers</li>
          <li>Handle date formats appropriately (ISO 8601 is standard for many APIs)</li>
        </ul>
        
        <h3>Common HTTP Status Codes</h3>
        <table>
          <tr>
            <th>Code</th>
            <th>Meaning</th>
            <th>Action</th>
          </tr>
          <tr>
            <td>200</td>
            <td>OK</td>
            <td>Request successful</td>
          </tr>
          <tr>
            <td>400</td>
            <td>Bad Request</td>
            <td>Check request parameters and format</td>
          </tr>
          <tr>
            <td>401</td>
            <td>Unauthorized</td>
            <td>Check authentication credentials</td>
          </tr>
          <tr>
            <td>403</td>
            <td>Forbidden</td>
            <td>Check authorization/permissions</td>
          </tr>
          <tr>
            <td>404</td>
            <td>Not Found</td>
            <td>Verify endpoint URL and resource ID</td>
          </tr>
          <tr>
            <td>429</td>
            <td>Too Many Requests</td>
            <td>Implement rate limiting handling</td>
          </tr>
          <tr>
            <td>500</td>
            <td>Internal Server Error</td>
            <td>Server issue - check logs or contact API provider</td>
          </tr>
        </table>`,
        category: 'Technology',
        subcategory: 'API Integration',
        tags: ['api', 'integration', 'troubleshooting', 'web-development'],
        author: adminUser._id,
        status: 'published',
        views: 78,
        isPublic: true
      }
    ];
    
    // Insert knowledge articles
    await KnowledgeArticle.insertMany(knowledgeArticles);
    console.log(`${knowledgeArticles.length} knowledge articles added`);

    // Create email templates
    const emailTemplates = [
      {
        name: 'Welcome Email',
        subject: 'Welcome to Problem Solutions!',
        content: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4a6ee0;">Welcome to Problem Solutions!</h2>
          
          <p>Dear {{userName}},</p>
          
          <p>Thank you for joining our platform! We're excited to have you as part of our community of problem solvers and knowledge seekers.</p>
          
          <p>With your new account, you can:</p>
          <ul>
            <li>Post problems you're facing and get help from experts</li>
            <li>Share your expertise by contributing solutions</li>
            <li>Access our extensive knowledge base</li>
            <li>Download helpful resources and tools</li>
          </ul>
          
          <p>To get started, we recommend:</p>
          <ol>
            <li>Complete your profile information</li>
            <li>Browse existing problems and solutions</li>
            <li>Check out our knowledge base articles</li>
          </ol>
          
          <p>If you have any questions, feel free to contact our support team at support@problemsolutions.com.</p>
          
          <p>Happy problem solving!</p>
          
          <p>Best regards,<br>The Problem Solutions Team</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated message. Please do not reply directly to this email.</p>
          </div>
        </div>`,
        category: 'Autre',
        variables: ['userName'],
        createdBy: adminUser._id,
        isDefault: true
      },
      {
        name: 'Problem Solved Notification',
        subject: 'Your Problem Has Been Marked as Solved',
        content: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #4caf50;">Problem Marked as Solved!</h2>
          
          <p>Hello {{userName}},</p>
          
          <p>Great news! Your problem titled "<strong>{{problemTitle}}</strong>" has been marked as solved.</p>
          
          <p>The solution that worked for you has been highlighted for other users who might face similar issues. Sharing successful solutions helps our entire community!</p>
          
          <p>Problem Details:</p>
          <ul>
            <li><strong>Problem ID:</strong> {{problemId}}</li>
            <li><strong>Category:</strong> {{category}}</li>
            <li><strong>Date Solved:</strong> {{dateSolved}}</li>
          </ul>
          
          <p>You can view the solved problem and its solution at any time by visiting:</p>
          <p><a href="{{problemUrl}}" style="color: #4a6ee0;">{{problemUrl}}</a></p>
          
          <p>Thank you for being an active member of our community!</p>
          
          <p>Best regards,<br>The Problem Solutions Team</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated message. Please do not reply directly to this email.</p>
          </div>
        </div>`,
        category: 'Autre',
        variables: ['userName', 'problemTitle', 'problemId', 'category', 'dateSolved', 'problemUrl'],
        createdBy: adminUser._id,
        isDefault: true
      },
      {
        name: 'New Solution Notification',
        subject: 'New Solution Posted to Your Problem',
        content: `<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #ff9800;">New Solution Posted!</h2>
          
          <p>Hello {{userName}},</p>
          
          <p>Good news! A new solution has been posted to your problem titled "<strong>{{problemTitle}}</strong>".</p>
          
          <p>Solution provided by: <strong>{{solutionAuthor}}</strong></p>
          
          <p>To review this solution and mark it as accepted if it resolves your issue, please visit:</p>
          <p><a href="{{problemUrl}}" style="color: #4a6ee0;">{{problemUrl}}</a></p>
          
          <p>Remember, marking helpful solutions as accepted helps other users find reliable answers to similar problems.</p>
          
          <p>Best regards,<br>The Problem Solutions Team</p>
          
          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee; font-size: 12px; color: #666;">
            <p>This is an automated message. Please do not reply directly to this email.</p>
            <p>If you wish to stop receiving these notifications, you can update your email preferences in your account settings.</p>
          </div>
        </div>`,
        category: 'Autre',
        variables: ['userName', 'problemTitle', 'solutionAuthor', 'problemUrl'],
        createdBy: adminUser._id,
        isDefault: true
      }
    ];
    
    // Insert email templates
    await EmailTemplate.insertMany(emailTemplates);
    console.log(`${emailTemplates.length} email templates added`);

    console.log('Seed data inserted successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}; 