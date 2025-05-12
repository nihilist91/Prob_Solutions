import React, { useState, useEffect } from 'react';
import {
  Typography, Box, Paper, Button, TextField, Dialog,
  DialogTitle, DialogContent, DialogActions, IconButton,
  Table, TableBody, TableCell, TableContainer, TableHead,
  TableRow, Chip, FormControl, InputLabel, Select, MenuItem,
  Grid, Alert, Snackbar
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // Import axios

// Mock API functions removed

const CATEGORIES = [
  { id: 'browsers', name: 'Web Browsers' },
  { id: 'development', name: 'Development Tools' },
  { id: 'guides', name: 'Installation Guides' },
  { id: 'utilities', name: 'Utility Software' },
  { id: 'troubleshooting', name: 'Troubleshooting Guides' }
];

const INITIAL_RESOURCE = {
  // id is not needed, MongoDB provides _id
  name: '',
  description: '',
  link: '#', 
  category: '',
  tags: '', // Handled as string in form, array in backend
  type: 'application',
  size: '',
  lastUpdated: new Date().toISOString().split('T')[0]
};

const AdminResourcesPage = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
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
        ...resource, // resource.id is already mapped from _id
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
    if (!currentUser?.token) {
      setSnackbar({ open: true, message: 'Authentication error. Please log in again.', severity: 'error' });
      return;
    }
    if (!currentResource.name || !currentResource.category || !currentResource.link) {
      setSnackbar({ open: true, message: 'Name, Category, and Link are required fields.', severity: 'error' });
      return;
    }

    const resourceData = {
      ...currentResource,
      tags: currentResource.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
    };
    // Remove frontend 'id' if it exists, backend uses _id and will handle it for updates.
    const { id, ...dataToSend } = resourceData; 

    const config = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentUser.token}`
      }
    };

    try {
      if (editMode) {
        await axios.put(`${API_URL}/${currentResource.id}`, dataToSend, config); // currentResource.id is _id
      } else {
        await axios.post(API_URL, dataToSend, config);
      }
      loadResources();
      setDialogOpen(false);
      setSnackbar({ open: true, message: `Resource ${editMode ? 'updated' : 'added'} successfully.`, severity: 'success' });
    } catch (err) {
      const errMsg = err.response?.data?.message || err.message;
      setSnackbar({ open: true, message: `Failed to ${editMode ? 'update' : 'add'} resource: ${errMsg}`, severity: 'error' });
    }
  };

  const handleConfirmDelete = (resource) => {
    setConfirmDeleteDialog({ open: true, resource }); // resource.id is _id
  };

  const handleDeleteResource = async () => {
    if (!currentUser?.token) {
      setSnackbar({ open: true, message: 'Authentication error. Please log in again.', severity: 'error' });
      return;
    }
    const resourceToDelete = confirmDeleteDialog.resource;
    if (!resourceToDelete) return;

    const config = {
      headers: { 'Authorization': `Bearer ${currentUser.token}` }
    };

    try {
      await axios.delete(`${API_URL}/${resourceToDelete.id}`, config); // resourceToDelete.id is _id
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

  if (!isAdmin && !loading) { // Show access denied if not admin and not in initial loading state
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error || 'You do not have permission to access this page. Only administrators can manage resources.'}
        </Alert>
        <Button 
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/resources')}
          variant="outlined"
        >
          Back to Resources
        </Button>
      </Box>
    );
  }

  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5">Loading resources...</Typography>
        {/* Optionally, add a CircularProgress MUI component here */}
      </Box>
    );
  }

  return (
    <Box sx={{ py: 4 }}>
      <Grid container spacing={2} alignItems="center" sx={{ mb: 4 }}>
        <Grid item>
          <Button 
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/resources')}
            variant="outlined"
          >
            Back to Resources
          </Button>
        </Grid>
        <Grid item xs>
          <Typography variant="h4" component="h1">
            Manage Resources
          </Typography>
        </Grid>
        <Grid item>
          <Button 
            startIcon={<AddIcon />} 
            variant="contained" 
            color="primary"
            onClick={() => handleOpenDialog()} // Open dialog for new resource
          >
            Add New Resource
          </Button>
        </Grid>
      </Grid>
      
      {error && !loading && resources.length === 0 && (
        <Alert severity="error" sx={{ mb: 4 }}>{error}</Alert>
      )}
      
      <Paper elevation={3} sx={{ p: 2 }}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Category</TableCell>
                <TableCell>Description</TableCell>
                <TableCell>Size</TableCell>
                <TableCell>Last Updated</TableCell>
                <TableCell>Actions</TableCell>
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
                  <TableRow key={resource.id}> {/* key is now resource.id (which is _id) */}
                    <TableCell>{resource.name}</TableCell>
                    <TableCell>
                      {CATEGORIES.find(c => c.id === resource.category)?.name || resource.category}
                    </TableCell>
                    <TableCell>{resource.description}</TableCell>
                    <TableCell>{resource.size}</TableCell>
                    <TableCell>{resource.lastUpdated ? new Date(resource.lastUpdated).toLocaleDateString() : 'N/A'}</TableCell>
                    <TableCell>
                      <IconButton 
                        color="primary" 
                        size="small"
                        onClick={() => handleOpenDialog(resource)} // Pass the full resource object
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton 
                        color="error" 
                        size="small"
                        onClick={() => handleConfirmDelete(resource)} // Pass the full resource object
                      >
                        <DeleteIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
      
      {/* Add/Edit Resource Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>{editMode ? 'Edit Resource' : 'Add New Resource'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <TextField
                name="name"
                label="Resource Name"
                value={currentResource.name}
                onChange={handleInputChange}
                fullWidth
                required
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
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                name="lastUpdated"
                label="Last Updated"
                type="date"
                value={currentResource.lastUpdated} // Should be YYYY-MM-DD
                onChange={handleInputChange}
                fullWidth
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField
                name="tags"
                label="Tags"
                value={currentResource.tags} // Comma-separated string
                onChange={handleInputChange}
                fullWidth
                helperText="Comma-separated tags (e.g., 64-bit, browser, pdf)"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSaveResource} color="primary" variant="contained">
            {editMode ? 'Update Resource' : 'Add Resource'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Confirm Delete Dialog */}
      <Dialog open={confirmDeleteDialog.open} onClose={() => setConfirmDeleteDialog({ open: false, resource: null })}>
        <DialogTitle>Confirm Deletion</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the resource "{confirmDeleteDialog.resource?.name}"? 
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteDialog({ open: false, resource: null })}>
            Cancel
          </Button>
          <Button onClick={handleDeleteResource} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000} // Increased duration slightly
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} // Centered snackbar
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled" // Filled variant for better visibility
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AdminResourcesPage;
