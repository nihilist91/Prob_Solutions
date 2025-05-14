import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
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

// Remove hardcoded categories
// const CATEGORIES = ['Technology', 'Science', 'Mathematics', 'Programming', 'Business', 'Other'];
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
  
  // New state variables for categories
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [newCategoryDialog, setNewCategoryDialog] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDescription, setNewCategoryDescription] = useState('');
  const [categoryError, setCategoryError] = useState('');
  
  const navigate = useNavigate();
  const theme = useTheme();
  const IMGBB_API_KEY = import.meta.env.VITE_IMGBB_API_KEY;
  const [isDragging, setIsDragging] = useState(false);
  const dropZoneRef = useRef(null);
  
  // Check if API key is available
  useEffect(() => {
    if (!IMGBB_API_KEY) {
      setError('Image upload is not configured properly. Please contact the administrator.');
    }
  }, [IMGBB_API_KEY]);
  
  // Add new useEffect to fetch categories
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
  
  // Fetch existing problem data
  useEffect(() => {
    const fetchProblem = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/problems/${id}`);
        const problem = response.data.problem;
        
        setTitle(problem.title);
        setDescription(problem.description);
        
        // Handle category - it could be an object with _id and name or just an id string
        if (problem.category) {
          if (typeof problem.category === 'object' && problem.category._id) {
            setCategory(problem.category._id);
          } else {
            setCategory(problem.category);
          }
        }
        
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
  
  // Add function to handle creating a new category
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
      // Prepare form data for image upload
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('status', status);
      
      // Convert comma-separated tags to array
      const tagsArray = tags.split(',')
        .map(tag => tag.trim())
        .filter(tag => tag.length > 0);
      formData.append('tags', JSON.stringify(tagsArray));
      
      // Specify to keep existing images
      formData.append('keepExistingImages', 'true');
      
      let urls = imageUrls;
      
      // Upload new images to ImgBB if there are any
      if (images.length > 0 && images.length !== imageUrls.length) {
        urls = await uploadImagesToImgBB();
      }
      
      // Add image files if any
      images.forEach(image => {
        formData.append('images', image);
      });
      
      // Add image URLs if any
      const allImageUrls = [...existingImageUrls, ...urls];
      if (allImageUrls.length > 0) {
        formData.append('imageUrls', JSON.stringify(allImageUrls));
      }
      
      // Submit update to the API
      await axios.put(`/api/problems/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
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

export default EditProblemPage;