import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, Box, TextField, Button, Paper, Alert,
  MenuItem, Select, FormControl, InputLabel, FormHelperText 
} from '@mui/material';
import axios from 'axios';

const CATEGORIES = ['Technology', 'Science', 'Mathematics', 'Programming', 'Business', 'Other'];

const CreateProblemPage = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !description || !category) {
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
      
      // Submit to the real API
      const response = await axios.post('/api/problems', { 
        title, 
        description, 
        category,
        tags: tagsArray
      });
      
      setSuccess(true);
      setLoading(false);
      
      // Redirect to the new problem page
      setTimeout(() => {
        navigate(`/problems/${response.data.problem._id}`);
      }, 1500);
    } catch (err) {
      setError('Failed to create problem: ' + (err.response?.data?.message || err.message));
      setLoading(false);
    }
  };
  
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Create a New Problem
      </Typography>
      
      {error && <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ my: 2 }}>Problem created successfully!</Alert>}
      
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            margin="normal"
            required
            fullWidth
            id="title"
            label="Problem Title"
            name="title"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading || success}
          />
          
          <FormControl fullWidth margin="normal" required>
            <InputLabel id="category-label">Category</InputLabel>
            <Select
              labelId="category-label"
              id="category"
              value={category}
              label="Category"
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading || success}
            >
              {CATEGORIES.map(cat => (
                <MenuItem key={cat} value={cat}>{cat}</MenuItem>
              ))}
            </Select>
          </FormControl>
          
          <TextField
            margin="normal"
            fullWidth
            id="tags"
            label="Tags (comma-separated)"
            name="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            disabled={loading || success}
            helperText="Optional: Add relevant tags separated by commas (e.g. algorithm, optimization, frontend)"
          />
          
          <TextField
            margin="normal"
            required
            fullWidth
            id="description"
            label="Problem Description"
            name="description"
            multiline
            rows={6}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading || success}
          />
          
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate('/problems')}
              disabled={loading || success}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={loading || success}
            >
              {loading ? 'Creating...' : 'Create Problem'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default CreateProblemPage;