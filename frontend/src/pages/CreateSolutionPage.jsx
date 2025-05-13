import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, Box, TextField, Button, Paper, Alert, Chip,
  Container, Grid, useTheme, alpha, Card, CardContent,
  InputAdornment, Divider, CardHeader, Stack, IconButton, FormHelperText
} from '@mui/material';
import axios from 'axios';

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CodeIcon from '@mui/icons-material/Code';
import CalculateIcon from '@mui/icons-material/Calculate';
import DevicesIcon from '@mui/icons-material/Devices';
import ScienceIcon from '@mui/icons-material/Science';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import SendIcon from '@mui/icons-material/Send';
import CancelIcon from '@mui/icons-material/Cancel';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import DescriptionIcon from '@mui/icons-material/Description';
import PhotoIcon from '@mui/icons-material/Photo';
import CloseIcon from '@mui/icons-material/Close';

const CreateSolutionPage = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [content, setContent] = useState('');
  const [images, setImages] = useState([]);
  const [imagesPreviews, setImagesPreviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();
  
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
  
  useEffect(() => {
    // Real API call to fetch problem details
    const fetchProblem = async () => {
      try {
        const response = await axios.get(`/api/problems/${id}`);
        setProblem(response.data.problem);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch problem details: ' + (err.response?.data?.message || err.message));
        setLoading(false);
      }
    };
    
    fetchProblem();
  }, [id]);
  
  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    
    // Check file size and type
    const invalidFiles = selectedFiles.filter(file => {
      const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      return !isValidType || !isValidSize;
    });
    
    if (invalidFiles.length > 0) {
      setError('Some files were not added. Please only upload images smaller than 5MB.');
      const validFiles = selectedFiles.filter(file => {
        const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'].includes(file.type);
        const isValidSize = file.size <= 5 * 1024 * 1024;
        return isValidType && isValidSize;
      });
      addValidFiles(validFiles);
    } else {
      addValidFiles(selectedFiles);
    }
  };
  
  const addValidFiles = (validFiles) => {
    // Limit to max 5 images total
    const newFiles = [...images, ...validFiles].slice(0, 5);
    setImages(newFiles);
    
    // Generate previews
    const newPreviews = newFiles.map(file => URL.createObjectURL(file));
    setImagesPreviews(newPreviews);
  };
  
  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
    
    const newPreviews = [...imagesPreviews];
    URL.revokeObjectURL(newPreviews[index]); // Clean up memory
    newPreviews.splice(index, 1);
    setImagesPreviews(newPreviews);
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content) {
      setError('Please provide a solution');
      return;
    }
    
    setSubmitting(true);
    setError('');
    
    try {
      // Create form data for multipart/form-data (for file uploads)
      const formData = new FormData();
      formData.append('content', content);
      formData.append('problemId', id);
      
      // Append each image file
      images.forEach(image => {
        formData.append('images', image);
      });
      
      // Submit solution to the real API with multipart/form-data
      await axios.post('/api/solutions', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setSuccess(true);
      setSubmitting(false);
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate(`/problems/${id}`);
      }, 1500);
    } catch (err) {
      setError('Failed to submit solution: ' + (err.response?.data?.message || err.message));
      setSubmitting(false);
    }
  };
  
  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5">Loading problem details...</Typography>
        </Box>
      </Container>
    );
  }
  
  if (error && !problem) {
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
            sx={{ mt: 2, borderRadius: 2 }}
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/problems')}
          >
            Back to Problems
          </Button>
        </Box>
      </Container>
    );
  }
  
  // Check if problem is still open for solutions
  if (problem.status !== 'Open') {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 4 }}>
          <Alert 
            severity="warning" 
            sx={{ 
              mb: 3,
              borderRadius: 2,
              '& .MuiAlert-message': { fontWeight: 500 } 
            }}
          >
            This problem is marked as {problem.status} and is no longer accepting new solutions.
          </Alert>
          <Button 
            variant="contained"
            startIcon={<ArrowBackIcon />}
            sx={{ borderRadius: 2 }}
            onClick={() => navigate(`/problems/${id}`)}
          >
            Back to Problem
          </Button>
        </Box>
      </Container>
    );
  }
  
  const formattedDate = new Date(problem.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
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
            onClick={() => navigate(`/problems/${id}`)}
          >
            Back to Problem
          </Button>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <LightbulbOutlinedIcon sx={{ mr: 1.5, fontSize: '2.2rem' }} />
                <Typography 
                  variant="h4" 
                  component="h1" 
                  fontWeight="bold"
                >
                  Submit a Solution
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 400, opacity: 0.9, ml: 0.5 }}>
                Share your expertise and help solve this problem
              </Typography>
            </Grid>
          </Grid>
        </Container>
      </Box>
      
      <Container maxWidth="lg">
        {error && (
          <Alert 
            severity="error" 
            sx={{ 
              mb: 4, 
              borderRadius: 2,
              '& .MuiAlert-message': { fontWeight: 500 } 
            }}
          >
            {error}
          </Alert>
        )}
        
        {success && (
          <Alert 
            severity="success" 
            sx={{ 
              mb: 4, 
              borderRadius: 2,
              '& .MuiAlert-message': { fontWeight: 500 } 
            }}
          >
            Solution submitted successfully! Redirecting...
          </Alert>
        )}
        
        <Grid container spacing={4}>
          <Grid item xs={12} lg={4}>
            <Box 
              component="aside" 
              sx={{ 
                position: { xs: 'static', lg: 'sticky' },
                top: 24
              }}
            >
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
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <Typography variant="h6" fontWeight="600">
                        Problem Details
                      </Typography>
                    </Box>
                  }
                  sx={{ 
                    px: 3, 
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    bgcolor: alpha(theme.palette.primary.light, 0.05)
                  }}
                />
                
                <CardContent sx={{ p: 3 }}>
                  <Typography 
                    variant="h6" 
                    gutterBottom
                    fontWeight="600"
                  >
                    {problem.title}
                  </Typography>
                  
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    <Chip 
                      icon={getCategoryIcon(problem.category)}
                      label={problem.category} 
                      size="small" 
                      sx={{ fontWeight: 500 }}
                    />
                    
                    {problem.tags?.length > 0 && problem.tags.map((tag, index) => (
                      <Chip 
                        key={index}
                        label={tag} 
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.75rem' }} 
                      />
                    ))}
                  </Box>
                  
                  <Typography 
                    variant="body2" 
                    sx={{ mb: 2, color: 'text.secondary' }} 
                  >
                    {problem.description?.length > 200 
                      ? `${problem.description.substring(0, 200)}...` 
                      : problem.description}
                  </Typography>
                  
                  {problem.description?.length > 200 && (
                    <Button 
                      onClick={() => navigate(`/problems/${id}`)} 
                      sx={{ 
                        fontSize: '0.75rem', 
                        textTransform: 'none',
                        fontWeight: 600
                      }}
                    >
                      Read full description
                    </Button>
                  )}
                </CardContent>
              </Card>
              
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
                      Solution Guidelines
                    </Typography>
                  }
                  sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}
                />
                <CardContent>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="subtitle1" fontWeight="600" gutterBottom>
                      Tips for a Great Solution:
                    </Typography>
                    <Typography variant="body2" component="ul" sx={{ pl: 2 }}>
                      <li>Be clear and concise in your explanation</li>
                      <li>Include code snippets if applicable</li>
                      <li>Explain your thought process and approach</li>
                      <li>Provide references or resources if relevant</li>
                      <li>Add images to illustrate your solution</li>
                      <li>Test your solution before submitting</li>
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Grid>
          
          <Grid item xs={12} lg={8}>
            <Card 
              elevation={1} 
              sx={{ 
                borderRadius: 3,
                overflow: 'hidden',
                boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
              }}
            >
              <CardHeader
                title={
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Typography variant="h6" fontWeight="600">
                      Your Solution
                    </Typography>
                  </Box>
                }
                sx={{ 
                  px: 3, 
                  borderBottom: `1px solid ${theme.palette.divider}`,
                  bgcolor: alpha(theme.palette.primary.light, 0.05)
                }}
              />
              
              <CardContent sx={{ p: 3 }}>
                <Box component="form" onSubmit={handleSubmit} noValidate encType="multipart/form-data">
                  <TextField
                    required
                    fullWidth
                    id="content"
                    label="Your Solution"
                    name="content"
                    multiline
                    rows={10}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    disabled={submitting || success}
                    InputProps={{
                      startAdornment: content.length === 0 ? (
                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5, ml: 0.5, mr: 1 }}>
                          <DescriptionIcon color="action" />
                        </InputAdornment>
                      ) : null,
                      sx: { borderRadius: 2 }
                    }}
                    helperText="Provide a detailed solution to the problem. Include code snippets, explanations, or step-by-step instructions as needed."
                  />
                  
                  {/* Image Upload Section */}
                  <Box sx={{ mt: 3, mb: 3 }}>
                    <Typography variant="subtitle1" fontWeight="500" gutterBottom sx={{ ml: 0.5, mb: 2 }}>
                      Add Images (Optional)
                    </Typography>
                    
                    {/* Image Previews */}
                    {imagesPreviews.length > 0 && (
                      <Box sx={{ mb: 3 }}>
                        <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ mb: 2 }}>
                          {imagesPreviews.map((preview, index) => (
                            <Box 
                              key={index} 
                              sx={{ 
                                position: 'relative',
                                width: 100,
                                height: 100,
                                mb: 2
                              }}
                            >
                              <img 
                                src={preview} 
                                alt={`Preview ${index + 1}`} 
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  borderRadius: 8,
                                  border: `1px solid ${theme.palette.divider}`
                                }}
                              />
                              <IconButton
                                size="small"
                                onClick={() => removeImage(index)}
                                sx={{
                                  position: 'absolute',
                                  top: -10,
                                  right: -10,
                                  bgcolor: theme.palette.background.paper,
                                  boxShadow: 1,
                                  '&:hover': {
                                    bgcolor: theme.palette.error.light,
                                    color: theme.palette.error.contrastText
                                  }
                                }}
                              >
                                <CloseIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          ))}
                        </Stack>
                      </Box>
                    )}
                    
                    {/* Upload Button */}
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<PhotoIcon />}
                      sx={{ 
                        borderRadius: 2, 
                        py: 1,
                        borderStyle: 'dashed'
                      }}
                      disabled={submitting || success || images.length >= 5}
                    >
                      {images.length === 0 ? 'Upload Images' : 'Add More Images'}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={handleImageChange}
                      />
                    </Button>
                    
                    <FormHelperText sx={{ ml: 1.5 }}>
                      You can upload up to 5 images (max 5MB each). Supported formats: JPEG, PNG, GIF, WebP.
                    </FormHelperText>
                  </Box>
                  
                  <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                    <Button
                      type="button"
                      variant="outlined"
                      color="inherit"
                      startIcon={<CancelIcon />}
                      onClick={() => navigate(`/problems/${id}`)}
                      disabled={submitting || success}
                      sx={{ borderRadius: 2 }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<SendIcon />}
                      disabled={submitting || success}
                      sx={{ 
                        borderRadius: 2,
                        px: 4,
                        fontWeight: 600,
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.35)}`
                      }}
                    >
                      {submitting ? 'Submitting...' : 'Submit Solution'}
                    </Button>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </>
  );
};

export default CreateSolutionPage;