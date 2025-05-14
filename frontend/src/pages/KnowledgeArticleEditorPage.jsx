import React, { useState, useEffect, useCallback } from 'react';
import { 
  Box, Container, Typography, Paper, TextField, Button, 
  FormControl, InputLabel, MenuItem, Select, Chip, 
  Grid, Alert, CircularProgress, Divider, Breadcrumbs,
  Link, FormHelperText, Autocomplete, Dialog, DialogTitle,
  DialogContent, DialogActions, IconButton, useTheme, alpha,
  FormControlLabel, Switch
} from '@mui/material';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { useDropzone } from 'react-dropzone';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

// Icons
import SaveIcon from '@mui/icons-material/Save';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PublishIcon from '@mui/icons-material/Publish';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import CategoryIcon from '@mui/icons-material/Category';

const KnowledgeArticleEditorPage = () => {
  const { id } = useParams();
  const isEditMode = !!id;
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  
  // Article state
  const [article, setArticle] = useState({
    title: '',
    content: '',
    category: '',
    subcategory: '',
    tags: [],
    relatedProblems: [],
    status: 'draft',
    isPublic: true,
    attachments: []
  });
  
  // UI state
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [availableProblems, setAvailableProblems] = useState([]);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  
  // Editor modules configuration
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike', 'blockquote'],
      [{'list': 'ordered'}, {'list': 'bullet'}, 
       {'indent': '-1'}, {'indent': '+1'}],
      ['link', 'image', 'code-block'],
      ['clean']
    ],
  };
  
  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet', 'indent',
    'link', 'image', 'code-block'
  ];
  
  // Fetch existing article if in edit mode
  useEffect(() => {
    if (isEditMode) {
      const fetchArticle = async () => {
        try {
          const response = await axios.get(`/api/knowledge/${id}`, {
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          });
          
          if (response.data.success) {
            const articleData = response.data.data;
            setArticle({
              title: articleData.title,
              content: articleData.content,
              category: articleData.category,
              subcategory: articleData.subcategory || '',
              tags: articleData.tags || [],
              relatedProblems: articleData.relatedProblems || [],
              status: articleData.status,
              isPublic: articleData.isPublic !== false,
              attachments: articleData.attachments || []
            });
          }
        } catch (error) {
          setErrors({ general: 'Failed to load article: ' + (error.response?.data?.message || error.message) });
        } finally {
          setLoading(false);
        }
      };
      
      fetchArticle();
    }
  }, [id, isEditMode]);
  
  // Fetch problems for related problems selector
  useEffect(() => {
    const fetchProblems = async () => {
      try {
        const response = await axios.get('/api/problems');
        
        if (response.data.success) {
          setAvailableProblems(response.data.problems.map(problem => ({
            id: problem._id,
            title: problem.title
          })));
        }
      } catch (error) {
        console.error('Error fetching problems:', error);
      }
    };
    
    fetchProblems();
  }, []);
  
  // Fetch existing categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get('/api/knowledge/categories');
        
        if (response.data.success) {
          const categoryData = response.data.data;
          setCategories(categoryData.map(cat => cat.name));
          
          // If we have a selected category, set its subcategories
          if (article.category) {
            const selectedCategoryData = categoryData.find(cat => cat.name === article.category);
            if (selectedCategoryData) {
              setSubcategories(selectedCategoryData.subcategories.map(sub => sub.name).filter(Boolean));
            }
          }
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      }
    };
    
    fetchCategories();
  }, [article.category]);
  
  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setArticle(prev => ({ ...prev, [name]: value }));
    
    // Clear error for this field if exists
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };
  
  // Handle rich text editor change
  const handleEditorChange = (content) => {
    setArticle(prev => ({ ...prev, content }));
    
    // Clear error for content if exists
    if (errors.content) {
      setErrors(prev => ({ ...prev, content: undefined }));
    }
  };
  
  // Handle tag input
  const handleAddTag = () => {
    if (tagInput.trim() && !article.tags.includes(tagInput.trim())) {
      setArticle(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()]
      }));
      setTagInput('');
    }
  };
  
  const handleDeleteTag = (tagToDelete) => {
    setArticle(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToDelete)
    }));
  };
  
  // Handle related problems changes
  const handleRelatedProblemsChange = (event, newValue) => {
    setArticle(prev => ({
      ...prev,
      relatedProblems: newValue
    }));
  };
  
  // Handle switch change
  const handleSwitchChange = (e) => {
    const { name, checked } = e.target;
    setArticle(prev => ({ ...prev, [name]: checked }));
  };
  
  // File upload handling with react-dropzone
  const onDrop = useCallback(acceptedFiles => {
    // Here you would typically upload files to your server or cloud storage
    // For demo, we'll just add them to attachments array
    const newAttachments = acceptedFiles.map(file => ({
      name: file.name,
      url: URL.createObjectURL(file),
      type: file.type
    }));
    
    setArticle(prev => ({
      ...prev,
      attachments: [...prev.attachments, ...newAttachments]
    }));
    
    setUploadDialogOpen(false);
  }, []);
  
  const { getRootProps, getInputProps } = useDropzone({ 
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif'],
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    }
  });
  
  // Handle attachment deletion
  const handleDeleteAttachment = (indexToDelete) => {
    setArticle(prev => ({
      ...prev,
      attachments: prev.attachments.filter((_, index) => index !== indexToDelete)
    }));
  };
  
  // Validate form
  const validateForm = () => {
    const newErrors = {};
    
    if (!article.title.trim()) {
      newErrors.title = 'Title is required';
    }
    
    if (!article.content.trim()) {
      newErrors.content = 'Content is required';
    }
    
    if (!article.category.trim()) {
      newErrors.category = 'Category is required';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setSaving(true);
    setSuccess('');
    setErrors({});
    
    try {
      // Format relatedProblems to only include IDs for the API
      const formattedArticle = {
        ...article,
        relatedProblems: article.relatedProblems.map(problem => problem.id)
      };
      
      let response;
      
      if (isEditMode) {
        response = await axios.put(
          `/api/knowledge/${id}`,
          formattedArticle,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
      } else {
        response = await axios.post(
          '/api/knowledge',
          formattedArticle,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
      }
      
      if (response.data.success) {
        setSuccess('Article saved successfully!');
        
        // If this is a new article creation, redirect to the edit page
        if (!isEditMode) {
          navigate(`/knowledge-base/edit/${response.data.data._id}`);
        }
      }
    } catch (error) {
      setErrors({ 
        general: 'Failed to save article: ' + (error.response?.data?.message || error.message) 
      });
    } finally {
      setSaving(false);
    }
  };
  
  // Handle publish action
  const handlePublish = async () => {
    if (!validateForm()) {
      return;
    }
    
    setSaving(true);
    setSuccess('');
    setErrors({});
    
    try {
      // Format relatedProblems to only include IDs for the API
      const articleToPublish = { 
        ...article, 
        status: 'published',
        relatedProblems: article.relatedProblems.map(problem => problem.id)
      };
      
      let response;
      
      if (isEditMode) {
        response = await axios.put(
          `/api/knowledge/${id}`,
          articleToPublish,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
      } else {
        response = await axios.post(
          '/api/knowledge',
          articleToPublish,
          {
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${localStorage.getItem('token')}`
            }
          }
        );
      }
      
      if (response.data.success) {
        setSuccess('Article published successfully!');
        setArticle(prev => ({ ...prev, status: 'published' }));
        
        // If this is a new article creation, redirect to the edit page
        if (!isEditMode) {
          navigate(`/knowledge-base/edit/${response.data.data._id}`);
        }
      }
    } catch (error) {
      setErrors({ 
        general: 'Failed to publish article: ' + (error.response?.data?.message || error.message) 
      });
    } finally {
      setSaving(false);
    }
  };
  
  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', mt: 8 }}>
        <CircularProgress />
      </Box>
    );
  }
  
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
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
        <Typography color="text.primary">
          {isEditMode ? 'Edit Article' : 'Create Article'}
        </Typography>
      </Breadcrumbs>
      
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom fontWeight="700">
            {isEditMode ? 'Edit Knowledge Article' : 'Create Knowledge Article'}
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Share your knowledge and help others solve problems
          </Typography>
        </Box>
        
        <Box>
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            component={RouterLink}
            to="/knowledge-base"
            sx={{ mr: 2, borderRadius: 1.5 }}
          >
            Back to Knowledge Base
          </Button>
          
          <Button
            variant="outlined"
            startIcon={<VisibilityIcon />}
            onClick={() => setPreviewDialogOpen(true)}
            sx={{ borderRadius: 1.5 }}
          >
            Preview
          </Button>
        </Box>
      </Box>
      
      {/* Alert Messages */}
      {errors.general && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errors.general}
        </Alert>
      )}
      
      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}
      
      {/* Article Form */}
      <form onSubmit={handleSubmit}>
        <Grid container spacing={4}>
          {/* Main Content */}
          <Grid item xs={12} md={8}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                mb: 4, 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
              }}
            >
              <Typography variant="h6" gutterBottom fontWeight="600">
                Article Content
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <TextField
                label="Title"
                name="title"
                value={article.title}
                onChange={handleChange}
                fullWidth
                required
                error={!!errors.title}
                helperText={errors.title}
                sx={{ mb: 3 }}
              />
              
              <Typography variant="subtitle2" gutterBottom sx={{ mt: 2, mb: 1 }}>
                Content
              </Typography>
              <Box 
                sx={{ 
                  mb: 3, 
                  '.ql-container': { 
                    borderBottomLeftRadius: 8,
                    borderBottomRightRadius: 8,
                    minHeight: 200
                  },
                  '.ql-toolbar': {
                    borderTopLeftRadius: 8,
                    borderTopRightRadius: 8
                  },
                  ...(errors.content && {
                    '.ql-container, .ql-toolbar': {
                      borderColor: theme.palette.error.main
                    }
                  })
                }}
              >
                <ReactQuill
                  theme="snow"
                  value={article.content}
                  onChange={handleEditorChange}
                  modules={modules}
                  formats={formats}
                />
                {errors.content && (
                  <FormHelperText error>{errors.content}</FormHelperText>
                )}
              </Box>
              
              <Box sx={{ mt: 4 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Attachments
                </Typography>
                <Grid container spacing={2}>
                  {article.attachments.map((attachment, index) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                      <Box 
                        sx={{ 
                          p: 2, 
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between'
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <AttachFileIcon sx={{ mr: 1, color: 'text.secondary' }} />
                          <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                            {attachment.name}
                          </Typography>
                        </Box>
                        <IconButton 
                          size="small"
                          onClick={() => handleDeleteAttachment(index)}
                          aria-label="delete attachment"
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Box>
                    </Grid>
                  ))}
                  <Grid item xs={12} sm={6} md={4}>
                    <Box 
                      sx={{ 
                        p: 2, 
                        border: '1px dashed',
                        borderColor: 'divider',
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        height: '100%',
                        minHeight: 56
                      }}
                      onClick={() => setUploadDialogOpen(true)}
                    >
                      <CloudUploadIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        Add Attachment
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>
          
          {/* Sidebar / Settings */}
          <Grid item xs={12} md={4}>
            <Paper 
              elevation={0} 
              sx={{ 
                p: 3, 
                mb: 4, 
                borderRadius: 2,
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`
              }}
            >
              <Typography variant="h6" gutterBottom fontWeight="600">
                Article Settings
              </Typography>
              <Divider sx={{ mb: 3 }} />
              
              <FormControl fullWidth required sx={{ mb: 3 }} error={!!errors.category}>
                <InputLabel id="category-label">Category</InputLabel>
                <Select
                  labelId="category-label"
                  name="category"
                  value={article.category}
                  label="Category"
                  onChange={handleChange}
                >
                  {categories.map(category => (
                    <MenuItem key={category} value={category}>{category}</MenuItem>
                  ))}
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
                {errors.category && (
                  <FormHelperText>{errors.category}</FormHelperText>
                )}
              </FormControl>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <InputLabel id="subcategory-label">Subcategory</InputLabel>
                <Select
                  labelId="subcategory-label"
                  name="subcategory"
                  value={article.subcategory}
                  label="Subcategory"
                  onChange={handleChange}
                >
                  <MenuItem value="">None</MenuItem>
                  {subcategories.map(subcategory => (
                    <MenuItem key={subcategory} value={subcategory}>{subcategory}</MenuItem>
                  ))}
                  <MenuItem value="Other">Other</MenuItem>
                </Select>
              </FormControl>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Tags
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', mb: 1 }}>
                  {article.tags.map(tag => (
                    <Chip
                      key={tag}
                      label={tag}
                      onDelete={() => handleDeleteTag(tag)}
                      sx={{ m: 0.5, borderRadius: 1 }}
                    />
                  ))}
                </Box>
                <Box sx={{ display: 'flex' }}>
                  <TextField
                    size="small"
                    label="Add a tag"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    fullWidth
                  />
                  <Button 
                    variant="outlined" 
                    onClick={handleAddTag}
                    sx={{ ml: 1, borderRadius: 1 }}
                  >
                    Add
                  </Button>
                </Box>
              </FormControl>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Related Problems
                </Typography>
                <Autocomplete
                  multiple
                  options={availableProblems}
                  getOptionLabel={(option) => option.title}
                  value={article.relatedProblems}
                  onChange={handleRelatedProblemsChange}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="Select related problems"
                      placeholder="Related problems"
                    />
                  )}
                  isOptionEqualToValue={(option, value) => option.id === value.id}
                  renderTags={(value, getTagProps) =>
                    value.map((option, index) => (
                      <Chip
                        label={option.title}
                        {...getTagProps({ index })}
                        sx={{ borderRadius: 1 }}
                      />
                    ))
                  }
                />
              </FormControl>
              
              <FormControl fullWidth sx={{ mb: 3 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Visibility
                </Typography>
                <FormControlLabel
                  control={
                    <Switch
                      name="isPublic"
                      checked={article.isPublic}
                      onChange={handleSwitchChange}
                      color="primary"
                    />
                  }
                  label="Public"
                />
                <FormHelperText>
                  {article.isPublic 
                    ? 'This article will be visible to all users' 
                    : 'This article will only be visible to authenticated users'}
                </FormHelperText>
              </FormControl>
              
              <Box sx={{ mt: 4 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Status: <Chip 
                    label={article.status.charAt(0).toUpperCase() + article.status.slice(1)} 
                    color={article.status === 'published' ? 'success' : 'default'}
                    size="small"
                    sx={{ ml: 1, borderRadius: 1 }}
                  />
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<SaveIcon />}
                    type="submit"
                    disabled={saving}
                    fullWidth
                    sx={{ mb: 2, borderRadius: 1.5 }}
                  >
                    {saving ? 'Saving...' : 'Save Draft'}
                  </Button>
                  
                  <Button
                    variant="contained"
                    color="secondary"
                    startIcon={<PublishIcon />}
                    onClick={handlePublish}
                    disabled={saving}
                    fullWidth
                    sx={{ borderRadius: 1.5 }}
                  >
                    {saving ? 'Publishing...' : 'Publish'}
                  </Button>
                </Box>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </form>
      
      {/* Upload Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          Upload Attachments
          <IconButton
            aria-label="close"
            onClick={() => setUploadDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Box 
            {...getRootProps()} 
            sx={{ 
              border: '2px dashed', 
              borderColor: 'divider',
              borderRadius: 2,
              p: 6,
              textAlign: 'center',
              cursor: 'pointer',
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.05)
              }
            }}
          >
            <input {...getInputProps()} />
            <CloudUploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" gutterBottom>
              Drag files here or click to browse
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Supported file types: Images, PDF, DOC, DOCX, TXT
            </Typography>
          </Box>
        </DialogContent>
      </Dialog>
      
      {/* Preview Dialog */}
      <Dialog 
        open={previewDialogOpen} 
        onClose={() => setPreviewDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
        scroll="paper"
      >
        <DialogTitle>
          Preview
          <IconButton
            aria-label="close"
            onClick={() => setPreviewDialogOpen(false)}
            sx={{ position: 'absolute', right: 8, top: 8 }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="h4" gutterBottom>
            {article.title || 'Untitled Article'}
          </Typography>
          
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
            {article.category && (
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
            )}
            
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
            
            {article.tags.map(tag => (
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
          </Box>
          
          <Box 
            className="ql-editor" 
            sx={{ 
              p: 0,
              '& pre': {
                backgroundColor: theme.palette.grey[100],
                p: 2,
                borderRadius: 1
              },
              '& blockquote': {
                borderLeft: `4px solid ${theme.palette.grey[300]}`,
                pl: 2,
                color: theme.palette.text.secondary
              },
              '& img': {
                maxWidth: '100%',
                height: 'auto'
              },
              '& a': {
                color: theme.palette.primary.main
              }
            }}
            dangerouslySetInnerHTML={{ __html: article.content }}
          />
          
          {article.attachments.length > 0 && (
            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" gutterBottom>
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
                        color: 'inherit'
                      }}
                    >
                      <AttachFileIcon sx={{ mr: 1, color: 'text.secondary' }} />
                      <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                        {attachment.name}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPreviewDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default KnowledgeArticleEditorPage; 