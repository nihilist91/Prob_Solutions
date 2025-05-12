import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Typography, Box, TextField, Button, Paper, Alert, Chip } from '@mui/material';

const CreateSolutionPage = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [solution, setSolution] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    // Simulated API call to fetch problem details
    // In a real app, this would be replaced with an actual API call
    const fetchProblem = async () => {
      try {
        // Replace with actual API call: const response = await axios.get(`/api/problems/${id}`);
        
        // Simulated data
        const sampleProblem = {
          id: parseInt(id),
          title: 'Sample Problem',
          description: 'This is a detailed description of the problem. It explains the challenge, constraints, and expected outcomes.',
          category: 'Computer Science'
        };
        
        setProblem(sampleProblem);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch problem details');
        setLoading(false);
      }
    };
    
    fetchProblem();
  }, [id]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!solution) {
      setError('Please provide a solution');
      return;
    }
    
    setSubmitting(true);
    setError('');
    
    try {
      // Replace with actual API call: await axios.post(`/api/problems/${id}/solutions`, { content: solution });
      // Simulating API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      setSubmitting(false);
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate(`/problems/${id}`);
      }, 2000);
    } catch (err) {
      setError('Failed to submit solution');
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
  
  return (
    <Box>
      <Button 
        variant="outlined" 
        sx={{ mb: 3 }}
        onClick={() => navigate(`/problems/${id}`)}
      >
        Back to Problem
      </Button>
      
      <Typography variant="h4" component="h1" gutterBottom>
        Submit Solution
      </Typography>
      
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h5" gutterBottom>
          {problem.title}
        </Typography>
        
        <Chip 
          label={problem.category} 
          size="small" 
          sx={{ mb: 2 }} 
        />
        
        <Typography variant="body1" paragraph>
          {problem.description}
        </Typography>
      </Paper>
      
      {error && <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ my: 2 }}>Solution submitted successfully!</Alert>}
      
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Typography variant="h6" gutterBottom>
            Your Solution
          </Typography>
          
          <TextField
            margin="normal"
            required
            fullWidth
            id="solution"
            label="Solution Content"
            name="solution"
            multiline
            rows={8}
            value={solution}
            onChange={(e) => setSolution(e.target.value)}
            disabled={submitting || success}
          />
          
          <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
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