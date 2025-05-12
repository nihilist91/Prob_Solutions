import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Button, Grid, Card, CardContent, 
  CardActions, Chip, Alert 
} from '@mui/material';

const ProblemListPage = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    // Simulated API call to fetch problems
    // In a real app, this would be replaced with an actual API call
    const fetchProblems = async () => {
      try {
        // Replace with actual API call: const response = await axios.get('/api/problems');
        // Simulated data
        const sampleProblems = [
          { id: 1, title: 'Algorithm Optimization', category: 'Computer Science', createdAt: new Date(), solutionCount: 5 },
          { id: 2, title: 'Database Design Challenge', category: 'Database', createdAt: new Date(), solutionCount: 3 },
          { id: 3, title: 'UI/UX Improvement', category: 'Design', createdAt: new Date(), solutionCount: 2 }
        ];
        
        setProblems(sampleProblems);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch problems');
        setLoading(false);
      }
    };
    
    fetchProblems();
  }, []);
  
  const navigate = useNavigate();
  
  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5">Loading problems...</Typography>
      </Box>
    );
  }
  
  if (error) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>
    );
  }
  
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" component="h1">
          Problems
        </Typography>
        <Button 
          variant="contained" 
          color="primary"
          onClick={() => navigate('/problems/create')}
        >
          Create Problem
        </Button>
      </Box>
      
      <Grid container spacing={3}>
        {problems.map((problem) => (
          <Grid item xs={12} md={6} lg={4} key={problem.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="h6" component="h2" gutterBottom>
                  {problem.title}
                </Typography>
                <Chip 
                  label={problem.category} 
                  size="small" 
                  sx={{ mb: 2 }} 
                />
                <Typography variant="body2" color="text.secondary">
                  Posted on: {new Date(problem.createdAt).toLocaleDateString()}
                </Typography>
                <Typography variant="body2">
                  Solutions: {problem.solutionCount}
                </Typography>
              </CardContent>
              <CardActions>
                <Button 
                  size="small" 
                  onClick={() => navigate(`/problems/${problem.id}`)}
                >
                  View Details
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
      
      {problems.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <Typography variant="h6">No problems found</Typography>
          <Typography variant="body2" color="text.secondary">
            Be the first to create a problem!
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default ProblemListPage;