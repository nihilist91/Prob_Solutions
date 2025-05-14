import React, { useState, useEffect } from 'react';
import { 
  Box, Container, Typography, Grid, Paper, Divider, Chip, Button,
  List, ListItem, ListItemText, ListItemIcon, CircularProgress,
  Alert, TextField, InputAdornment, Breadcrumbs, Link, Card,
  CardContent, useTheme, alpha, Pagination, Stack, Tab, Tabs
} from '@mui/material';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import ArticleIcon from '@mui/icons-material/Article';
import CategoryIcon from '@mui/icons-material/Category';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import AddIcon from '@mui/icons-material/Add';
import VisibilityIcon from '@mui/icons-material/Visibility';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const KnowledgeBasePage = () => {
  const theme = useTheme();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // State
  const [categories, setCategories] = useState([]);
  const [articles, setArticles] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [tabValue, setTabValue] = useState(0);

  // Parse query params
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const categoryParam = params.get('category');
    const subcategoryParam = params.get('subcategory');
    const searchParam = params.get('search');
    const pageParam = params.get('page');
    
    if (categoryParam) setSelectedCategory(categoryParam);
    if (subcategoryParam) setSelectedSubcategory(subcategoryParam);
    if (searchParam) setSearchQuery(searchParam);
    if (pageParam) setPage(parseInt(pageParam) || 1);
  }, [location.search]);

  // Load categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('/api/knowledge/categories');
        if (response.data.success) {
          setCategories(response.data.data);
        }
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories');
      }
    };
    
    fetchCategories();
  }, []);

  // Load articles based on filters
  useEffect(() => {
    const fetchArticles = async () => {
      setIsLoading(true);
      setError(null);
      
      try {
        // Build query params
        const params = new URLSearchParams();
        
        if (selectedCategory) params.append('category', selectedCategory);
        if (selectedSubcategory) params.append('subcategory', selectedSubcategory);
        if (searchQuery.trim()) params.append('search', searchQuery.trim());
        params.append('page', page);
        params.append('limit', 10);
        
        // Make API request
        const response = await axios.get(`/api/knowledge?${params.toString()}`);
        
        if (response.data.success) {
          setArticles(response.data.data);
          setTotalPages(response.data.pagination.pages);
        } else {
          setError('Failed to load articles');
        }
      } catch (err) {
        console.error('Error fetching articles:', err);
        setError('Failed to load articles');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchArticles();
  }, [selectedCategory, selectedSubcategory, searchQuery, page]);

  // Handle category selection
  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setSelectedSubcategory(null);
    setPage(1);
    
    // Update URL
    const params = new URLSearchParams();
    params.append('category', category);
    navigate(`/knowledge-base?${params.toString()}`);
  };

  // Handle subcategory selection
  const handleSubcategoryClick = (subcategory) => {
    setSelectedSubcategory(subcategory);
    setPage(1);
    
    // Update URL
    const params = new URLSearchParams();
    if (selectedCategory) params.append('category', selectedCategory);
    params.append('subcategory', subcategory);
    navigate(`/knowledge-base?${params.toString()}`);
  };

  // Handle search
  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    
    // Update URL
    const params = new URLSearchParams();
    if (selectedCategory) params.append('category', selectedCategory);
    if (selectedSubcategory) params.append('subcategory', selectedSubcategory);
    if (searchQuery.trim()) params.append('search', searchQuery.trim());
    navigate(`/knowledge-base?${params.toString()}`);
  };

  // Handle page change
  const handlePageChange = (event, value) => {
    setPage(value);
    
    // Update URL
    const params = new URLSearchParams();
    if (selectedCategory) params.append('category', selectedCategory);
    if (selectedSubcategory) params.append('subcategory', selectedSubcategory);
    if (searchQuery.trim()) params.append('search', searchQuery.trim());
    params.append('page', value);
    navigate(`/knowledge-base?${params.toString()}`);
  };

  // Handle tab change
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 8 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="700" gutterBottom>
          Knowledge Base
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          Find answers, guides, and best practices for common issues
        </Typography>
        
        {/* Breadcrumbs */}
        <Breadcrumbs 
          separator={<NavigateNextIcon fontSize="small" />} 
          aria-label="breadcrumb"
          sx={{ mt: 2 }}
        >
          <Link component={RouterLink} to="/" color="inherit">
            Home
          </Link>
          <Link component={RouterLink} to="/knowledge-base" color="inherit">
            Knowledge Base
          </Link>
          {selectedCategory && (
            <Typography color="text.primary">{selectedCategory}</Typography>
          )}
          {selectedSubcategory && (
            <Typography color="text.primary">{selectedSubcategory}</Typography>
          )}
        </Breadcrumbs>
      </Box>

      {/* Search Bar */}
      <Paper 
        component="form" 
        onSubmit={handleSearch}
        elevation={0}
        sx={{ 
          p: 2, 
          mb: 4, 
          display: 'flex',
          borderRadius: 2,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
        }}
      >
        <TextField
          fullWidth
          placeholder="Search for articles, guides, and more..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          variant="outlined"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
            sx: { borderRadius: 1.5 }
          }}
        />
        <Button 
          type="submit" 
          variant="contained" 
          sx={{ ml: 2, borderRadius: 1.5, px: 3 }}
        >
          Search
        </Button>
      </Paper>

      {/* Create Article Button (for authenticated users) */}
      {isAuthenticated && (
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            component={RouterLink}
            to="/knowledge-base/create"
            sx={{ borderRadius: 1.5 }}
          >
            Create Article
          </Button>
        </Box>
      )}
      
      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs 
          value={tabValue} 
          onChange={handleTabChange}
          textColor="primary"
          indicatorColor="primary"
        >
          <Tab label="All Articles" />
          <Tab label="Browse by Category" />
          {isAuthenticated && <Tab label="My Articles" />}
        </Tabs>
      </Box>

      {/* Main Content */}
      <Grid container spacing={4}>
        {/* Categories Sidebar - Only show in Browse by Category tab */}
        {tabValue === 1 && (
          <Grid item xs={12} md={3}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 2, 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
              }}
            >
              <Typography variant="h6" fontWeight="600" sx={{ mb: 2 }}>
                Categories
              </Typography>
              <List disablePadding>
                {categories.map((category) => (
                  <React.Fragment key={category.name}>
                    <ListItem 
                      button 
                      onClick={() => handleCategoryClick(category.name)}
                      selected={selectedCategory === category.name}
                      sx={{ 
                        borderRadius: 1,
                        mb: 0.5,
                        backgroundColor: selectedCategory === category.name ? 
                          alpha(theme.palette.primary.main, 0.1) : 'transparent',
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.05)
                        }
                      }}
                    >
                      <ListItemIcon>
                        <CategoryIcon color={selectedCategory === category.name ? "primary" : "inherit"} />
                      </ListItemIcon>
                      <ListItemText 
                        primary={category.name} 
                        secondary={`${category.count} articles`}
                        primaryTypographyProps={{ 
                          fontWeight: selectedCategory === category.name ? 600 : 400
                        }}
                      />
                    </ListItem>
                    
                    {/* Show subcategories if category is selected */}
                    {selectedCategory === category.name && category.subcategories && (
                      <Box sx={{ pl: 4, pr: 2, mb: 1 }}>
                        {category.subcategories.filter(sub => sub.name).map((subcategory) => (
                          <Chip
                            key={subcategory.name}
                            label={`${subcategory.name} (${subcategory.count})`}
                            variant={selectedSubcategory === subcategory.name ? "filled" : "outlined"}
                            color={selectedSubcategory === subcategory.name ? "primary" : "default"}
                            onClick={() => handleSubcategoryClick(subcategory.name)}
                            sx={{ m: 0.5, borderRadius: 1 }}
                          />
                        ))}
                      </Box>
                    )}
                  </React.Fragment>
                ))}
              </List>
            </Paper>
          </Grid>
        )}
        
        {/* Articles List */}
        <Grid item xs={12} md={tabValue === 1 ? 9 : 12}>
          {isLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
          ) : articles.length === 0 ? (
            <Paper 
              elevation={0} 
              sx={{ 
                p: 4, 
                textAlign: 'center', 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
              }}
            >
              <Typography variant="h6">No articles found</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {searchQuery.trim() ? 
                  `No articles matching "${searchQuery}" were found.` : 
                  'No articles available in this category.'}
              </Typography>
            </Paper>
          ) : (
            <>
              {/* Article Cards */}
              <Stack spacing={3}>
                {articles.map((article) => (
                  <Card 
                    key={article._id} 
                    elevation={0}
                    component={RouterLink}
                    to={`/knowledge-base/article/${article._id}`}
                    sx={{ 
                      borderRadius: 2,
                      border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                      transition: 'transform 0.2s', 
                      '&:hover': { 
                        transform: 'translateY(-4px)',
                        boxShadow: 2
                      },
                      textDecoration: 'none'
                    }}
                  >
                    <CardContent sx={{ p: 3 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography 
                            variant="h6" 
                            component="h2" 
                            fontWeight="600" 
                            gutterBottom
                            color="text.primary"
                          >
                            {article.title}
                          </Typography>

                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                            <Chip
                              size="small"
                              icon={<CategoryIcon />}
                              label={article.category}
                              sx={{ 
                                borderRadius: 1,
                                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                color: theme.palette.primary.main
                              }}
                            />
                            
                            {article.subcategory && (
                              <Chip
                                size="small"
                                label={article.subcategory}
                                sx={{ 
                                  borderRadius: 1,
                                  backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                                  color: theme.palette.secondary.main
                                }}
                              />
                            )}
                            
                            {article.tags && article.tags.slice(0, 3).map(tag => (
                              <Chip
                                key={tag}
                                size="small"
                                label={tag}
                                sx={{ 
                                  borderRadius: 1,
                                  backgroundColor: alpha(theme.palette.grey[700], 0.1),
                                  color: theme.palette.grey[700]
                                }}
                              />
                            ))}
                            
                            {article.status === 'draft' && (
                              <Chip
                                size="small"
                                label="Draft"
                                sx={{ 
                                  borderRadius: 1,
                                  backgroundColor: alpha(theme.palette.warning.main, 0.1),
                                  color: theme.palette.warning.main
                                }}
                              />
                            )}
                          </Box>
                          
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                              maxWidth: '100%',
                              display: '-webkit-box',
                              WebkitBoxOrient: 'vertical',
                              WebkitLineClamp: 2,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          >
                            {article.content.replace(/<[^>]*>?/gm, '').substring(0, 180)}...
                          </Typography>
                        </Box>
                        
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', ml: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <VisibilityIcon fontSize="small" sx={{ mr: 0.5, color: 'text.secondary' }} />
                            <Typography variant="body2" color="text.secondary">
                              {article.views}
                            </Typography>
                          </Box>
                          <Typography variant="caption" color="text.secondary" sx={{ mt: 'auto' }}>
                            Updated: {formatDate(article.updatedAt)}
                          </Typography>
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                  <Pagination 
                    count={totalPages} 
                    page={page} 
                    onChange={handlePageChange}
                    color="primary"
                    shape="rounded"
                  />
                </Box>
              )}
            </>
          )}
        </Grid>
      </Grid>
    </Container>
  );
};

export default KnowledgeBasePage; 