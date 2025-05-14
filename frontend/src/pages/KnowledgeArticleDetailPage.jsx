import React, { useState, useEffect } from 'react';
import { 
  Box, Container, Typography, Paper, Divider, Button, Chip,
  CircularProgress, Alert, Breadcrumbs, Link, Grid, Avatar,
  useTheme, alpha, List, ListItem, ListItemText, ListItemIcon
} from '@mui/material';
import { Link as RouterLink, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

// Icons
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EditIcon from '@mui/icons-material/Edit';
import CategoryIcon from '@mui/icons-material/Category';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PersonIcon from '@mui/icons-material/Person';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

const KnowledgeArticleDetailPage = () => {
  const { id } = useParams();
  const theme = useTheme();
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAuth();
  
  // State
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Fetch article
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const headers = {};
        if (isAuthenticated && localStorage.getItem('token')) {
          headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
        }
        
        const response = await axios.get(`/api/knowledge/${id}`, { headers });
        if (response.data.success) {
          setArticle(response.data.data);
        } else {
          setError('Failed to load article');
        }
      } catch (err) {
        console.error('Error fetching article:', err);
        setError('Failed to load article: ' + (err.response?.data?.message || err.message));
      } finally {
        setLoading(false);
      }
    };
    
    fetchArticle();
  }, [id, isAuthenticated]);
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };
  
  // Check if user can edit article
  const canEdit = isAuthenticated && article && currentUser && 
                 (article.author._id === currentUser.id || 
                  article.author._id === currentUser._id ||
                  currentUser.role === 'admin');
  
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
        <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>
        <Button 
          variant="outlined" 
          startIcon={<ArrowBackIcon />}
          component={RouterLink}
          to="/knowledge-base"
          sx={{ borderRadius: 1.5 }}
        >
          Back to Knowledge Base
        </Button>
      </Container>
    );
  }
  
  if (!article) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <Typography variant="h5" gutterBottom>Article not found</Typography>
          <Button 
            variant="contained" 
            component={RouterLink} 
            to="/knowledge-base"
            startIcon={<ArrowBackIcon />}
            sx={{ mt: 2, borderRadius: 1.5 }}
          >
            Back to Knowledge Base
          </Button>
        </Box>
      </Container>
    );
  }
  
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 8 }}>
      {/* Breadcrumbs */}
      <Breadcrumbs 
        separator={<NavigateNextIcon fontSize="small" />} 
        aria-label="breadcrumb"
        sx={{ mb: 3 }}
      >
        <Link component={RouterLink} to="/" color="inherit">
          Home
        </Link>
        <Link component={RouterLink} to="/knowledge-base" color="inherit">
          Knowledge Base
        </Link>
        {article.category && (
          <Link 
            component={RouterLink} 
            to={`/knowledge-base?category=${encodeURIComponent(article.category)}`} 
            color="inherit"
          >
            {article.category}
          </Link>
        )}
        {article.subcategory && (
          <Link 
            component={RouterLink} 
            to={`/knowledge-base?category=${encodeURIComponent(article.category)}&subcategory=${encodeURIComponent(article.subcategory)}`} 
            color="inherit"
          >
            {article.subcategory}
          </Link>
        )}
        <Typography color="text.primary" noWrap sx={{ maxWidth: 200 }}>
          {article.title}
        </Typography>
      </Breadcrumbs>
      
      {/* Controls */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          component={RouterLink}
          to="/knowledge-base"
          sx={{ borderRadius: 1.5 }}
        >
          Back to Knowledge Base
        </Button>
        
        {canEdit && (
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            component={RouterLink}
            to={`/knowledge-base/edit/${article._id}`}
            sx={{ borderRadius: 1.5 }}
          >
            Edit Article
          </Button>
        )}
      </Box>
      
      {/* Article Content */}
      <Grid container spacing={4}>
        <Grid item xs={12} md={8}>
          <Paper 
            elevation={0} 
            sx={{ 
              p: 4, 
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
            }}
          >
            <Typography variant="h4" component="h1" gutterBottom fontWeight="700">
              {article.title}
            </Typography>
            
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
              {article.category && (
                <Chip
                  size="small"
                  icon={<CategoryIcon />}
                  label={article.category}
                  component={RouterLink}
                  to={`/knowledge-base?category=${encodeURIComponent(article.category)}`}
                  clickable
                  sx={{ 
                    borderRadius: 1,
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    color: theme.palette.primary.main,
                    textDecoration: 'none',
                    '& .MuiChip-icon': { color: theme.palette.primary.main }
                  }}
                />
              )}
              
              {article.subcategory && (
                <Chip
                  size="small"
                  label={article.subcategory}
                  component={RouterLink}
                  to={`/knowledge-base?category=${encodeURIComponent(article.category)}&subcategory=${encodeURIComponent(article.subcategory)}`}
                  clickable
                  sx={{ 
                    borderRadius: 1,
                    backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                    color: theme.palette.secondary.main,
                    textDecoration: 'none'
                  }}
                />
              )}
              
              {article.tags && article.tags.map(tag => (
                <Chip
                  key={tag}
                  size="small"
                  label={tag}
                  component={RouterLink}
                  to={`/knowledge-base?search=${encodeURIComponent(tag)}`}
                  clickable
                  sx={{ 
                    borderRadius: 1,
                    backgroundColor: alpha(theme.palette.grey[700], 0.1),
                    color: theme.palette.grey[700],
                    textDecoration: 'none'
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
            
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, color: 'text.secondary' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                <PersonIcon fontSize="small" sx={{ mr: 0.5 }} />
                <Typography variant="body2">
                  By {article.author?.username || 'Unknown'}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center', mr: 3 }}>
                <AccessTimeIcon fontSize="small" sx={{ mr: 0.5 }} />
                <Typography variant="body2">
                  {formatDate(article.updatedAt)}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <VisibilityIcon fontSize="small" sx={{ mr: 0.5 }} />
                <Typography variant="body2">
                  {article.views} views
                </Typography>
              </Box>
            </Box>
            
            <Divider sx={{ mb: 4 }} />
            
            {/* Article Content */}
            <Box 
              className="ql-editor" 
              sx={{ 
                p: 0,
                '& pre': {
                  backgroundColor: theme.palette.grey[100],
                  p: 2,
                  borderRadius: 1,
                  overflowX: 'auto'
                },
                '& blockquote': {
                  borderLeft: `4px solid ${theme.palette.grey[300]}`,
                  pl: 2,
                  color: theme.palette.text.secondary
                },
                '& img': {
                  maxWidth: '100%',
                  height: 'auto',
                  borderRadius: 1
                },
                '& a': {
                  color: theme.palette.primary.main
                },
                '& h1, & h2, & h3, & h4, & h5, & h6': {
                  mt: 3,
                  mb: 2,
                  fontWeight: 600
                },
                '& p': {
                  mb: 2
                },
                '& ul, & ol': {
                  mb: 2
                }
              }}
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
            
            {/* Attachments */}
            {article.attachments && article.attachments.length > 0 && (
              <Box sx={{ mt: 4 }}>
                <Typography variant="h6" gutterBottom fontWeight="600">
                  Attachments
                </Typography>
                <Grid container spacing={2}>
                  {article.attachments.map((attachment, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Box 
                        component="a"
                        href={attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        sx={{ 
                          p: 2, 
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          textDecoration: 'none',
                          color: 'inherit',
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.main, 0.05)
                          }
                        }}
                      >
                        <AttachFileIcon sx={{ mr: 1, color: 'text.secondary' }} />
                        <Typography variant="body2" noWrap sx={{ maxWidth: '100%' }}>
                          {attachment.name}
                        </Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}
          </Paper>
        </Grid>
        
        {/* Sidebar */}
        <Grid item xs={12} md={4}>
          {/* Author Info */}
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              mb: 3, 
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
            }}
          >
            <Typography variant="h6" gutterBottom fontWeight="600">
              Author
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Avatar 
                sx={{ 
                  width: 48, 
                  height: 48, 
                  bgcolor: theme.palette.primary.main,
                  mr: 2
                }}
              >
                {article.author?.username?.charAt(0) || 'U'}
              </Avatar>
              <Box>
                <Typography fontWeight="500">
                  {article.author?.username || 'Unknown'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {article.author?.email || ''}
                </Typography>
              </Box>
            </Box>
          </Paper>
          
          {/* Related Problems */}
          {article.relatedProblems && article.relatedProblems.length > 0 && (
            <Paper 
              elevation={0}
              sx={{ 
                p: 3, 
                mb: 3, 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
              }}
            >
              <Typography variant="h6" gutterBottom fontWeight="600">
                Related Problems
              </Typography>
              <List disablePadding>
                {article.relatedProblems.map(problem => (
                  <ListItem 
                    key={problem._id}
                    button
                    component={RouterLink}
                    to={`/problems/${problem._id}`}
                    sx={{ 
                      px: 0,
                      py: 1,
                      borderRadius: 1,
                      '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.05) }
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36 }}>
                      <HelpOutlineIcon color="primary" fontSize="small" />
                    </ListItemIcon>
                    <ListItemText 
                      primary={problem.title}
                      primaryTypographyProps={{
                        noWrap: true,
                        sx: { maxWidth: '100%' }
                      }}
                    />
                  </ListItem>
                ))}
              </List>
            </Paper>
          )}
          
          {/* More from this category */}
          <Paper 
            elevation={0}
            sx={{ 
              p: 3, 
              borderRadius: 2,
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
            }}
          >
            <Typography variant="h6" gutterBottom fontWeight="600">
              Explore More
            </Typography>
            <Button
              fullWidth
              variant="outlined"
              component={RouterLink}
              to={`/knowledge-base?category=${encodeURIComponent(article.category)}`}
              sx={{ mb: 2, justifyContent: 'flex-start', textTransform: 'none', borderRadius: 1.5 }}
            >
              More in {article.category}
            </Button>
            
            {article.subcategory && (
              <Button
                fullWidth
                variant="outlined"
                component={RouterLink}
                to={`/knowledge-base?category=${encodeURIComponent(article.category)}&subcategory=${encodeURIComponent(article.subcategory)}`}
                sx={{ mb: 2, justifyContent: 'flex-start', textTransform: 'none', borderRadius: 1.5 }}
              >
                More in {article.subcategory}
              </Button>
            )}
            
            <Button
              fullWidth
              variant="contained"
              component={RouterLink}
              to="/knowledge-base"
              sx={{ justifyContent: 'flex-start', textTransform: 'none', borderRadius: 1.5 }}
            >
              Browse All Articles
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default KnowledgeArticleDetailPage; 