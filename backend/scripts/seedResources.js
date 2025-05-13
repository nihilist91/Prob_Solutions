require('dotenv').config();
const mongoose = require('mongoose');
const Resource = require('../models/Resource');

// Demo data from ResourcesPage.jsx
const demoData = [
  // Web Browsers Category
  { 
    name: "Chrome 64-bit", 
    description: "Google Chrome browser for 64-bit systems", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["browser", "64-bit"],
    size: "85 MB",
    category: "browsers",
    type: "application",
    lastUpdated: new Date("2025-03-15")
  },
  { 
    name: "Chrome 32-bit", 
    description: "Google Chrome browser for 32-bit systems", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["browser", "32-bit"],
    size: "75 MB",
    category: "browsers",
    type: "application",
    lastUpdated: new Date("2025-03-15")
  },
  { 
    name: "Firefox v52 64-bit", 
    description: "Mozilla Firefox version 52 for 64-bit systems", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["browser", "64-bit"],
    size: "50 MB",
    category: "browsers",
    type: "application",
    lastUpdated: new Date("2024-11-10")
  },
  { 
    name: "Firefox v52 32-bit", 
    description: "Mozilla Firefox version 52 for 32-bit systems", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["browser", "32-bit"],
    size: "45 MB",
    category: "browsers",
    type: "application",
    lastUpdated: new Date("2024-11-10")
  },
  
  // Development Tools Category
  { 
    name: "Java JDK 8 64-bit", 
    description: "Java Development Kit version 8 for 64-bit systems", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["development", "64-bit", "java"],
    size: "180 MB",
    category: "development",
    type: "application",
    lastUpdated: new Date("2024-09-20")
  },
  { 
    name: "Java JDK 8 32-bit", 
    description: "Java Development Kit version 8 for 32-bit systems", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["development", "32-bit", "java"],
    size: "170 MB",
    category: "development",
    type: "application",
    lastUpdated: new Date("2024-09-20")
  },
  { 
    name: "PXPCE Installation Package", 
    description: "Local package for Tresorie of Kingdom of Morocco", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["government", "morocco", "tool"],
    size: "125 MB",
    category: "development",
    type: "application",
    lastUpdated: new Date("2025-04-02")
  },
  
  // Installation Guides Category
  { 
    name: "PXPCE Installation Guide", 
    description: "Step-by-step guide for installing PXPCE for Tresorie of Kingdom of Morocco", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["guide", "morocco", "government", "pdf"],
    size: "2.5 MB",
    category: "guides",
    type: "guide",
    lastUpdated: new Date("2025-04-05")
  },
  { 
    name: "Outlook 2007 Configuration", 
    description: "How to set up and configure Microsoft Outlook 2007 accounts", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["guide", "email", "microsoft", "outlook", "pdf"],
    size: "1.8 MB",
    category: "guides",
    type: "guide",
    lastUpdated: new Date("2024-12-10")
  },
  { 
    name: "Outlook 2010 Configuration", 
    description: "How to set up and configure Microsoft Outlook 2010 accounts", 
    link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
    tags: ["guide", "email", "microsoft", "outlook", "pdf"],
    size: "2.2 MB",
    category: "guides",
    type: "guide",
    lastUpdated: new Date("2025-01-15")
  }
];

// Connect to MongoDB
const seedDatabase = async () => {
  try {
    // ../.env file 
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('Connected to MongoDB');
    
    // Clear existing resources
    await Resource.deleteMany({});
    console.log('Cleared existing resources');
    
    // Insert demo data
    const createdResources = await Resource.insertMany(demoData);
    console.log(`Added ${createdResources.length} resources to database`);
    
    console.log('Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase(); 