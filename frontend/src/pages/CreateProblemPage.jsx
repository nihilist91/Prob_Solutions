import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, Box, TextField, Button, Paper, Alert,
  MenuItem, Select, FormControl, InputLabel, FormHelperText,
  Container, Grid, useTheme, alpha, Chip, Card, CardContent,
  InputAdornment, IconButton, Stack, Badge, Dialog, DialogTitle,
  DialogContent, DialogActions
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

const CreateProblemPage = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [images, setImages] = useState([]);
  const [imagesPreviews, setImagesPreviews] = useState([]);
  const [imageUrls, setImageUrls] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const theme = useTheme();
  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;
  const [isDragging, setIsDragging] = useState(false);
  const dropZoneRef = useRef(null);
  
  // New state variables for categories
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [newCategoryDialog, setNewCategoryDialog] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [categoryError, setCategoryError] = useState('');
  
  // Check if API key is available
  useEffect(() => {
    if (!IMGBB_API_KEY) {
      setError('Image upload is not configured properly. Please contact the administrator.');
    }
  }, [IMGBB_API_KEY]);
  
  // Fetch categories when component loads
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        const response = await axios.get('/api/categories');
        setCategories(response.data);
        setLoadingCategories(false);
      } catch (err) {
        console.error('Error fetching categories:', err);
        setError('Failed to load categories: ' + (err.response?.data?.message || err.message));
        setLoadingCategories(false);
      }
    };
    
    fetchCategories();
  }, []);
  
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
    
    // Also remove from imageUrls if it exists
    const newImageUrls = [...imageUrls];
    if (newImageUrls[index]) {
      newImageUrls.splice(index, 1);
      setImageUrls(newImageUrls);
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
  
  // Handle creating a new category
  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) {
      setCategoryError('Category name is required');
      return;
    }
    
    try {
      setCategoryError('');
      setLoading(true);
      
      const response = await axios.post('/api/categories', {
        name: newCategoryName.trim(),
        description: newCategoryDescription.trim()
      });
      
      const newCategory = response.data;
      
      // Add to categories list and select it
      setCategories([...categories, newCategory]);
      setCategory(newCategory._id);
      
      // Close dialog
      setNewCategoryDialog(false);
      setNewCategoryName('');
      setNewCategoryDescription('');
      
      setLoading(false);
    } catch (err) {
      console.error('Error creating category:', err);
      setCategoryError('Failed to create category: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !description || !category) {
      setError('Please fill in all required fields');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Prepare form data for image upload
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      
      if (tags) {
        // Convert comma-separated tags to array
        const tagsArray = tags.split(',').map(tag => tag.trim()).filter(tag => tag);
        formData.append('tags', JSON.stringify(tagsArray));
      }
      
      // Add image files if any
      images.forEach(image => {
        formData.append('images', image);
      });
      
      // Add image URLs if any
      if (imageUrls.length > 0) {
        formData.append('imageUrls', JSON.stringify(imageUrls));
      }
      
      const response = await axios.post('/api/problems', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      setSuccess(true);
      setLoading(false);
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate(`/problems/${response.data.problem._id}`);
      }, 2000);
    } catch (err) {
      setError('Failed to create problem: ' + (err.response?.data?.message || err.message));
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
    
    if (loading || success || images.length >= 5 || uploadingImages) {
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
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <HelpOutlineIcon sx={{ mr: 1.5, fontSize: '2.2rem' }} />
                <Typography 
                  variant="h4" 
                  component="h1" 
                  fontWeight="bold"
                >
                  Create a New Problem
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 400, opacity: 0.9, ml: 0.5 }}>
                Share your technical challenge with our community to get solutions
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
            Problem created successfully! Redirecting...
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
                
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required>
                    <InputLabel id="category-label">Category</InputLabel>
                    <Select
                      labelId="category-label"
                      id="category"
                      value={category}
                      label="Category"
                      onChange={(e) => setCategory(e.target.value)}
                      disabled={loading || success || loadingCategories}
                      startAdornment={
                        <InputAdornment position="start">
                          <CategoryIcon color="action" />
                        </InputAdornment>
                      }
                      sx={{ borderRadius: 2 }}
                    >
                      {loadingCategories ? (
                        <MenuItem value="" disabled>Loading categories...</MenuItem>
                      ) : (
                        <>
                          {categories.map(cat => (
                            <MenuItem key={cat._id} value={cat._id}>{cat.name}</MenuItem>
                          ))}
                          <MenuItem 
                            value="create_new"
                            onClick={(e) => {
                              e.preventDefault();
                              setNewCategoryDialog(true);
                            }}
                            sx={{ 
                              color: theme.palette.primary.main,
                              fontWeight: 'bold',
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1
                            }}
                          >
                            <AddIcon fontSize="small" />
                            Create New Category
                          </MenuItem>
                        </>
                      )}
                    </Select>
                    <FormHelperText>Select an existing category or create a new one</FormHelperText>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} md={6}>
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
                
                {/* Image Upload Section */}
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
                    Add Images (Optional)
                  </Typography>
                  
                    {/* Drag & Drop Prompt */}
                    {images.length === 0 && !isDragging && (
                      <Box 
                        onClick={() => document.getElementById('create-problem-image-upload').click()}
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
                    
                    {/* Hidden file input that's triggered by clicking the drop area */}
                    <input
                      id="create-problem-image-upload"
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
                        disabled={loading || success || images.length >= 5 || uploadingImages}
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
                  </Box>
                </Grid>
                
                <Grid item xs={12}>
                  <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                    <Button
                      type="button"
                      variant="outlined"
                      color="inherit"
                      startIcon={<CancelIcon />}
                      onClick={() => navigate('/problems')}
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
                      {loading ? 'Creating...' : 'Create Problem'}
                    </Button>
                  </Box>
                </Grid>
              </Grid>
            </Box>
          </CardContent>
        </Card>
      </Container>
      
      {/* New Category Dialog */}
      <Dialog open={newCategoryDialog} onClose={() => setNewCategoryDialog(false)}>
        <DialogTitle>Create New Category</DialogTitle>
        <DialogContent>
          {categoryError && <Alert severity="error" sx={{ mb: 2 }}>{categoryError}</Alert>}
          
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
            required
            inputProps={{ maxLength: 50 }}
            helperText={`${newCategoryName.length}/50 characters`}
            sx={{ mb: 2 }}
          />
          
          <TextField
            margin="dense"
            id="categoryDescription"
            label="Description (Optional)"
            type="text"
            fullWidth
            variant="outlined"
            value={newCategoryDescription}
            onChange={(e) => setNewCategoryDescription(e.target.value)}
            multiline
            rows={2}
            inputProps={{ maxLength: 200 }}
            helperText={`${newCategoryDescription.length}/200 characters`}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewCategoryDialog(false)}>Cancel</Button>
          <Button 
            onClick={handleCreateCategory}
            variant="contained"
            disabled={!newCategoryName.trim() || loading}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default CreateProblemPage;