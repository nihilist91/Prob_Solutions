import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Button, Grid, Card, CardContent, 
  CardActions, Chip, Alert, Pagination
} from '@mui/material';
import axios from 'axios';

const ProblemListPage = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  useEffect(() => {
    // Real API call to fetch problems
    const fetchProblems = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/problems?page=${page}&limit=9`);
        setProblems(response.data.problems);
        setTotalPages(response.data.totalPages);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch problems: ' + (err.response?.data?.message || err.message));
        setLoading(false);
      }
    };
    
    fetchProblems();
  }, [page]);
  
  const handlePageChange = (event, value) => {
    setPage(value);
  };
  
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
          <Grid item xs={12} md={6} lg={4} key={problem._id}>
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
                  Solutions: {problem.solutions?.length || 0}
                </Typography>
              </CardContent>
              <CardActions>
                <Button 
                  size="small" 
                  onClick={() => navigate(`/problems/${problem._id}`)}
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
        </Box>
      )}
      
      {problems.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination 
            count={totalPages} 
            page={page} 
            onChange={handlePageChange} 
            color="primary" 
          />
        </Box>
      )}
    </Box>
  );
};

export default ProblemListPage;