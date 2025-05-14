import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, Box, TextField, Button, Paper, Alert,
  MenuItem, Select, FormControl, InputLabel, FormHelperText,
  Container, Grid, useTheme, alpha, Chip, Card, CardContent,
  InputAdornment, IconButton, Stack, Badge, Dialog, DialogTitle,
  DialogContent, DialogActions, Divider
} from '@mui/material';
import axios from 'axios';

// Icons
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import TitleIcon from '@mui/icons-material/Title';
import DescriptionIcon from '@mui/icons-material/Description';
import CategoryIcon from '@mui/icons-material/Category';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import PhotoIcon from '@mui/icons-material/Photo';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import AddIcon from '@mui/icons-material/Add';

const STATUSES = ['Open', 'Solved', 'Closed'];

const EditProblemPage = () => {
  const { id } = useParams();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('');
  const [tags, setTags] = useState('');
  const [images, setImages] = useState([]);
  const [imagesPreviews, setImagesPreviews] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [existingImageUrls, setExistingImageUrls] = useState([]);
  const [imageUrls, setImageUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();
  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;
  const [isDragging, setIsDragging] = useState(false);
  const dropZoneRef = useRef(null);
  
  // New states for category management
  const [categories, setCategories] = useState([]);
  const [categoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [categoryLoading, setCategoryLoading] = useState(false);

  // Fetch categories when component mounts
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('/api/categories');
        setCategories(response.data);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories: ' + (err.response?.data?.message || err.message));
      }
    };
    
    fetchCategories();
  }, []);

  // Handle new category dialog
  const handleOpenCategoryDialog = () => {
    setCategoryDialogOpen(true);
    setNewCategoryName('');
    setCategoryError('');
  };

  const handleCloseCategoryDialog = () => {
    setCategoryDialogOpen(false);
  };

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      setCategoryError('Category name is required');
      return;
    }

    setCategoryLoading(true);
    setCategoryError('');
    
    try {
      const response = await axios.post('/api/categories', { name: newCategoryName.trim() });
      setCategories([...categories, response.data]);
      setCategory(response.data.name);
      setCategoryDialogOpen(false);
      setCategoryLoading(false);
    } catch (err) {
      setCategoryError('Failed to create category: ' + (err.response?.data?.message || err.message));
      setCategoryLoading(false);
    }
  };
  
  // Check if API key is available
  useEffect(() => {
    if (!IMGBB_API_KEY) {
      setError('Image upload is not configured properly. Please contact the administrator.');
    }
  }, [IMGBB_API_KEY]);
  
  // Fetch existing problem data
  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const response = await axios.get(`/api/problems/${id}`);
        const problem = response.data.problem;
        
        setTitle(problem.title);
        setDescription(problem.description);
        setCategory(problem.category);
        setStatus(problem.status);
        
        // Join tags array back to comma-separated string
        if (problem.tags && Array.isArray(problem.tags)) {
          setTags(problem.tags.join(', '));
        }
        
        // Set existing images
        if (problem.images && problem.images.length > 0) {
          setExistingImages(problem.images);
        }
        
        // Set existing image URLs
        if (problem.imageUrls && problem.imageUrls.length > 0) {
          setExistingImageUrls(problem.imageUrls);
        }
        
        setLoading(false);
      } catch (err) {
        setFetchError('Failed to fetch problem: ' + (err.response?.data?.message || err.message));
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
    const totalExistingImages = existingImages.length + existingImageUrls.length;
    const maxNewImages = Math.max(0, 5 - totalExistingImages);
    const newFiles = [...images, ...validFiles].slice(0, maxNewImages);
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
    
    // Also remove from imageUrls if it exists
    const newImageUrls = [...imageUrls];
    if (newImageUrls[index]) {
      newImageUrls.splice(index, 1);
      setImageUrls(newImageUrls);
    }
  };
  
  const removeExistingImage = (index, type) => {
    if (type === 'local') {
      const newExistingImages = [...existingImages];
      newExistingImages.splice(index, 1);
      setExistingImages(newExistingImages);
    } else if (type === 'remote') {
      const newExistingImageUrls = [...existingImageUrls];
      newExistingImageUrls.splice(index, 1);
      setExistingImageUrls(newExistingImageUrls);
    }
  };
  
  const uploadImagesToImgBB = async () => {
    if (!IMGBB_API_KEY) {
      setError('Image upload is not configured properly. Please contact the administrator.');
      return [];
    }

    setUploadingImages(true);
    const uploadedUrls = [];
    
    try {
      // Upload each image to ImgBB
      for (const image of images) {
        // Convert the image File to base64
        const base64Image = await convertToBase64(image);
        const base64Data = base64Image.split(',')[1]; // Remove the data:image/xxx;base64, part
        
        // Using pure fetch API instead of axios
        const response = await fetch(`https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: `image=${encodeURIComponent(base64Data)}`,
        });
        
        if (!response.ok) {
          throw new Error(`ImgBB API responded with ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        if (data.success) {
          uploadedUrls.push(data.data.url);
        } else {
          throw new Error('Failed to upload image to ImgBB');
        }
      }
      
      setImageUrls(uploadedUrls);
      setUploadingImages(false);
      return uploadedUrls;
    } catch (err) {
      setError('Failed to upload images: ' + err.message);
      setUploadingImages(false);
      throw err;
    }
  };
  
  // Helper function to convert File to base64
  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !description || !category || !status) {
      setError('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Convert comma-separated tags to array
      const tagsArray = tags.split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);
      
      let urls = imageUrls;
      
      // Upload new images to ImgBB if there are any
      if (images.length > 0 && images.length !== imageUrls.length) {
        urls = await uploadImagesToImgBB();
      }
      
      // Combine existing image URLs with new uploaded ones
      const allImageUrls = [...existingImageUrls, ...urls];
      
      // Submit update to the API
      await axios.put(`/api/problems/${id}`, {
        title,
        description,
        category,
        status,
        tags: tagsArray,
        imageUrls: allImageUrls,
        images: existingImages,
        keepExistingImages: true
      });
      
      setSuccess(true);
      setLoading(false);
      
      // Redirect back to the problem page
      setTimeout(() => {
        navigate(`/problems/${id}`);
      }, 1500);
    } catch (err) {
      setError('Failed to update problem: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };
  
  // Drag and drop handlers
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.target === dropZoneRef.current) {
      setIsDragging(false);
    }
  };
  
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (loading || success || uploadingImages || 
        (existingImages.length + existingImageUrls.length + images.length) >= 5) {
      return;
    }
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    // Check file size and type
    const invalidFiles = droppedFiles.filter(file => {
      const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'].includes(file.type);
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      return !isValidType || !isValidSize;
    });
    
    if (invalidFiles.length > 0) {
      setError('Some files were not added. Please only upload images smaller than 5MB.');
      const validFiles = droppedFiles.filter(file => {
        const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'].includes(file.type);
        const isValidSize = file.size <= 5 * 1024 * 1024;
        return isValidType && isValidSize;
      });
      addValidFiles(validFiles);
    } else {
      addValidFiles(droppedFiles);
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
  
  if (fetchError) {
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
          {fetchError}
        </Alert>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(`/problems/${id}`)}
          sx={{ borderRadius: 2 }}
        >
          Back to Problem
        </Button>
      </Container>
    );
  }
  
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
                <HelpOutlineIcon sx={{ mr: 1.5, fontSize: '2.2rem' }} />
                <Typography 
                  variant="h4" 
                  component="h1" 
                  fontWeight="bold"
                >
                  Edit Problem
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 400, opacity: 0.9, ml: 0.5 }}>
                Update your problem details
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
            Problem updated successfully! Redirecting...
          </Alert>
        )}
        
        <Card 
          elevation={1} 
          sx={{ 
            borderRadius: 3,
            overflow: 'hidden',
            boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
          }}
        >
          <Box 
            sx={{ 
              bgcolor: alpha(theme.palette.primary.light, 0.05),
              p: 2,
              borderBottom: `1px solid ${theme.palette.divider}`
            }}
          >
            <Typography variant="h6" fontWeight="600" color="text.primary">
              Problem Details
            </Typography>
          </Box>
          
          <CardContent sx={{ p: 3 }}>
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    id="title"
                    label="Problem Title"
                    name="title"
                    autoFocus
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={loading || success}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <TitleIcon color="action" />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2, py: 0.5 }
                    }}
                    helperText="A clear, concise title for your problem"
                  />
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth required>
                    <InputLabel id="category-label">Category</InputLabel>
                    <Select
                      labelId="category-label"
                      id="category"
                      value={category}
                      label="Category"
                      onChange={(e) => setCategory(e.target.value)}
                      disabled={loading || success}
                      startAdornment={
                        <InputAdornment position="start">
                          <CategoryIcon color="action" />
                        </InputAdornment>
                      }
                      sx={{ borderRadius: 2 }}
                    >
                      {categories.map(cat => (
                        <MenuItem key={cat._id} value={cat.name}>{cat.name}</MenuItem>
                      ))}
                      <Divider />
                      <MenuItem 
                        onClick={(e) => {
                          e.preventDefault();
                          handleOpenCategoryDialog();
                        }}
                        sx={{ 
                          color: theme.palette.primary.main,
                          fontWeight: 500,
                          display: 'flex',
                          alignItems: 'center' 
                        }}
                      >
                        <AddIcon fontSize="small" sx={{ mr: 1 }} />
                        Create New Category
                      </MenuItem>
                    </Select>
                    <FormHelperText>Select the most relevant category</FormHelperText>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <FormControl fullWidth required>
                    <InputLabel id="status-label">Status</InputLabel>
                    <Select
                      labelId="status-label"
                      id="status"
                      value={status}
                      label="Status"
                      onChange={(e) => setStatus(e.target.value)}
                      disabled={loading || success}
                      sx={{ borderRadius: 2 }}
                    >
                      {STATUSES.map(stat => (
                        <MenuItem key={stat} value={stat}>{stat}</MenuItem>
                      ))}
                    </Select>
                    <FormHelperText>Current problem status</FormHelperText>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    id="tags"
                    label="Tags (comma-separated)"
                    name="tags"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    disabled={loading || success}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LocalOfferIcon color="action" />
                        </InputAdornment>
                      ),
                      sx: { borderRadius: 2, py: 0.5 }
                    }}
                    helperText="Optional: Add relevant tags separated by commas (e.g. algorithm, optimization, frontend)"
                  />
                </Grid>
                
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    id="description"
                    label="Problem Description"
                    name="description"
                    multiline
                    rows={8}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={loading || success}
                    InputProps={{
                      startAdornment: description.length === 0 ? (
                        <InputAdornment position="start" sx={{ alignSelf: 'flex-start', mt: 1.5, ml: 0.5, mr: 1 }}>
                          <DescriptionIcon color="action" />
                        </InputAdornment>
                      ) : null,
                      sx: { borderRadius: 2 }
                    }}
                    helperText="Describe your problem in detail. Include all relevant information, what you've tried, and what you're trying to achieve."
                  />
                </Grid>
                
                {/* Existing Images Section */}
                {(existingImages.length > 0 || existingImageUrls.length > 0) && (
                  <Grid item xs={12}>
                    <Box sx={{ mt: 2, mb: 3, p: 2, borderRadius: 2, border: `1px dashed ${theme.palette.divider}` }}>
                      <Typography variant="subtitle1" fontWeight="500" gutterBottom sx={{ ml: 0.5, mb: 2 }}>
                        Existing Images
                      </Typography>
                      <Stack direction="row" spacing={2} flexWrap="wrap" sx={{ mb: 3 }}>
                        {existingImages.map((imageUrl, index) => (
                          <Box 
                            key={`local-${index}`} 
                            sx={{ 
                              position: 'relative',
                              width: 100,
                              height: 100,
                              mb: 2
                            }}
                          >
                            <img 
                              src={imageUrl} 
                              alt={`Existing Image ${index + 1}`} 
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
                              onClick={() => removeExistingImage(index, 'local')}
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
                        
                        {existingImageUrls.map((imageUrl, index) => (
                          <Box 
                            key={`remote-${index}`} 
                            sx={{ 
                              position: 'relative',
                              width: 100,
                              height: 100,
                              mb: 2
                            }}
                          >
                            <img 
                              src={imageUrl} 
                              alt={`Existing Image URL ${index + 1}`} 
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
                              onClick={() => removeExistingImage(index, 'remote')}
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
                  </Grid>
                )}
                
                {/* New Images Section */}
                <Grid item xs={12}>
                  <Box 
                    ref={dropZoneRef}
                    sx={{ 
                      mt: 2, 
                      mb: 3, 
                      p: 2, 
                      borderRadius: 2, 
                      border: `1px dashed ${isDragging ? theme.palette.primary.main : theme.palette.divider}`,
                      backgroundColor: isDragging ? alpha(theme.palette.primary.light, 0.1) : 'transparent',
                      transition: 'all 0.2s ease',
                    }}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                    <Typography variant="subtitle1" fontWeight="500" gutterBottom sx={{ ml: 0.5, mb: 2 }}>
                      Add New Images (Optional)
                    </Typography>
                    
                    {/* Drag & Drop Prompt */}
                    {images.length === 0 && !isDragging && (
                      <Box 
                        onClick={() => document.getElementById('edit-problem-image-upload').click()}
                        sx={{ 
                          display: 'flex', 
                          flexDirection: 'column', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          p: 3,
                          mb: 2,
                          borderRadius: 2,
                          backgroundColor: alpha(theme.palette.background.default, 0.6),
                          border: `1px dashed ${theme.palette.divider}`,
                          cursor: 'pointer',
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.primary.light, 0.05),
                            borderColor: theme.palette.primary.light
                          }
                        }}
                      >
                        <PhotoIcon sx={{ fontSize: 40, color: 'text.secondary', mb: 1 }} />
                        <Typography variant="body1" color="text.secondary" align="center">
                          Drag and drop images here
                        </Typography>
                        <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 1 }}>
                          or
                        </Typography>
                        <Button
                          variant="outlined"
                          size="small"
                          sx={{ 
                            mt: 1,
                            borderRadius: 2, 
                            borderStyle: 'dashed'
                          }}
                        >
                          Browse Files
                        </Button>
                      </Box>
                    )}
                    
                    {/* Upload Button - Now use hidden input with id */}
                    <input
                      id="edit-problem-image-upload"
                      type="file"
                      accept="image/*"
                      multiple
                      hidden
                      onChange={handleImageChange}
                    />
                    
                    {/* Image Previews - Moved here to ensure visibility */}
                    {imagesPreviews.length > 0 && (
                      <Box sx={{ mt: 3, mb: 3 }}>
                        <Typography variant="subtitle2" sx={{ mb: 2 }}>
                          Selected Images:
                        </Typography>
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
                        
                        {/* Manual Upload Button */}
                        {images.length > 0 && images.length !== imageUrls.length && (
                          <Button
                            variant="outlined"
                            color="primary"
                            onClick={uploadImagesToImgBB}
                            startIcon={<CloudUploadIcon />}
                            disabled={uploadingImages || loading || success}
                            sx={{ 
                              mb: 2,
                              borderRadius: 2,
                            }}
                          >
                            {uploadingImages ? 'Uploading...' : 'Upload to Image Host'}
                          </Button>
                        )}
                      </Box>
                    )}
                    
                    {/* Only show this button when images exist or drag area is not shown */}
                    {(images.length > 0 || isDragging) && (
                      <Button
                        variant="outlined"
                        component="label"
                        startIcon={<PhotoIcon />}
                        sx={{ 
                          borderRadius: 2, 
                          py: 1,
                          borderStyle: 'dashed'
                        }}
                        disabled={loading || success || images.length >= 5 || uploadingImages || 
                                 (existingImages.length + existingImageUrls.length + images.length) >= 5}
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
                    )}
                    
                    <FormHelperText sx={{ ml: 1.5, mt: 1 }}>
                      You can upload up to 5 images total (max 5MB each). Supported formats: JPEG, PNG, GIF, WebP.
                      Images will be hosted on ImgBB.
                    </FormHelperText>
                  </Box>
                </Grid>
                
                <Grid item xs={12}>
                  <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                    <Button
                      type="button"
                      variant="outlined"
                      color="inherit"
                      startIcon={<CancelIcon />}
                      onClick={() => navigate(`/problems/${id}`)}
                      disabled={loading || success || uploadingImages}
                      sx={{ borderRadius: 2 }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="contained"
                      startIcon={<SaveIcon />}
                      disabled={loading || success || uploadingImages}
                      sx={{ 
                        borderRadius: 2,
                        px: 4,
                        fontWeight: 600,
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.35)}`
                      }}
                    >
                      {loading ? 'Updating...' : 'Update Problem'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </Container>

      {/* Dialog for creating a new category */}
      <Dialog 
        open={categoryDialogOpen} 
        onClose={handleCloseCategoryDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
          Create New Category
        </DialogTitle>
        <DialogContent sx={{ pt: 3, pb: 1 }}>
          {categoryError && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {categoryError}
            </Alert>
          )}
          <TextField
            autoFocus
            margin="dense"
            id="categoryName"
            label="Category Name"
            type="text"
            fullWidth
            variant="outlined"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            inputProps={{ maxLength: 50 }}
            sx={{ mt: 1 }}
            InputProps={{ sx: { borderRadius: 2 } }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button 
            onClick={handleCloseCategoryDialog} 
            disabled={categoryLoading}
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleCreateCategory} 
            variant="contained"
            disabled={categoryLoading}
            sx={{ 
              borderRadius: 2,
              px: 3 
            }}
          >
            {categoryLoading ? 'Creating...' : 'Create Category'}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default EditProblemPage; 