import React, { useState, useEffect } from 'react';
import {
  Typography, Box, Paper, Button, TextField, Dialog,
  DialogTitle, DialogContent, DialogActions, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, FormControl, InputLabel, Select, MenuItem,
  Grid, Alert, Snackbar, Container, useTheme, alpha, Card, CardContent
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StorageIcon from '@mui/icons-material/Storage';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const CATEGORIES = [
  { id: 'browsers', name: 'Web Browsers' },
  { id: 'development', name: 'Development Tools' },
  { id: 'guides', name: 'Installation Guides' },
  { id: 'utilities', name: 'Utility Software' },
  { id: 'troubleshooting', name: 'Troubleshooting Guides' }
];

const INITIAL_RESOURCE = {
  name: '',
  description: '',
  link: '#', 
  category: '',
  tags: '',
  type: 'application',
  size: '',
  lastUpdated: new Date().toISOString().split('T')[0]
};

const AdminResourcesPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const [resources, setResources] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentResource, setCurrentResource] = useState(INITIAL_RESOURCE);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [confirmDeleteDialog, setConfirmDeleteDialog] = useState({ open: false, resource: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const isAdmin = currentUser && currentUser.role === 'admin';
  const API_URL = '/api/resources';

  const loadResources = async () => {
    if (!isAdmin) return;
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(API_URL);
      setResources(response.data.map(r => ({ ...r, id: r._id, tags: Array.isArray(r.tags) ? r.tags : [] })));
      setLoading(false);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message;
      setError('Failed to load resources: ' + errMsg);
      setSnackbar({ open: true, message: 'Error loading resources: ' + errMsg, severity: 'error' });
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadResources();
    } else {
      setLoading(false);
      setError('Access Denied: You do not have permission to manage resources.');
    }
  }, [isAdmin]);

  const handleOpenDialog = (resource = null) => {
    if (resource) {
      setEditMode(true);
      setCurrentResource({
        ...resource,
        tags: Array.isArray(resource.tags) ? resource.tags.join(', ') : '',
        lastUpdated: resource.lastUpdated ? new Date(resource.lastUpdated).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
      });
    } else {
      setEditMode(false);
      setCurrentResource(INITIAL_RESOURCE);
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentResource(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveResource = async () => {
    if (!currentUser) {
      setSnackbar({ open: true, message: 'Authentication error. Please log in again.', severity: 'error' });
      return;
    }
    
    if (!isAdmin) {
      setSnackbar({ open: true, message: 'You do not have permission to perform this action.', severity: 'error' });
      return;
    }
    
    if (!currentResource.name || !currentResource.category || !currentResource.link) {
      setSnackbar({ open: true, message: 'Name, Category, and Link are required fields.', severity: 'error' });
      return;
    }

    const tagsArray = typeof currentResource.tags === 'string' 
      ? currentResource.tags.split(',').map(tag => tag.trim()).filter(tag => tag) 
      : (Array.isArray(currentResource.tags) ? currentResource.tags : []);
    
    const resourceData = {
      ...currentResource,
      tags: tagsArray
    };
    const { id, ...dataToSend } = resourceData; 

    try {
      if (editMode) {
        const response = await axios.put(`${API_URL}/${currentResource.id}`, dataToSend);
        console.log('Update response:', response.data);
      } else {
        const response = await axios.post(API_URL, dataToSend);
        console.log('Create response:', response.data);
      }
      loadResources();
      setDialogOpen(false);
      setSnackbar({ open: true, message: `Resource ${editMode ? 'updated' : 'added'} successfully.`, severity: 'success' });
    } catch (err) {
      console.error('API error:', err.response?.data || err.message);
      const errMsg = err.response?.data?.message || err.response?.data?.error || err.message;
      setSnackbar({ open: true, message: `Failed to ${editMode ? 'update' : 'add'} resource: ${errMsg}`, severity: 'error' });
    }
  };

  const handleConfirmDelete = (resource) => {
    setConfirmDeleteDialog({ open: true, resource });
  };

  const handleDeleteResource = async () => {
    if (!currentUser) {
      setSnackbar({ open: true, message: 'Authentication error. Please log in again.', severity: 'error' });
      return;
    }
    const resourceToDelete = confirmDeleteDialog.resource;
    if (!resourceToDelete) return;

    try {
      await axios.delete(`${API_URL}/${resourceToDelete.id}`);
      loadResources();
      setConfirmDeleteDialog({ open: false, resource: null });
      setSnackbar({ open: true, message: 'Resource deleted successfully.', severity: 'success' });
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message;
      setSnackbar({ open: true, message: `Failed to delete resource: ${errMsg}`, severity: 'error' });
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  if (!isAdmin && !loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ py: 8, textAlign: 'center' }}>
          <Alert 
            severity="error" 
            sx={{ 
              mb: 4, 
              borderRadius: 2,
              '& .MuiAlert-message': { fontWeight: 500 } 
            }}
          >
            {error || 'You do not have permission to access this page. Only administrators can manage resources.'}
          </Alert>
          <Button 
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/resources')}
            variant="contained"
            sx={{ borderRadius: 2 }}
          >
            Back to Resources
          </Button>
        </Box>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5">Loading resources...</Typography>
        </Box>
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
            onClick={() => navigate('/resources')}
          >
            Back to Resources
          </Button>
          
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <StorageIcon sx={{ mr: 1.5, fontSize: '2.2rem' }} />
                <Typography 
                  variant="h4" 
                  component="h1" 
                  fontWeight="bold"
                >
                  Manage Resources
                </Typography>
              </Box>
              <Typography variant="h6" sx={{ fontWeight: 400, opacity: 0.9, ml: 0.5 }}>
                Add, edit, or delete resources for your platform
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
              <Button 
                startIcon={<AddIcon />} 
                variant="contained"
                onClick={() => handleOpenDialog()} 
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
                Add New Resource
              </Button>
            </Grid>
          </Grid>
        </Container>
      </Box>
      
      <Container maxWidth="lg">
        {error && !loading && resources.length === 0 && (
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
            <Typography variant="h6" fontWeight="600">
              Resources
            </Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead sx={{ bgcolor: alpha(theme.palette.primary.light, 0.02) }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Category</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Description</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Size</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Last Updated</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 600 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {resources.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      {error ? "Error loading data. " + error : "No resources found. Add your first resource using the button above."}
                    </TableCell>
                  </TableRow>
                ) : (
                  resources.map((resource) => (
                    <TableRow key={resource.id} hover sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                      <TableCell sx={{ fontWeight: 500 }}>{resource.name}</TableCell>
                      <TableCell>
                        <Chip 
                          label={CATEGORIES.find(c => c.id === resource.category)?.name || resource.category}
                          size="small"
                          sx={{ fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell sx={{ maxWidth: 300 }}>{resource.description}</TableCell>
                      <TableCell>{resource.size}</TableCell>
                      <TableCell>{resource.lastUpdated ? new Date(resource.lastUpdated).toLocaleDateString() : 'N/A'}</TableCell>
                      <TableCell align="center">
                        <IconButton 
                          color="primary" 
                          size="small"
                          onClick={() => handleOpenDialog(resource)}
                          sx={{ mr: 1 }}
                        >
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton 
                          color="error" 
                          size="small"
                          onClick={() => handleConfirmDelete(resource)}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
        
        {/* Add/Edit Resource Dialog */}
        <Dialog 
          open={dialogOpen} 
          onClose={handleCloseDialog} 
          maxWidth="md" 
          fullWidth 
          PaperProps={{
            sx: {
              borderRadius: 3,
            }
          }}
        >
          <DialogTitle sx={{ borderBottom: `1px solid ${theme.palette.divider}`, fontWeight: 600 }}>
              {editMode ? 'Edit Resource' : 'Add New Resource'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  name="name"
                  label="Resource Name"
                  value={currentResource.name}
                  onChange={handleInputChange}
                  fullWidth
                  required
                  InputProps={{ sx: { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth required>
                  <InputLabel>Category</InputLabel>
                  <Select
                    name="category"
                    value={currentResource.category}
                    onChange={handleInputChange}
                    label="Category"
                    sx={{ borderRadius: 2 }}
                  >
                    {CATEGORIES.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="description"
                  label="Description"
                  value={currentResource.description}
                  onChange={handleInputChange}
                  fullWidth
                  multiline
                  rows={2}
                  InputProps={{ sx: { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  name="link"
                  label="Download Link"
                  value={currentResource.link}
                  onChange={handleInputChange}
                  fullWidth
                  required
                  helperText={currentResource.link === '#' ? "Enter a direct download link or leave '#' as a placeholder." : "Direct download link."}
                  InputProps={{ sx: { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Resource Type</InputLabel>
                  <Select
                    name="type"
                    value={currentResource.type}
                    onChange={handleInputChange}
                    label="Resource Type"
                    sx={{ borderRadius: 2 }}
                  >
                    <MenuItem value="application">Application</MenuItem>
                    <MenuItem value="guide">Guide/Document</MenuItem>
                    <MenuItem value="tool">Tool</MenuItem>
                    <MenuItem value="other">Other</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  name="size"
                  label="File Size (e.g., 1.5 MB)"
                  value={currentResource.size}
                  onChange={handleInputChange}
                  fullWidth
                  InputProps={{ sx: { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  name="lastUpdated"
                  label="Last Updated"
                  type="date"
                  value={currentResource.lastUpdated}
                  onChange={handleInputChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  InputProps={{ sx: { borderRadius: 2 } }}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  name="tags"
                  label="Tags"
                  value={currentResource.tags}
                  onChange={handleInputChange}
                  fullWidth
                  helperText="Comma-separated tags (e.g., 64-bit, browser, pdf)"
                  InputProps={{ sx: { borderRadius: 2 } }}
                />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button 
              onClick={handleCloseDialog}
              sx={{ borderRadius: 2 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSaveResource} 
              color="primary" 
              variant="contained"
              sx={{ 
                borderRadius: 2,
                px: 3,
                fontWeight: 600,
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.25)}`
              }}
            >
              {editMode ? 'Update Resource' : 'Add Resource'}
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Confirm Delete Dialog */}
        <Dialog 
          open={confirmDeleteDialog.open} 
          onClose={() => setConfirmDeleteDialog({ open: false, resource: null })}
          PaperProps={{
            sx: {
              borderRadius: 3,
              maxWidth: 400
            }
          }}
        >
          <DialogTitle sx={{ borderBottom: `1px solid ${theme.palette.divider}`, fontWeight: 600 }}>
              Confirm Deletion
          </DialogTitle>
          <DialogContent sx={{ pt: 3, pb: 1 }}>
            <Typography>
              Are you sure you want to delete the resource "{confirmDeleteDialog.resource?.name}"? 
              This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button 
              onClick={() => setConfirmDeleteDialog({ open: false, resource: null })}
              sx={{ borderRadius: 2 }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleDeleteResource} 
              color="error" 
              variant="contained"
              sx={{ borderRadius: 2 }}
            >
              Delete
            </Button>
          </DialogActions>
        </Dialog>
        
        {/* Snackbar for notifications */}
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert 
            onClose={handleCloseSnackbar} 
            severity={snackbar.severity}
            variant="filled"
            sx={{ 
              width: '100%',
              borderRadius: 2,
              fontWeight: 500
            }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </>
  );
};

export default AdminResourcesPage;
