import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Box, TextField, Button, Paper, Alert, Chip } from '@mui/material';
import axios from 'axios';

const CreateSolutionPage = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  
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
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!content) {
      setError('Please provide a solution');
      return;
    }
    
    setSubmitting(true);
    setError('');
    
    try {
      // Submit solution to the real API
      await axios.post('/api/solutions', { 
        content, 
        problemId: id 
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
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5">Loading problem details...</Typography>
      </Box>
    );
  }
  
  if (error && !problem) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>
    );
  }
  
  if (!problem) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5">Problem not found</Typography>
        <Button 
          variant="contained" 
          sx={{ mt: 2 }}
          onClick={() => navigate('/problems')}
        >
          Back to Problems
        </Button>
      </Box>
    );
  }
  
  // Check if problem is still open for solutions
  if (problem.status !== 'Open') {
    return (
      <Box sx={{ py: 4 }}>
        <Alert severity="warning" sx={{ mb: 3 }}>
          This problem is marked as {problem.status} and is no longer accepting new solutions.
        </Alert>
        <Button 
          variant="contained"
          onClick={() => navigate(`/problems/${id}`)}
        >
          Back to Problem
        </Button>
      </Box>
    );
  }
  
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Submit a Solution
      </Typography>
      
      {error && <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ my: 2 }}>Solution submitted successfully!</Alert>}
      
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="h5" gutterBottom>
            {problem.title}
          </Typography>
          <Chip 
            label={problem.category} 
            size="small" 
            sx={{ mb: 2 }} 
          />
          <Typography variant="body1" paragraph whiteSpace="pre-wrap">
            {problem.description}
          </Typography>
        </Box>
      </Paper>
      
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            margin="normal"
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
          />
          
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate(`/problems/${id}`)}
              disabled={submitting || success}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting || success}
            >
              {submitting ? 'Submitting...' : 'Submit Solution'}
            </Button>
          </Box>
        </Box>
      </Paper>
    </Box>
  );
};

export default CreateSolutionPage;