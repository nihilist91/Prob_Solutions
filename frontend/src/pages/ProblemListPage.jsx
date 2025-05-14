import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Button, Grid, Card, CardContent, 
  CardActions, Chip, Alert, Pagination, Container, 
  InputBase, IconButton, MenuItem, Select, FormControl,
  InputLabel, Divider, useTheme, alpha, Paper, Badge
} from '@mui/material';
import axios from 'axios';

// Icons
import SearchIcon from '@mui/icons-material/Search';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import FilterListIcon from '@mui/icons-material/FilterList';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import CodeIcon from '@mui/icons-material/Code';
import CalculateIcon from '@mui/icons-material/Calculate';
import DevicesIcon from '@mui/icons-material/Devices';
import ScienceIcon from '@mui/icons-material/Science';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

const ProblemListPage = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [category, setCategory] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [status, setStatus] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  
  const theme = useTheme();
  const navigate = useNavigate();
  
  // Get category icon
  const getCategoryIcon = (category) => {
    switch(category) {
      case 'Technology':
        return <DevicesIcon fontSize="small" />;
      case 'Science':
        return <ScienceIcon fontSize="small" />;
      case 'Mathematics':
        return <CalculateIcon fontSize="small" />;
      case 'Programming':
        return <CodeIcon fontSize="small" />;
      case 'Business':
        return <BusinessCenterIcon fontSize="small" />;
      default:
        return <MoreHorizIcon fontSize="small" />;
    }
  };
  
  // Get status color
  const getStatusColor = (status) => {
    switch(status) {
      case 'Open':
        return theme.palette.info.main;
      case 'Solved':
        return theme.palette.success.main;
      case 'Closed':
        return theme.palette.error.main;
      default:
        return theme.palette.grey[500];
    }
  };
  
  // Debounce search term to prevent too many API calls
  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500); // 500ms delay
    
    return () => {
      clearTimeout(timerId);
    };
  }, [searchTerm]);
  
  // Reset to page 1 when search term changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearchTerm, category, status]);
  
  useEffect(() => {
    // Real API call to fetch problems
    const fetchProblems = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/problems?page=${page}&limit=9${category ? `&category=${category}` : ''}${status ? `&status=${status}` : ''}${debouncedSearchTerm ? `&search=${debouncedSearchTerm}` : ''}`);
        setProblems(response.data.problems);
        setTotalPages(response.data.totalPages);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch problems: ' + (err.response?.data?.message || err.message));
        setLoading(false);
      }
    };
    
    fetchProblems();
  }, [page, category, status, debouncedSearchTerm]);
  
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await axios.get('/api/categories');
        setCategories(response.data);
        setLoadingCategories(false);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setLoadingCategories(false);
      }
    };
    
    fetchCategories();
  }, []);
  
  const handlePageChange = (event, value) => {
    setPage(value);
  };
  
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    // Don't set page to 1 here, it will happen when debouncedSearchTerm changes
  };
  
  const handleSearch = (e) => {
    e.preventDefault();
    // Force immediate search without waiting for debounce
    setDebouncedSearchTerm(searchTerm);
  };
  
  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };
  
  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };
  
  return (
    <>
      {/* Hero Section */}
      <Box 
        sx={{ 
          bgcolor: theme.palette.primary.main,
          color: '#ffffff',
          py: { xs: 4, md: 6 },
          mb: 5,
          borderRadius: { xs: 0, sm: '0 0 24px 24px' },
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.25)}`,
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.95)} 0%, ${alpha(theme.palette.primary.main, 0.85)} 100%)`,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Typography 
                variant="h3" 
                component="h1" 
                fontWeight="bold"
                gutterBottom
              >
                Problems
              </Typography>
              <Typography variant="h6" sx={{ mb: 2, fontWeight: 400, opacity: 0.9 }}>
                Find solutions to technical challenges or help others by solving their problems
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} sx={{ textAlign: { xs: 'left', md: 'right' } }}>
              <Button 
                variant="contained"
                color="secondary"
                size="large"
                startIcon={<AddCircleOutlineIcon />}
                onClick={() => navigate('/problems/create')}
                sx={{ 
                  fontWeight: 600,
                  borderRadius: 2,
                  textTransform: 'none',
                  bgcolor: '#ffffff',
                  color: theme.palette.primary.main,
                  px: 3,
                  '&:hover': {
                    bgcolor: alpha('#ffffff', 0.9),
                  }
                }}
              >
                Create Problem
              </Button>
            </Grid>
          </Grid>
        </Container>
      </Box>
      
      <Container maxWidth="lg">
        {/* Filters and Search */}
        <Paper 
          component="form" 
          onSubmit={handleSearch}
          sx={{ 
            p: 2, 
            mb: 4,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: 'center',
            gap: 2,
            borderRadius: 3,
            boxShadow: `0 2px 10px ${alpha(theme.palette.common.black, 0.08)}`
          }}
        >
          <Box 
            sx={{ 
              display: 'flex',
              alignItems: 'center',
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              px: 2,
              flex: 2,
              width: { xs: '100%', md: 'auto' }
            }}
          >
            <InputBase
              placeholder="Search problems..."
              value={searchTerm}
              onChange={handleSearchChange}
              sx={{ flex: 1 }}
            />
            <IconButton type="submit">
              <SearchIcon />
            </IconButton>
          </Box>
          
          <Box sx={{ display: 'flex', gap: 2, width: { xs: '100%', md: 'auto' } }}>
            <FormControl 
              sx={{ minWidth: 120, flex: 1 }}
              size="small"
            >
              <InputLabel id="category-label">Category</InputLabel>
              <Select
                labelId="category-label"
                value={category}
                label="Category"
                onChange={handleCategoryChange}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="">All Categories</MenuItem>
                {loadingCategories ? (
                  <MenuItem value="" disabled>Loading...</MenuItem>
                ) : (
                  categories.map(cat => (
                    <MenuItem key={cat._id} value={cat._id}>{cat.name}</MenuItem>
                  ))
                )}
              </Select>
            </FormControl>
            
            <FormControl 
              sx={{ minWidth: 120, flex: 1 }}
              size="small"
            >
              <InputLabel id="status-label">Status</InputLabel>
              <Select
                labelId="status-label"
                value={status}
                label="Status"
                onChange={handleStatusChange}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="Open">Open</MenuItem>
                <MenuItem value="Solved">Solved</MenuItem>
                <MenuItem value="Closed">Closed</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Paper>
        
        {/* Loading and Error States */}
        {loading && (
          <Box sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h5">Loading problems...</Typography>
          </Box>
        )}
        
        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              my: 2,
              borderRadius: 2,
              '& .MuiAlert-message': { fontWeight: 500 } 
            }}
          >
            {error}
          </Alert>
        )}
        
        {/* Problems Grid */}
        {!loading && !error && (
          <>
            <Grid container spacing={3}>
              {problems.map((problem) => (
                <Grid item xs={12} md={6} lg={4} key={problem._id}>
                  <Card 
                    sx={{ 
                      height: '100%', 
                      display: 'flex', 
                      flexDirection: 'column',
                      borderRadius: 3,
                      transition: 'transform 0.3s, box-shadow 0.3s',
                      overflow: 'hidden',
                      '&:hover': {
                        transform: 'translateY(-5px)',
                        boxShadow: 6
                      }
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        bgcolor: alpha(theme.palette.primary.light, 0.1),
                        px: 2,
                        py: 1.5,
                        borderBottom: `1px solid ${theme.palette.divider}`
                      }}
                    >
                      <Chip 
                        icon={getCategoryIcon(problem.category)}
                        label={problem.category} 
                        size="small" 
                        sx={{ fontWeight: 500 }}
                      />
                      <Chip 
                        label={problem.status}
                        size="small"
                        sx={{ 
                          bgcolor: alpha(getStatusColor(problem.status), 0.1),
                          color: getStatusColor(problem.status),
                          fontWeight: 600,
                          border: `1px solid ${alpha(getStatusColor(problem.status), 0.3)}`
                        }} 
                      />
                    </Box>
                    <CardContent sx={{ flexGrow: 1, pt: 2 }}>
                      <Typography 
                        variant="h6" 
                        component="h2" 
                        fontWeight="600" 
                        gutterBottom
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                        }}
                      >
                        {problem.title}
                      </Typography>
                      
                      <Typography 
                        variant="body2" 
                        color="text.secondary"
                        sx={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          mb: 2,
                          height: 60
                        }}
                      >
                        {problem.description}
                      </Typography>
                      
                      {problem.tags?.length > 0 && (
                        <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                          {problem.tags.slice(0, 3).map((tag, index) => (
                            <Chip 
                              key={index} 
                              label={tag} 
                              size="small" 
                              variant="outlined"
                              sx={{ fontSize: '0.7rem' }}
                            />
                          ))}
                          {problem.tags.length > 3 && (
                            <Chip 
                              label={`+${problem.tags.length - 3}`}
                              size="small"
                              sx={{ fontSize: '0.7rem' }}
                            />
                          )}
                        </Box>
                      )}
                    </CardContent>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderTop: `1px solid ${theme.palette.divider}`,
                        px: 2,
                        py: 1.5,
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Badge
                          badgeContent={problem.solutions?.length || 0}
                          color="primary"
                          sx={{ mr: 2 }}
                        >
                          <QuestionAnswerOutlinedIcon fontSize="small" color="action" />
                        </Badge>
                        <Typography variant="caption" color="text.secondary">
                          Posted {new Date(problem.createdAt).toLocaleDateString()}
                        </Typography>
                      </Box>
                      <Button 
                        size="small" 
                        onClick={() => navigate(`/problems/${problem._id}`)}
                        sx={{ 
                          fontWeight: 600,
                          color: theme.palette.primary.main
                        }}
                      >
                        View Details
                      </Button>
                    </Box>
                  </Card>
                </Grid>
              ))}
            </Grid>
            
            {problems.length === 0 && (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" color="text.secondary" fontWeight="medium">No problems found</Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  Try adjusting your search or filter criteria
                </Typography>
              </Box>
            )}
            
            {problems.length > 0 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 6, mb: 2 }}>
                <Pagination 
                  count={totalPages} 
                  page={page} 
                  onChange={handlePageChange} 
                  color="primary" 
                  size="large"
                  shape="rounded"
                />
              </Box>
            )}
          </>
        )}
      </Container>
    </>
  );
};

export default ProblemListPage;