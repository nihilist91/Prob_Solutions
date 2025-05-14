import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Paper, Button, Divider, List, ListItem, Chip, Alert,
  Avatar, Container, Grid, useTheme, alpha, Card, CardContent, CardHeader,
  IconButton, Tooltip, Dialog, DialogContent, ImageList, ImageListItem,
  Menu, MenuItem, ListItemIcon, ListItemText
} from '@mui/material';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CodeIcon from '@mui/icons-material/Code';
import CalculateIcon from '@mui/icons-material/Calculate';
import DevicesIcon from '@mui/icons-material/Devices';
import ScienceIcon from '@mui/icons-material/Science';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import CommentIcon from '@mui/icons-material/Comment';
import CloseIcon from '@mui/icons-material/Close';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import ImageIcon from '@mui/icons-material/Image';
import DoneIcon from '@mui/icons-material/Done';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const ProblemDetailPage = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imageDialog, setImageDialog] = useState({ open: false, src: null, images: [], index: 0 });
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAuth();
  const theme = useTheme();
  const [statusMenu, setStatusMenu] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  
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
  
  // Handle opening image dialog
  const handleOpenImageDialog = (src, images, index = 0) => {
    setImageDialog({
      open: true,
      src,
      images,
      index
    });
  };
  
  // Handle close image dialog
  const handleCloseImageDialog = () => {
    setImageDialog({
      open: false,
      src: null,
      images: [],
      index: 0
    });
  };
  
  // Handle navigation in image dialog
  const handleNavigateImage = (direction) => {
    const { images, index } = imageDialog;
    if (!images || images.length <= 1) return;
    
    let newIndex;
    if (direction === 'next') {
      newIndex = (index + 1) % images.length;
    } else {
      newIndex = (index - 1 + images.length) % images.length;
    }
    
    setImageDialog({
      ...imageDialog,
      src: images[newIndex],
      index: newIndex
    });
  };
  
  // Handle opening status menu
  const handleOpenStatusMenu = (event) => {
    setStatusMenu(event.currentTarget);
  };

  // Handle closing status menu
  const handleCloseStatusMenu = () => {
    setStatusMenu(null);
  };
  
  // Handle problem status change
  const handleStatusChange = async (newStatus) => {
    if (!isAuthenticated || !isAuthor) return;
    
    setUpdatingStatus(true);
    handleCloseStatusMenu();
    
    try {
      const response = await axios.put(
        `/api/problems/${problem._id}`,
        { status: newStatus },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      if (response.data.success) {
        // Update local problem data
        setProblem({
          ...problem,
          status: newStatus
        });
      }
    } catch (err) {
      setError('Failed to update problem status: ' + (err.response?.data?.message || err.message));
    } finally {
      setUpdatingStatus(false);
    }
  };
  
  // Handle view tracking
  const trackProblemView = async () => {
    try {
      await axios.post(`/api/analytics/track-view/${id}`, {
        userId: currentUser?.id || currentUser?._id
      });
    } catch (error) {
      console.error('Error tracking view:', error);
      // Non-critical error, don't show to user
    }
  };
  
  useEffect(() => {
    // Real API call to fetch problem details
    const fetchProblemDetails = async () => {
      try {
        const response = await axios.get(`/api/problems/${id}`);
        setProblem(response.data.problem);
        setLoading(false);
        
        // Track a view once problem is successfully loaded
        trackProblemView();
      } catch (err) {
        setError('Failed to fetch problem details: ' + (err.response?.data?.message || err.message));
        setLoading(false);
      }
    };
    
    fetchProblemDetails();
  }, [id, currentUser]);
  
  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5">Loading problem details...</Typography>
        </Box>
      </Container>
    );
  }
  
  if (error) {
    return (
      <Container maxWidth="lg">
        <Alert 
          severity="error" 
          sx={{ 
            my: 4,
            borderRadius: 2,
            '& .MuiAlert-message': { fontWeight: 500 } 
          }}
        >
          {error}
        </Alert>
      </Container>
    );
  }
  
  if (!problem) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5" gutterBottom>Problem not found</Typography>
          <Button 
            variant="contained" 
            startIcon={<ArrowBackIcon />}
            sx={{ mt: 2, borderRadius: 2 }}
            onClick={() => navigate('/problems')}
          >
            Back to Problems
          </Button>
        </Box>
      </Container>
    );
  }
  
  const canAddSolution = isAuthenticated && problem.status === 'Open';
  const isAuthor = isAuthenticated && currentUser && problem.user && 
                  (currentUser.id === problem.user._id || 
                   currentUser._id === problem.user._id || 
                   currentUser.id === problem.user.id);
  
  console.log('Auth Check:', { 
    isAuthenticated, 
    currentUserId: currentUser?.id, 
    currentUser_Id: currentUser?._id,
    problemUserId: problem.user?.id,
    problemUser_Id: problem.user?._id,
    isAuthor 
  });
  
  const solutions = problem.solutions || [];
  const formattedDate = new Date(problem.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  // Check if problem has images
  const hasImages = (problem.images && problem.images.length > 0) || (problem.imageUrls && problem.imageUrls.length > 0);

  return (
    <>
      {/* Hero Section */}
      <Box 
        sx={{ 
          bgcolor: theme.palette.primary.main,
          color: '#ffffff',
          py: { xs: 4, md: 5 },
          mb: 5,
          borderRadius: { xs: 0, sm: '0 0 24px 24px' },
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.25)}`,
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.95)} 0%, ${alpha(theme.palette.primary.main, 0.85)} 100%)`,
        }}
      >
        <Container maxWidth="lg">
          <Button
            startIcon={<ArrowBackIcon />}
            sx={{
              color: '#ffffff',
              mb: 2,
              '&:hover': {
                bgcolor: alpha('#ffffff', 0.1),
              }
            }}
            onClick={() => navigate('/problems')}
          >
            Back to Problems
          </Button>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={8}>
              <Typography 
                variant="h4" 
                component="h1" 
                fontWeight="bold"
                gutterBottom
                sx={{ wordBreak: 'break-word' }}
              >
                {problem.title}
              </Typography>
              
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                <Chip 
                  icon={getCategoryIcon(problem.category)}
                  label={problem.category} 
                  size="small" 
                  sx={{ 
                    fontWeight: 500,
                    bgcolor: alpha('#ffffff', 0.2),
                    color: '#ffffff'
                  }} 
                />
                
                <Chip 
                  icon={problem.status === 'Solved' ? <CheckCircleIcon fontSize="small" /> : null}
                  label={problem.status} 
                  size="small"
                  sx={{ 
                    fontWeight: 600,
                    bgcolor: alpha(getStatusColor(problem.status), 0.2),
                    color: '#ffffff',
                    border: `1px solid ${alpha('#ffffff', 0.3)}`
                  }} 
                />
              </Box>
            </Grid>
            
            <Grid item xs={12} sm={4} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', sm: 'flex-end' }, gap: 1 }}>
              {isAuthor && (
                <>
                  <Button 
                    variant="outlined"
                    startIcon={<MoreVertIcon />}
                    onClick={handleOpenStatusMenu}
                    disabled={updatingStatus}
                    sx={{ 
                      fontWeight: 600,
                      borderRadius: 2,
                      textTransform: 'none',
                      borderColor: alpha('#ffffff', 0.5),
                      color: '#ffffff',
                      '&:hover': {
                        borderColor: '#ffffff',
                        bgcolor: alpha('#ffffff', 0.1),
                      }
                    }}
                  >
                    Change Status
                  </Button>
                  <Menu
                    anchorEl={statusMenu}
                    open={Boolean(statusMenu)}
                    onClose={handleCloseStatusMenu}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{
                      sx: {
                        mt: 1,
                        boxShadow: 3,
                        borderRadius: 2,
                        minWidth: 180
                      }
                    }}
                  >
                    <MenuItem 
                      onClick={() => handleStatusChange('Open')}
                      disabled={problem.status === 'Open'}
                      sx={{ borderRadius: 1 }}
                    >
                      <ListItemIcon sx={{ color: theme.palette.info.main }}>
                        <AddCircleOutlineIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Mark as Open" />
                    </MenuItem>
                    <MenuItem 
                      onClick={() => handleStatusChange('Solved')}
                      disabled={problem.status === 'Solved'}
                      sx={{ borderRadius: 1 }}
                    >
                      <ListItemIcon sx={{ color: theme.palette.success.main }}>
                        <DoneIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Mark as Solved" />
                    </MenuItem>
                    <MenuItem 
                      onClick={() => handleStatusChange('Closed')}
                      disabled={problem.status === 'Closed'}
                      sx={{ borderRadius: 1 }}
                    >
                      <ListItemIcon sx={{ color: theme.palette.error.main }}>
                        <HighlightOffIcon fontSize="small" />
                      </ListItemIcon>
                      <ListItemText primary="Mark as Closed" />
                    </MenuItem>
                  </Menu>
                </>
              )}
              
              {canAddSolution && (
                <Button 
                  variant="contained"
                  startIcon={<AddCircleOutlineIcon />}
                  onClick={() => navigate(`/problems/${problem._id}/solutions/create`)}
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
                  Add Solution
                </Button>
              )}
            </Grid>
          </Grid>
        </Container>
      </Box>
      
      <Container maxWidth="lg">
        <Grid container spacing={4}>
          {/* Left side: Problem details */}
          <Grid item xs={12} lg={8}>
            {/* Problem content */}
            <Card 
              elevation={1} 
              sx={{ 
                mb: 4, 
                borderRadius: 3,
                boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
              }}
            >
              <CardContent sx={{ p: 3 }}>
                <Typography 
                  variant="body1" 
                  paragraph 
                  whiteSpace="pre-wrap"
                  sx={{ 
                    mb: hasImages ? 3 : 4, 
                    lineHeight: 1.7 
                  }}
                >
                  {problem.description}
                </Typography>
                
                {/* Display images if available */}
                {hasImages && (
                  <Box sx={{ mb: 4 }}>
                    <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                      <ImageIcon fontSize="small" sx={{ mr: 1, verticalAlign: 'middle' }} />
                      Attached Images
                    </Typography>
                    <Grid container spacing={2}>
                      {problem.images && problem.images.map((imageUrl, index) => (
                        <Grid item xs={6} sm={4} md={3} key={index}>
                          <Box
                            sx={{
                              height: 120,
                              borderRadius: 2,
                              overflow: 'hidden',
                              cursor: 'pointer',
                              border: `1px solid ${theme.palette.divider}`,
                              '&:hover': {
                                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
                                transform: 'translateY(-2px)',
                                transition: 'all 0.2s ease'
                              }
                            }}
                            onClick={() => handleOpenImageDialog(imageUrl, problem.images, index)}
                          >
                            <img 
                              src={imageUrl} 
                              alt={`Problem Image ${index + 1}`} 
                              style={{ 
                                width: '100%', 
                                height: '100%', 
                                objectFit: 'cover' 
                              }} 
                            />
                          </Box>
                        </Grid>
                      ))}
                      
                      {problem.imageUrls && problem.imageUrls.map((imageUrl, index) => (
                        <Grid item xs={6} sm={4} md={3} key={`url-${index}`}>
                          <Box
                            sx={{
                              height: 120,
                              borderRadius: 2,
                              overflow: 'hidden',
                              cursor: 'pointer',
                              border: `1px solid ${theme.palette.divider}`,
                              '&:hover': {
                                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
                                transform: 'translateY(-2px)',
                                transition: 'all 0.2s ease'
                              }
                            }}
                            onClick={() => handleOpenImageDialog(imageUrl, problem.imageUrls, index)}
                          >
                            <img 
                              src={imageUrl} 
                              alt={`Problem Image ${index + 1}`} 
                              style={{ 
                                width: '100%', 
                                height: '100%', 
                                objectFit: 'cover' 
                              }} 
                            />
                          </Box>
                        </Grid>
                      ))}
                    </Grid>
                  </Box>
                )}
                
                {problem.tags?.length > 0 && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8 }}>
                    {problem.tags.map((tag, index) => (
                      <Chip 
                        key={index} 
                        label={tag} 
                        size="small" 
                        variant="outlined"
                        sx={{ fontSize: '0.75rem' }}
                      />
                    ))}
                  </Box>
                )}
              </CardContent>
              
              <Divider />
              
              <Box sx={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                px: 3,
                py: 2,
                bgcolor: alpha(theme.palette.primary.light, 0.05) 
              }}>
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <Avatar 
                    sx={{ 
                      width: 32, 
                      height: 32, 
                      mr: 1,
                      bgcolor: theme.palette.primary.main 
                    }}
                  >
                    {problem.user && problem.user.username ? problem.user.username.charAt(0).toUpperCase() : '?'}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2">
                      {problem.user ? problem.user.username : 'Unknown'}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                      <AccessTimeIcon fontSize="inherit" sx={{ mr: 0.5 }} />
                      {formattedDate}
                    </Typography>
                  </Box>
                </Box>
                
                {isAuthor && (
                  <Tooltip title="Edit Problem">
                    <IconButton 
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/problems/${problem._id}/edit`)}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Card>
            
            {/* Solutions section */}
            <Card 
              elevation={1} 
              sx={{ 
                borderRadius: 3,
                boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
              }}
            >
              <CardHeader
                title={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CommentIcon sx={{ mr: 1.5, color: theme.palette.text.secondary }} />
                    <Typography variant="h6" fontWeight="600">
                      Solutions ({solutions.length})
                    </Typography>
                  </Box>
                }
                sx={{ 
                  px: 3, 
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  bgcolor: alpha(theme.palette.primary.light, 0.05)
                }}
              />
              
              <CardContent sx={{ px: 3, py: solutions.length > 0 ? 0 : 3 }}>
                {solutions.length > 0 ? (
                  <List sx={{ width: '100%' }}>
                    {solutions.map((solution, index) => (
                      <React.Fragment key={solution._id}>
                        <ListItem 
                          alignItems="flex-start" 
                          sx={{ 
                            flexDirection: 'column', 
                            py: 3,
                            px: 0
                          }}
                        >
                          <Box sx={{ width: '100%', display: 'flex', mb: 2 }}>
                            <Avatar 
                              sx={{ 
                                width: 36, 
                                height: 36,
                                mr: 2,
                                bgcolor: theme.palette.primary.main 
                              }}
                            >
                              {solution.user ? solution.user.username.charAt(0).toUpperCase() : '?'}
                            </Avatar>
                            <Box sx={{ flex: 1 }}>
                              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                                <Typography variant="subtitle1" fontWeight="600">
                                  {solution.user ? solution.user.username : 'Anonymous'}
                                </Typography>
                                {solution.isAccepted && (
                                  <Chip 
                                    icon={<CheckCircleIcon fontSize="small" />}
                                    label="Accepted Solution" 
                                    size="small"
                                    color="success"
                                    sx={{ fontWeight: 600 }} 
                                  />
                                )}
                              </Box>
                              <Typography variant="caption" color="text.secondary" sx={{ display: 'flex', alignItems: 'center' }}>
                                <AccessTimeIcon fontSize="inherit" sx={{ mr: 0.5 }} />
                                {new Date(solution.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'long',
                                  day: 'numeric'
                                })}
                              </Typography>
                            </Box>
                          </Box>
                          
                          <Paper
                            elevation={0}
                            sx={{
                              p: 2.5,
                              ml: 7,
                              width: 'calc(100% - 56px)',
                              bgcolor: alpha(theme.palette.primary.light, 0.03),
                              borderRadius: 2,
                              border: `1px solid ${theme.palette.divider}`,
                            }}
                          >
                            <Typography 
                              variant="body1"
                              whiteSpace="pre-wrap" 
                              sx={{ lineHeight: 1.7 }}
                            >
                              {solution.content}
                            </Typography>
                            
                            {/* Display solution attachments if available */}
                            {solution.attachments && solution.attachments.length > 0 && (
                              <Box sx={{ mt: 3 }}>
                                <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                                  <ImageIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                                  Attached Images:
                                </Typography>
                                <Grid container spacing={1}>
                                  {solution.attachments.map((imageUrl, imgIndex) => (
                                    <Grid item xs={4} sm={3} key={imgIndex}>
                                      <Box
                                        sx={{
                                          height: 80,
                                          borderRadius: 1.5,
                                          overflow: 'hidden',
                                          cursor: 'pointer',
                                          border: `1px solid ${theme.palette.divider}`,
                                          '&:hover': {
                                            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
                                          }
                                        }}
                                        onClick={() => handleOpenImageDialog(imageUrl, solution.attachments, imgIndex)}
                                      >
                                        <img 
                                          src={imageUrl} 
                                          alt={`Solution Image ${imgIndex + 1}`} 
                                          style={{ 
                                            width: '100%', 
                                            height: '100%', 
                                            objectFit: 'cover' 
                                          }} 
                                        />
                                      </Box>
                                    </Grid>
                                  ))}
                                </Grid>
                              </Box>
                            )}
                            
                            {/* Display solution image URLs if available */}
                            {solution.imageUrls && solution.imageUrls.length > 0 && (
                              <Box sx={{ mt: 3 }}>
                                <Typography variant="subtitle2" fontWeight="600" gutterBottom>
                                  <ImageIcon fontSize="small" sx={{ mr: 0.5, verticalAlign: 'middle' }} />
                                  Attached Images:
                                </Typography>
                                <Grid container spacing={1}>
                                  {solution.imageUrls.map((imageUrl, imgIndex) => (
                                    <Grid item xs={4} sm={3} key={imgIndex}>
                                      <Box
                                        sx={{
                                          height: 80,
                                          borderRadius: 1.5,
                                          overflow: 'hidden',
                                          cursor: 'pointer',
                                          border: `1px solid ${theme.palette.divider}`,
                                          '&:hover': {
                                            boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
                                          }
                                        }}
                                        onClick={() => handleOpenImageDialog(imageUrl, solution.imageUrls, imgIndex)}
                                      >
                                        <img 
                                          src={imageUrl} 
                                          alt={`Solution Image ${imgIndex + 1}`} 
                                          style={{ 
                                            width: '100%', 
                                            height: '100%', 
                                            objectFit: 'cover' 
                                          }} 
                                        />
                                      </Box>
                                    </Grid>
                                  ))}
                                </Grid>
                              </Box>
                            )}
                          </Paper>
                        </ListItem>
                        {index < solutions.length - 1 && (
                          <Divider component="li" sx={{ ml: 7, width: 'calc(100% - 56px)' }} />
                        )}
                      </React.Fragment>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ py: 3, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                      No solutions have been submitted yet.
                    </Typography>
                    {canAddSolution && (
                      <Button 
                        variant="contained"
                        startIcon={<AddCircleOutlineIcon />}
                        onClick={() => navigate(`/problems/${problem._id}/solutions/create`)}
                        sx={{ mt: 2, borderRadius: 2, textTransform: 'none' }}
                      >
                        Be the first to add a solution
                      </Button>
                    )}
                  </Box>
                )}
              </CardContent>
              
              {!isAuthenticated && (
                <Box sx={{ p: 3, bgcolor: alpha(theme.palette.primary.light, 0.05) }}>
                  <Alert 
                    severity="info" 
                    sx={{ 
                      borderRadius: 2,
                      '& .MuiAlert-message': { width: '100%' }
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <Typography>
                        Please log in to submit a solution.
                      </Typography>
                      <Button 
                        variant="outlined" 
                        size="small" 
                        onClick={() => navigate('/login')}
                        sx={{ borderRadius: 1.5 }}
                        startIcon={<PersonIcon />}
                      >
                        Login
                      </Button>
                    </Box>
                  </Alert>
                </Box>
              )}
            </Card>
          </Grid>
          
          {/* Right side: Info panel */}
          <Grid item xs={12} lg={4}>
            <Box 
              component="aside" 
              sx={{ 
                position: { xs: 'static', lg: 'sticky' },
                top: 24
              }}
            >
              {/* Stats card */}
              <Card 
                elevation={1} 
                sx={{ 
                  mb: 4, 
                  borderRadius: 3,
                  boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
                }}
              >
                <CardHeader
                  title={
                    <Typography variant="h6" fontWeight="600">
                      Problem Stats
                    </Typography>
                  }
                  sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                />
                <CardContent>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Status
                        </Typography>
                        <Typography variant="subtitle1" fontWeight="600" sx={{ color: getStatusColor(problem.status) }}>
                          {problem.status}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Solutions
                        </Typography>
                        <Typography variant="subtitle1" fontWeight="600">
                          {solutions.length}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Divider sx={{ my: 1 }} />
                    </Grid>
                    <Grid item xs={6}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Posted On
                        </Typography>
                        <Typography variant="subtitle1">
                          {formattedDate}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Category
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          {getCategoryIcon(problem.category)}
                          <Typography variant="subtitle1" sx={{ ml: 0.5 }}>
                            {problem.category}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
              
              {/* About author card */}
              {problem.user && (
                <Card 
                  elevation={1} 
                  sx={{ 
                    borderRadius: 3,
                    boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
                  }}
                >
                  <CardHeader
                    title={
                      <Typography variant="h6" fontWeight="600">
                        Posted By
                      </Typography>
                    }
                    sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                  />
                  <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar 
                      sx={{ 
                        width: 48, 
                        height: 48, 
                        mr: 2,
                        bgcolor: theme.palette.primary.main 
                      }}
                    >
                      {problem.user.username.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" fontWeight="600">
                        {problem.user.username}
                      </Typography>
                      {problem.user.bio && (
                        <Typography variant="body2" color="text.secondary">
                          {problem.user.bio}
                        </Typography>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              )}
            </Box>
          </Grid>
        </Grid>
      </Container>
      
      {/* Image Dialog */}
      <Dialog
        open={imageDialog.open}
        onClose={handleCloseImageDialog}
        maxWidth="lg"
        PaperProps={{
          sx: {
            bgcolor: 'transparent',
            boxShadow: 'none',
            overflow: 'hidden'
          }
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <IconButton
            onClick={handleCloseImageDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              bgcolor: alpha(theme.palette.common.black, 0.5),
              color: '#ffffff',
              zIndex: 10,
              '&:hover': {
                bgcolor: alpha(theme.palette.common.black, 0.7),
              }
            }}
          >
            <CloseIcon />
          </IconButton>
          
          {imageDialog.images && imageDialog.images.length > 1 && (
            <>
              <IconButton
                onClick={() => handleNavigateImage('prev')}
                sx={{
                  position: 'absolute',
                  left: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: alpha(theme.palette.common.black, 0.5),
                  color: '#ffffff',
                  zIndex: 10,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.common.black, 0.7),
                  }
                }}
              >
                <NavigateBeforeIcon />
              </IconButton>
              
              <IconButton
                onClick={() => handleNavigateImage('next')}
                sx={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  bgcolor: alpha(theme.palette.common.black, 0.5),
                  color: '#ffffff',
                  zIndex: 10,
                  '&:hover': {
                    bgcolor: alpha(theme.palette.common.black, 0.7),
                  }
                }}
              >
                <NavigateNextIcon />
              </IconButton>
            </>
          )}
          
          <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
            <img
              src={imageDialog.src}
              alt="Enlarged view"
              style={{
                maxWidth: '100%',
                maxHeight: '85vh',
                objectFit: 'contain',
                display: 'block',
                backgroundColor: alpha(theme.palette.common.black, 0.85),
                padding: '16px'
              }}
            />
          </DialogContent>
        </Box>
      </Dialog>
    </>
  );
};

export default ProblemDetailPage;