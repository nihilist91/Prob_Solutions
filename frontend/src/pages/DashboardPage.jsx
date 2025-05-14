import React, { useState, useEffect } from 'react';
import { 
  Box, Container, Grid, Paper, Typography, Card, CardContent, CardHeader,
  Divider, Avatar, List, ListItem, ListItemText, ListItemAvatar,
  CircularProgress, Alert, Chip, useTheme, alpha, Button, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow
} from '@mui/material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, PieChart, Pie, Cell, Legend 
} from 'recharts';

// Icons
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import PersonIcon from '@mui/icons-material/Person';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CategoryIcon from '@mui/icons-material/Category';
import HelpCenterIcon from '@mui/icons-material/HelpCenter';
import RefreshIcon from '@mui/icons-material/Refresh';
import InsightsIcon from '@mui/icons-material/Insights';
import DownloadIcon from '@mui/icons-material/Download';
import CodeIcon from '@mui/icons-material/Code';
import DevicesIcon from '@mui/icons-material/Devices';
import ScienceIcon from '@mui/icons-material/Science';
import CalculateIcon from '@mui/icons-material/Calculate';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const theme = useTheme();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  // Colors for charts
  const COLORS = [
    theme.palette.primary.main,
    theme.palette.secondary.main,
    theme.palette.success.main,
    theme.palette.error.main,
    theme.palette.warning.main,
    theme.palette.info.main,
    ...Array(10).fill().map((_, i) => theme.palette.primary[i * 100 + 100])
  ];
  
  // Get category icon
  const getCategoryIcon = (category) => {
    switch(category) {
      case 'Technology':
        return <DevicesIcon />;
      case 'Science':
        return <ScienceIcon />;
      case 'Mathematics':
        return <CalculateIcon />;
      case 'Programming':
        return <CodeIcon />;
      case 'Business':
        return <BusinessCenterIcon />;
      default:
        return <MoreHorizIcon />;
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
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };
  
  // Load dashboard data
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/analytics/dashboard', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (response.data.success) {
        setDashboardData(response.data.data);
      } else {
        setError('Failed to load dashboard data');
      }
    } catch (err) {
      setError('Error: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };
  
  // Handle refresh
  const handleRefresh = () => {
    loadDashboardData();
  };
  
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    loadDashboardData();
  }, [isAuthenticated, navigate]);
  
  if (!isAuthenticated) {
    return null; // Redirect happens in useEffect
  }
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '70vh' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
        <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>
        <Button 
          variant="contained" 
          onClick={handleRefresh}
          startIcon={<RefreshIcon />}
        >
          Retry
        </Button>
      </Container>
    );
  }
  
  if (!dashboardData) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
        <Alert severity="info">No dashboard data available.</Alert>
      </Container>
    );
  }
  
  // Prepare data for charts
  const categoryData = dashboardData.categoryDistribution.map(item => ({
    name: item._id,
    value: item.count
  }));
  
  const statusData = dashboardData.statusDistribution.map(item => ({
    name: item._id,
    value: item.count
  }));
  
  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 8 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="700">
          Dashboard
        </Typography>
        <Button 
          variant="outlined" 
          startIcon={<RefreshIcon />}
          onClick={handleRefresh}
        >
          Refresh
        </Button>
      </Box>
      
      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* User Stats */}
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ 
            borderRadius: 2, 
            height: '100%',
            border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
            background: alpha(theme.palette.primary.main, 0.03),
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ backgroundColor: alpha(theme.palette.primary.main, 0.1), mr: 2 }}>
                  <PersonIcon sx={{ color: theme.palette.primary.main }} />
                </Avatar>
                <Typography variant="h6" component="div">
                  Users
                </Typography>
              </Box>
              <Typography variant="h3" component="div" fontWeight="700">
                {dashboardData.userStats.total}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                +{dashboardData.userStats.newLastMonth} new in last 30 days
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Problem Stats */}
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ 
            borderRadius: 2, 
            height: '100%',
            border: `1px solid ${alpha(theme.palette.info.main, 0.1)}`,
            background: alpha(theme.palette.info.main, 0.03),
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ backgroundColor: alpha(theme.palette.info.main, 0.1), mr: 2 }}>
                  <HelpCenterIcon sx={{ color: theme.palette.info.main }} />
                </Avatar>
                <Typography variant="h6" component="div">
                  Problems
                </Typography>
              </Box>
              <Typography variant="h3" component="div" fontWeight="700">
                {categoryData.reduce((sum, item) => sum + item.value, 0)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Across {categoryData.length} categories
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Solution Stats */}
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ 
            borderRadius: 2, 
            height: '100%',
            border: `1px solid ${alpha(theme.palette.success.main, 0.1)}`,
            background: alpha(theme.palette.success.main, 0.03),
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ backgroundColor: alpha(theme.palette.success.main, 0.1), mr: 2 }}>
                  <CheckCircleIcon sx={{ color: theme.palette.success.main }} />
                </Avatar>
                <Typography variant="h6" component="div">
                  Solutions
                </Typography>
              </Box>
              <Typography variant="h3" component="div" fontWeight="700">
                {dashboardData.solutionStats.totalSolutions}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {dashboardData.solutionStats.acceptedSolutions} accepted solutions
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        {/* Trending Stats */}
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ 
            borderRadius: 2, 
            height: '100%',
            border: `1px solid ${alpha(theme.palette.secondary.main, 0.1)}`,
            background: alpha(theme.palette.secondary.main, 0.03),
          }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar sx={{ backgroundColor: alpha(theme.palette.secondary.main, 0.1), mr: 2 }}>
                  <TrendingUpIcon sx={{ color: theme.palette.secondary.main }} />
                </Avatar>
                <Typography variant="h6" component="div">
                  Trending
                </Typography>
              </Box>
              <Typography variant="h3" component="div" fontWeight="700">
                {dashboardData.mostViewedProblems.length}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Most viewed problems in last 30 days
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
      
      {/* Charts Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Problem Categories */}
        <Grid item xs={12} md={6}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 3, 
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography variant="h6" component="h2" sx={{ mb: 3, fontWeight: 600 }}>
              Problem Categories
            </Typography>
            <Box sx={{ flexGrow: 1, height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Legend />
                  <Tooltip formatter={(value, name) => [`${value} problems`, name]} />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
        
        {/* Problem Status */}
        <Grid item xs={12} md={6}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 3, 
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}
          >
            <Typography variant="h6" component="h2" sx={{ mb: 3, fontWeight: 600 }}>
              Problem Status
            </Typography>
            <Box sx={{ flexGrow: 1, height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusData}
                  margin={{
                    top: 5,
                    right: 30,
                    left: 20,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" name="Problems" fill={theme.palette.primary.main} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
      </Grid>
      
      {/* Most Viewed Problems */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          borderRadius: 2,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          mb: 4
        }}
      >
        <Typography variant="h6" component="h2" sx={{ mb: 3, fontWeight: 600 }}>
          Most Viewed Problems
        </Typography>
        <TableContainer>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell>Problem</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Views</TableCell>
                <TableCell align="right">Unique Viewers</TableCell>
                <TableCell align="right">Last Viewed</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {dashboardData.mostViewedProblems.length > 0 ? (
                dashboardData.mostViewedProblems.map((problem) => (
                  <TableRow key={problem._id} hover>
                    <TableCell>
                      <Button 
                        component={RouterLink} 
                        to={`/problems/${problem._id}`}
                        color="primary"
                        sx={{ textTransform: 'none', fontWeight: 500 }}
                      >
                        {problem.title}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getCategoryIcon(problem.category)}
                        label={problem.category}
                        size="small"
                        sx={{ 
                          borderRadius: 1,
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main,
                          fontWeight: 500,
                          '& .MuiChip-icon': { color: theme.palette.primary.main }
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={problem.status}
                        size="small"
                        sx={{ 
                          backgroundColor: alpha(getStatusColor(problem.status), 0.1),
                          color: getStatusColor(problem.status),
                          fontWeight: 500,
                          borderRadius: 1
                        }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                        <VisibilityIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                        {problem.totalViews}
                      </Box>
                    </TableCell>
                    <TableCell align="right">{problem.uniqueViewCount}</TableCell>
                    <TableCell align="right">{formatDate(problem.lastViewed)}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography variant="body2" color="text.secondary">
                      No view data available yet
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      
      {/* Recent Activity */}
      <Paper 
        elevation={0} 
        sx={{ 
          p: 3, 
          borderRadius: 2,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
        }}
      >
        <Typography variant="h6" component="h2" sx={{ mb: 3, fontWeight: 600 }}>
          Recently Active Problems
        </Typography>
        <List>
          {dashboardData.recentlyActiveProblems.map((problem) => (
            <React.Fragment key={problem._id}>
              <ListItem 
                component={RouterLink} 
                to={`/problems/${problem._id}`}
                sx={{ 
                  borderRadius: 2,
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.05),
                  },
                  textDecoration: 'none',
                  color: 'inherit'
                }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}>
                    {getCategoryIcon(problem.category)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText 
                  primary={problem.title}
                  secondary={
                    <Box 
                      component="div" 
                      sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1, mt: 0.5 }}
                    >
                      <Chip
                        label={problem.category}
                        size="small"
                        sx={{ 
                          height: 20,
                          borderRadius: 1,
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main,
                          fontWeight: 500
                        }}
                      />
                      <Chip 
                        label={problem.status}
                        size="small"
                        sx={{ 
                          height: 20,
                          backgroundColor: alpha(getStatusColor(problem.status), 0.1),
                          color: getStatusColor(problem.status),
                          fontWeight: 500,
                          borderRadius: 1
                        }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Updated: {formatDate(problem.updatedAt)}
                      </Typography>
                    </Box>
                  }
                  secondaryTypographyProps={{ component: 'div' }}
                />
              </ListItem>
              <Divider component="li" variant="inset" sx={{ my: 0.5 }} />
            </React.Fragment>
          ))}
        </List>
      </Paper>
    </Container>
  );
};

export default DashboardPage; 