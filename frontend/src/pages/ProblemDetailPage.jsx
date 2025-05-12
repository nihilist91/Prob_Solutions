import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Paper, Button, Divider, List, ListItem, Chip, Alert,
  Avatar
} from '@mui/material';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';

const ProblemDetailPage = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAuth();
  
  useEffect(() => {
    // Real API call to fetch problem details
    const fetchProblemDetails = async () => {
      try {
        const response = await axios.get(`/api/problems/${id}`);
        setProblem(response.data.problem);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch problem details: ' + (err.response?.data?.message || err.message));
        setLoading(false);
      }
    };
    
    fetchProblemDetails();
  }, [id]);
  
  if (loading) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5">Loading problem details...</Typography>
      </Box>
    );
  }
  
  if (error) {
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
  
  const canAddSolution = isAuthenticated && problem.status === 'Open';
  const isAuthor = isAuthenticated && currentUser && problem.user && currentUser.id === problem.user._id;
  const solutions = problem.solutions || [];

  return (
    <Box>
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}>
          <Box>
            <Typography variant="h4" gutterBottom>
              {problem.title}
            </Typography>
            <Chip 
              label={problem.category} 
              size="small" 
              sx={{ mb: 2 }} 
            />
            <Chip 
              label={problem.status} 
              size="small"
              color={problem.status === 'Solved' ? 'success' : 'primary'}
              sx={{ ml: 1, mb: 2 }} 
            />
          </Box>
          
          {canAddSolution && (
            <Button 
              variant="contained"
              onClick={() => navigate(`/problems/${problem._id}/solutions/create`)}
            >
              Add Solution
            </Button>
          )}
        </Box>
        
        <Box sx={{ mb: 3 }}>
          <Typography variant="body1" paragraph whiteSpace="pre-wrap">
            {problem.description}
          </Typography>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Avatar sx={{ width: 24, height: 24, mr: 1 }}>
              {problem.user && problem.user.username ? problem.user.username.charAt(0).toUpperCase() : '?'}
            </Avatar>
            <Typography variant="body2" color="text.secondary">
              Posted by {problem.user ? problem.user.username : 'Unknown'} on {new Date(problem.createdAt).toLocaleDateString()}
            </Typography>
          </Box>
          
          {isAuthor && (
            <Button 
              variant="outlined" 
              size="small"
              onClick={() => navigate(`/problems/${problem._id}/edit`)}
            >
              Edit Problem
            </Button>
          )}
        </Box>
      </Paper>
      
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Solutions ({solutions.length})
        </Typography>
        
        <Divider sx={{ mb: 2 }} />
        
        {solutions.length > 0 ? (
          <List sx={{ width: '100%' }}>
            {solutions.map((solution) => (
              <React.Fragment key={solution._id}>
                <ListItem alignItems="flex-start" sx={{ flexDirection: 'column', py: 2 }}>
                  <Box sx={{ width: '100%', display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                      {solution.user ? solution.user.username.charAt(0).toUpperCase() : '?'}
                    </Avatar>
                    <Typography variant="subtitle2">
                      {solution.user ? solution.user.username : 'Anonymous'}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 1 }}>
                      {new Date(solution.createdAt).toLocaleDateString()}
                    </Typography>
                    {solution.isAccepted && (
                      <Chip 
                        label="Accepted Solution" 
                        size="small"
                        color="success" 
                        sx={{ ml: 2 }} 
                      />
                    )}
                  </Box>
                  <Typography variant="body1" paragraph whiteSpace="pre-wrap" sx={{ ml: 5 }}>
                    {solution.content}
                  </Typography>
                </ListItem>
                <Divider component="li" />
              </React.Fragment>
            ))}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
            No solutions have been submitted yet.
          </Typography>
        )}
        
        {!isAuthenticated && (
          <Alert severity="info" sx={{ mt: 3 }}>
            <Typography>
              Please <Button size="small" onClick={() => navigate('/login')}>login</Button> to submit a solution.
            </Typography>
          </Alert>
        )}
      </Paper>
    </Box>
  );
};

export default ProblemDetailPage;