import React, { useState, useEffect } from 'react';
import { 
  Typography, Box, Paper, Grid, Card, CardContent, 
  CardActions, Chip, TextField, InputAdornment,
  Accordion, AccordionSummary, AccordionDetails, Tab, Tabs,
  Container, Alert, Button
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import DownloadIcon from '@mui/icons-material/Download';
import DescriptionIcon from '@mui/icons-material/Description';
import ComputerIcon from '@mui/icons-material/Computer';
import DnsIcon from '@mui/icons-material/Dns';
import BookIcon from '@mui/icons-material/Book';
import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import SettingsIcon from '@mui/icons-material/Settings';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

// Function to fetch resources from localStorage or backend
const fetchResources = () => {
  const storedResources = localStorage.getItem('resources');
  return storedResources ? JSON.parse(storedResources) : [];
};

const ResourcesPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(0);
  
  // Check if user is admin
  const isAdmin = currentUser && currentUser.role === 'admin';

  // Categories of resources
  const categories = [
    {
      title: "Web Browsers",
      icon: <ComputerIcon />,
      resources: [
        { 
          name: "Chrome 64-bit", 
          description: "Google Chrome browser for 64-bit systems", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          tags: ["browser", "64-bit"],
          size: "85 MB",
          lastUpdated: "2025-03-15"
        },
        { 
          name: "Chrome 32-bit", 
          description: "Google Chrome browser for 32-bit systems", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          tags: ["browser", "32-bit"],
          size: "75 MB",
          lastUpdated: "2025-03-15"
        },
        { 
          name: "Firefox v52 64-bit", 
          description: "Mozilla Firefox version 52 for 64-bit systems", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          tags: ["browser", "64-bit"],
          size: "50 MB",
          lastUpdated: "2024-11-10"
        },
        { 
          name: "Firefox v52 32-bit", 
          description: "Mozilla Firefox version 52 for 32-bit systems", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          tags: ["browser", "32-bit"],
          size: "45 MB",
          lastUpdated: "2024-11-10"
        }
      ]
    },
    {
      title: "Development Tools",
      icon: <DnsIcon />,
      resources: [
        { 
          name: "Java JDK 8 64-bit", 
          description: "Java Development Kit version 8 for 64-bit systems", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          tags: ["development", "64-bit", "java"],
          size: "180 MB",
          lastUpdated: "2024-09-20"
        },
        { 
          name: "Java JDK 8 32-bit", 
          description: "Java Development Kit version 8 for 32-bit systems", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          tags: ["development", "32-bit", "java"],
          size: "170 MB",
          lastUpdated: "2024-09-20"
        },
        { 
          name: "PXPCE Installation Package", 
          description: "Local package for Tresorie of Kingdom of Morocco", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          tags: ["government", "morocco", "tool"],
          size: "125 MB",
          lastUpdated: "2025-04-02"
        }
      ]
    },
    {
      title: "Installation Guides",
      icon: <BookIcon />,
      resources: [
        { 
          name: "PXPCE Installation Guide", 
          description: "Step-by-step guide for installing PXPCE for Tresorie of Kingdom of Morocco", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          type: "guide",
          tags: ["guide", "morocco", "government", "pdf"],
          size: "2.5 MB",
          lastUpdated: "2025-04-05"
        },
        { 
          name: "Outlook 2007 Configuration", 
          description: "How to set up and configure Microsoft Outlook 2007 accounts", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          type: "guide",
          tags: ["guide", "email", "microsoft", "outlook", "pdf"],
          size: "1.8 MB",
          lastUpdated: "2024-12-10"
        },
        { 
          name: "Outlook 2010 Configuration", 
          description: "How to set up and configure Microsoft Outlook 2010 accounts", 
          link: "https://onedrive.live.com/download?cid=YOUR_CID&resid=YOUR_RESID&authkey=YOUR_AUTHKEY",
          type: "guide",
          tags: ["guide", "email", "microsoft", "outlook", "pdf"],
          size: "2.2 MB",
          lastUpdated: "2025-01-15"
        }
      ]
    }
  ];

  // Function to handle search filtering
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value.toLowerCase());
  };

  // Function to handle category tab change
  const handleCategoryChange = (event, newValue) => {
    setSelectedCategory(newValue);
  };

  // Filter resources based on search term
  const filteredCategories = categories.map(category => {
    return {
      ...category,
      resources: category.resources.filter(resource => 
        resource.name.toLowerCase().includes(searchTerm) || 
        resource.description.toLowerCase().includes(searchTerm) ||
        resource.tags.some(tag => tag.toLowerCase().includes(searchTerm))
      )
    };
  });

  // Get user-added resources from localStorage
  const userResources = fetchResources();
  
  // Filter user resources based on search term
  const filteredUserResources = userResources.filter(resource =>
    resource.name.toLowerCase().includes(searchTerm) ||
    resource.description.toLowerCase().includes(searchTerm) ||
    (Array.isArray(resource.tags) && resource.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
  );

  // Group user resources by category
  const userResourcesByCategory = {};
  filteredUserResources.forEach(resource => {
    if (!userResourcesByCategory[resource.category]) {
      userResourcesByCategory[resource.category] = [];
    }
    userResourcesByCategory[resource.category].push(resource);
  });

  // Get the currently selected category or show all if "All" is selected
  let currentView = selectedCategory === 0 
    ? filteredCategories 
    : [filteredCategories[selectedCategory - 1]].filter(cat => cat && cat.resources.length > 0);
    
  // Add user resources to current view if they match the selected category
  if (Object.keys(userResourcesByCategory).length > 0) {
    currentView = currentView.map(category => {
      const categoryId = category.title === "Web Browsers" ? "browsers" :
                        category.title === "Development Tools" ? "development" :
                        category.title === "Installation Guides" ? "guides" : null;
                        
      if (categoryId && userResourcesByCategory[categoryId]) {
        return {
          ...category,
          resources: [
            ...category.resources,
            ...userResourcesByCategory[categoryId].map(res => ({
              ...res,
              tags: Array.isArray(res.tags) ? res.tags : [res.tags]
            }))
          ]
        };
      }
      return category;
    });
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Resources & Downloads
        </Typography>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="body1" color="text.secondary">
            This page provides access to various tools, applications, and guides used by our team. 
            Click on the download links to access resources stored on our OneDrive repository.
          </Typography>
          
          {isAdmin && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<AdminPanelSettingsIcon />}
              onClick={() => navigate('/resources/admin')}
              sx={{ ml: 2 }}
            >
              Manage Resources
            </Button>
          )}
        </Box>
        
        <Alert severity="info" sx={{ mb: 4 }}>
          All downloads are available exclusively for team members. Please do not share these links with external parties.
        </Alert>
        
        <Box sx={{ mb: 4 }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Search for resources, tools, or guides..."
            value={searchTerm}
            onChange={handleSearchChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        
        <Box sx={{ width: '100%', mb: 4 }}>
          <Tabs
            value={selectedCategory}
            onChange={handleCategoryChange}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="resource categories"
          >
            <Tab label="All Categories" />
            {categories.map((category, index) => (
              <Tab key={index} label={category.title} icon={category.icon} iconPosition="start" />
            ))}
          </Tabs>
        </Box>
        
        {currentView.length === 0 ? (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6">No resources found matching your search criteria</Typography>
          </Box>
        ) : (
          currentView.map((category, categoryIndex) => (
            category.resources.length > 0 && (
              <Box key={categoryIndex} sx={{ mb: 4 }}>
                <Accordion defaultExpanded>
                  <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls={`panel-${categoryIndex}-content`}
                    id={`panel-${categoryIndex}-header`}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Box sx={{ mr: 2 }}>{category.icon}</Box>
                      <Typography variant="h6">{category.title}</Typography>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={3}>
                      {category.resources.map((resource, resourceIndex) => (
                        <Grid item xs={12} md={6} key={resourceIndex}>
                          <Card>
                            <CardContent>
                              <Typography variant="h6" component="h3" gutterBottom>
                                {resource.name}
                              </Typography>
                              
                              <Typography variant="body2" color="text.secondary" paragraph>
                                {resource.description}
                              </Typography>
                              
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                                <Typography variant="caption" display="block">
                                  Size: {resource.size}
                                </Typography>
                                <Typography variant="caption" display="block">
                                  Updated: {resource.lastUpdated}
                                </Typography>
                              </Box>
                              
                              <Box sx={{ mb: 2 }}>
                                {resource.tags.map((tag, tagIndex) => (
                                  <Chip
                                    key={tagIndex}
                                    label={tag}
                                    size="small"
                                    sx={{ mr: 0.5, mb: 0.5 }}
                                    onClick={() => setSearchTerm(tag)}
                                  />
                                ))}
                              </Box>
                            </CardContent>
                            <CardActions>
                              <Button 
                                startIcon={resource.type === 'guide' ? <DescriptionIcon /> : <DownloadIcon />}
                                component="a"
                                href={resource.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                variant="contained"
                                color={resource.type === 'guide' ? "secondary" : "primary"}
                                fullWidth
                              >
                                {resource.type === 'guide' ? "Open Guide" : "Download"}
                              </Button>
                            </CardActions>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                  </AccordionDetails>
                </Accordion>
              </Box>
            )
          ))
        )}
      </Box>
    </Container>
  );
};

export default ResourcesPage;
