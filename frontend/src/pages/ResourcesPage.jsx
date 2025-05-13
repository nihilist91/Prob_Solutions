import React, { useState, useEffect } from 'react';
import { 
  Typography, Box, Grid, Card, CardContent, 
  CardActions, Chip, TextField, InputAdornment,
  Tab, Tabs, Container, Alert, Button, CircularProgress,
  useTheme, alpha, CardMedia, CardActionArea, Fade, Divider
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import DownloadIcon from '@mui/icons-material/Download';
import DescriptionIcon from '@mui/icons-material/Description';
import ComputerIcon from '@mui/icons-material/Computer';
import DnsIcon from '@mui/icons-material/Dns';
import BookIcon from '@mui/icons-material/Book';
import TroubleshootIcon from '@mui/icons-material/Troubleshoot';
import SearchIcon from '@mui/icons-material/Search';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import SettingsIcon from '@mui/icons-material/Settings';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import DataSaverOnIcon from '@mui/icons-material/DataSaverOn';

// Category definitions with their icons and background images
const categoryDefinitions = {
  "browsers": { 
    title: "Web Browsers", 
    icon: <ComputerIcon />,
    image: "https://images.unsplash.com/photo-1621839673705-6617adf9e890?q=80&w=1932&auto=format&fit=crop"
  },
  "development": { 
    title: "Development Tools", 
    icon: <DnsIcon />,
    image: "https://images.unsplash.com/photo-1585079542156-2755d9c8a094?q=80&w=1974&auto=format&fit=crop"
  },
  "guides": { 
    title: "Installation Guides", 
    icon: <BookIcon />,
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=2070&auto=format&fit=crop"
  },
  "utilities": { 
    title: "Utility Software", 
    icon: <SettingsIcon />,
    image: "https://images.unsplash.com/photo-1568952433726-3896e3881c65?q=80&w=2070&auto=format&fit=crop"
  },
  "troubleshooting": { 
    title: "Troubleshooting Guides", 
    icon: <TroubleshootIcon />,
    image: "https://images.unsplash.com/photo-1581472723648-909f4851d4ae?q=80&w=2070&auto=format&fit=crop"
  }
};

const ResourcesPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);
  const theme = useTheme();
  
  // Check if user is admin
  const isAdmin = currentUser && currentUser.role === 'admin';

  // Fetch resources from the API
  useEffect(() => {
    const fetchResourcesFromAPI = async () => {
      try {
        setLoading(true);
        const response = await axios.get('/api/resources');
        setResources(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching resources:', err);
        setError('Failed to load resources. Please try again later.');
        setLoading(false);
      }
    };

    fetchResourcesFromAPI();
  }, []);

  // Group resources by category
  useEffect(() => {
    if (resources.length > 0) {
      const groupedResources = {};
      
      // Group resources by category
      resources.forEach(resource => {
        if (!groupedResources[resource.category]) {
          groupedResources[resource.category] = [];
        }
        groupedResources[resource.category].push(resource);
      });

      // Convert to categories array format
      const formattedCategories = Object.keys(groupedResources).map(categoryKey => {
        const categoryInfo = categoryDefinitions[categoryKey] || { 
          title: categoryKey.charAt(0).toUpperCase() + categoryKey.slice(1), 
          icon: <InsertDriveFileIcon />,
          image: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?q=80&w=2070&auto=format&fit=crop"
        };
        
        return {
          title: categoryInfo.title,
          icon: categoryInfo.icon,
          image: categoryInfo.image,
          resources: groupedResources[categoryKey]
        };
      });
      
      setCategories(formattedCategories);
    }
  }, [resources]);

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
        (Array.isArray(resource.tags) && resource.tags.some(tag => tag.toLowerCase().includes(searchTerm)))
      )
    };
  }).filter(category => category.resources.length > 0);

  // Get the currently selected category or show all if "All" is selected
  let currentView = selectedCategory === 0 
    ? filteredCategories 
    : [filteredCategories[selectedCategory - 1]].filter(cat => cat);

  // Loading state
  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ 
          py: 8, 
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh'
        }}>
          <CircularProgress size={60} thickness={4} />
          <Typography variant="h5" sx={{ mt: 3, fontWeight: 500 }}>
            Loading resources...
          </Typography>
        </Box>
      </Container>
    );
  }

  // Error state
  if (error) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ 
          py: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh'
        }}>
          <Alert 
            severity="error" 
            variant="filled"
            sx={{ mb: 4, width: '100%', maxWidth: 500 }}
          >
            {error}
          </Alert>
          <Button 
            variant="contained" 
            onClick={() => window.location.reload()}
            size="large"
            sx={{ borderRadius: 2, px: 3 }}
          >
            Try Again
          </Button>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mb: 8 }}>
      <Box sx={{ 
        py: 4, 
        mb: 4,
        position: 'relative',
        backgroundImage: 'linear-gradient(135deg, #6B73FF 0%, #000DFF 100%)',
        borderRadius: 4,
        boxShadow: 3,
        color: 'white',
        overflow: 'hidden',
        px: 4,
      }}>
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: 'url("https://images.unsplash.com/photo-1537432376769-00f5c2f4c8d2?q=80&w=2070&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.15,
          }}
        />
      
        <Box sx={{ position: 'relative', zIndex: 2 }}>
          <Typography variant="h3" fontWeight="700" gutterBottom>
            Resources & Downloads
          </Typography>
          
          <Box sx={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexWrap: 'wrap',
            gap: 2
          }}>
            <Typography variant="subtitle1" sx={{ maxWidth: 600, opacity: 0.9 }}>
              Access our collection of tools, applications, and guides. Everything you need for your workflow in one place.
            </Typography>
            
            {isAdmin && (
              <Button
                variant="contained"
                startIcon={<AdminPanelSettingsIcon />}
                onClick={() => navigate('/resources/admin')}
                sx={{ 
                  bgcolor: 'white', 
                  color: 'primary.main',
                  '&:hover': {
                    bgcolor: alpha('#ffffff', 0.9),
                  },
                  fontWeight: 'bold',
                  borderRadius: 2
                }}
              >
                Manage Resources
              </Button>
            )}
          </Box>
        </Box>
      </Box>
      
      <Box sx={{ 
        mb: 4, 
        p: 2, 
        borderRadius: 2,
        backgroundColor: theme.palette.background.paper,
        boxShadow: theme.shadows[1]
      }}>
        <TextField
          fullWidth
          variant="outlined"
          placeholder="Search for resources, tools, or guides..."
          value={searchTerm}
          onChange={handleSearchChange}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="primary" />
              </InputAdornment>
            ),
            sx: { borderRadius: 2, py: 0.5 }
          }}
        />
      </Box>
      
      <Box sx={{ 
        mb: 4, 
        backgroundColor: theme.palette.background.paper,
        borderRadius: 2,
        boxShadow: theme.shadows[1]
      }}>
        <Tabs 
          value={selectedCategory} 
          onChange={handleCategoryChange}
          variant="scrollable"
          scrollButtons="auto"
          sx={{ 
            px: 2,
            '& .MuiTab-root': { 
              minHeight: 64,
              fontSize: '0.95rem',
              fontWeight: 500,
              textTransform: 'none',
              transition: 'all 0.2s',
              '&:hover': {
                color: theme.palette.primary.main,
                opacity: 1,
              }
            }
          }}
          indicatorColor="primary"
        >
          <Tab 
            label="All Resources" 
            icon={<DataSaverOnIcon />}
            iconPosition="start"
          />
          {filteredCategories.map((category, index) => (
            <Tab 
              key={index} 
              label={category.title} 
              icon={category.icon} 
              iconPosition="start" 
            />
          ))}
        </Tabs>
      </Box>
      
      <Fade in={true} timeout={800}>
        <Box>
          {currentView.length === 0 ? (
            <Box sx={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              py: 8,
              bgcolor: alpha(theme.palette.primary.main, 0.05),
              borderRadius: 2
            }}>
              <SearchIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.5, mb: 2 }} />
              <Typography variant="h6" color="text.secondary">
                No resources match your search criteria
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Try a different search term or browse all categories
              </Typography>
            </Box>
          ) : (
            currentView.map((category, catIndex) => (
              <Box key={catIndex} sx={{ mb: 6 }}>
                <Box
                  sx={{ 
                    display: 'flex', 
                    alignItems: 'center',
                    mb: 3,
                    pb: 1,
                    borderBottom: `1px solid ${theme.palette.divider}`
                  }}
                >
                  <Box 
                    sx={{ 
                      mr: 1.5, 
                      p: 1.2, 
                      borderRadius: 2,
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      display: 'flex',
                      color: theme.palette.primary.main
                    }}
                  >
                    {category.icon}
                  </Box>
                  <Typography 
                    variant="h5" 
                    component="h2" 
                    fontWeight="600" 
                    color="text.primary"
                  >
                    {category.title}
                  </Typography>
                </Box>
                
                <Grid container spacing={3}>
                  {category.resources.map((resource, resIndex) => (
                    <Grid item xs={12} sm={6} md={4} key={resIndex}>
                      <Card 
                        elevation={2} 
                        sx={{ 
                          height: '100%', 
                          display: 'flex', 
                          flexDirection: 'column',
                          transition: 'transform 0.2s, box-shadow 0.2s',
                          borderRadius: 2,
                          overflow: 'hidden',
                          '&:hover': {
                            transform: 'translateY(-4px)',
                            boxShadow: theme.shadows[8],
                          }
                        }}
                      >
                        <CardMedia
                          component="div"
                          sx={{
                            height: 120,
                            bgcolor: alpha(theme.palette.primary.main, 0.7),
                            backgroundImage: `url(${category.image})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            position: 'relative'
                          }}
                        >
                          <Box 
                            sx={{ 
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              bgcolor: 'rgba(0,0,0,0.3)',
                              display: 'flex',
                              alignItems: 'flex-end',
                              p: 2
                            }}
                          >
                            {resource.type === 'guide' ? (
                              <Chip 
                                icon={<DescriptionIcon />} 
                                label="Guide" 
                                color="secondary" 
                                size="small"
                                sx={{ fontWeight: 500 }}
                              />
                            ) : (
                              <Chip 
                                icon={<InsertDriveFileIcon />} 
                                label={resource.type || "Application"} 
                                color="primary" 
                                size="small"
                                sx={{ fontWeight: 500 }}
                              />
                            )}
                          </Box>
                        </CardMedia>
                        
                        <CardContent sx={{ flexGrow: 1, pt: 2 }}>
                          <Typography 
                            gutterBottom 
                            variant="h6" 
                            component="div" 
                            sx={{ 
                              fontWeight: 600,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical'
                            }}
                          >
                            {resource.name}
                          </Typography>
                          
                          <Typography 
                            variant="body2" 
                            color="text.secondary" 
                            sx={{
                              mb: 2,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              display: '-webkit-box',
                              WebkitLineClamp: 3,
                              WebkitBoxOrient: 'vertical',
                              height: '4.5em'
                            }}
                          >
                            {resource.description}
                          </Typography>
                          
                          <Box sx={{ mb: 1 }}>
                            {Array.isArray(resource.tags) && resource.tags.map((tag, tagIndex) => (
                              <Chip 
                                key={tagIndex}
                                label={tag} 
                                size="small" 
                                variant="outlined"
                                sx={{ mr: 0.7, mb: 0.7, borderRadius: 1 }} 
                              />
                            ))}
                          </Box>
                        </CardContent>
                        
                        <Divider />
                        
                        <Box sx={{ 
                          p: 2, 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center',
                          bgcolor: alpha(theme.palette.background.default, 0.5)
                        }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <DataSaverOnIcon 
                              fontSize="small" 
                              color="action" 
                              sx={{ mr: 0.5, opacity: 0.7 }} 
                            />
                            <Typography variant="caption" color="text.secondary">
                              {resource.size || 'N/A'}
                            </Typography>
                          </Box>
                          
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <CalendarTodayIcon 
                              fontSize="small" 
                              color="action" 
                              sx={{ mr: 0.5, opacity: 0.7 }}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {resource.lastUpdated ? new Date(resource.lastUpdated).toLocaleDateString() : 'N/A'}
                            </Typography>
                          </Box>
                        </Box>
                        
                        <CardActions 
                          sx={{ 
                            p: 0, 
                            mt: 'auto', 
                            borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}` 
                          }}
                        >
                          <CardActionArea>
                            <Button 
                              fullWidth
                              startIcon={<DownloadIcon />}
                              href={resource.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              sx={{ 
                                py: 1.5, 
                                borderRadius: 0,
                                color: theme.palette.primary.main,
                                fontWeight: 600,
                                textTransform: 'none',
                                fontSize: '0.95rem'
                              }}
                            >
                              Download
                            </Button>
                          </CardActionArea>
                        </CardActions>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))
          )}
        </Box>
      </Fade>
    </Container>
  );
};

export default ResourcesPage;
