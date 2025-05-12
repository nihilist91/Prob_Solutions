import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Paper, Button, Divider, List, ListItem, Chip, Alert 
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const ProblemDetailPage = () => {
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [solutions, setSolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  
  useEffect(() => {
    // Simulated API call to fetch problem details
    // In a real app, this would be replaced with an actual API call
    const fetchProblemDetails = async () => {
      try {
        // Replace with actual API calls:
        // const problemResponse = await axios.get(`/api/problems/${id}`);
        // const solutionsResponse = await axios.get(`/api/problems/${id}/solutions`);
        
        // Simulated data
        const sampleProblem = {
          id: parseInt(id),
          title: 'Sample Problem',
          description: 'This is a detailed description of the problem. It explains the challenge, constraints, and expected outcomes.',
          category: 'Computer Science',
          createdAt: new Date(),
          createdBy: 'John Doe'
        };
        
        const sampleSolutions = [
          { id: 1, content: 'Solution approach 1', createdAt: new Date(), createdBy: 'Jane Smith' },
          { id: 2, content: 'Solution approach 2', createdAt: new Date(), createdBy: 'Bob Johnson' }
        ];
        
        setProblem(sampleProblem);
        setSolutions(sampleSolutions);
        setLoading(false);
      } catch (err) {
        setError('Failed to fetch problem details');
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
  
  return (
    <Box>
      <Button 
        variant="outlined" 
        sx={{ mb: 3 }}
        onClick={() => navigate('/problems')}
      >
        Back to Problems
      </Button>
      
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          {problem.title}
        </Typography>
        
        <Chip 
          label={problem.category} 
          size="small" 
          sx={{ mb: 3 }} 
        />
        
        <Typography variant="body2" color="text.secondary" paragraph>
          Posted by {problem.createdBy} on {new Date(problem.createdAt).toLocaleDateString()}
        </Typography>
        
        <Divider sx={{ my: 2 }} />
        
        <Typography variant="body1" paragraph>
          {problem.description}
        </Typography>
        
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
          {isAuthenticated && (
            <Button 
              variant="contained" 
              color="primary"
              onClick={() => navigate(`/problems/${id}/solutions/create`)}
            >
              Submit Solution
            </Button>
          )}
        </Box>
      </Paper>
      
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h5" gutterBottom>
          Solutions ({solutions.length})
        </Typography>
        
        {solutions.length > 0 ? (
          <List>
            {solutions.map((solution) => (
              <ListItem key={solution.id} alignItems="flex-start" sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
                <Box sx={{ width: '100%', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Posted by {solution.createdBy} on {new Date(solution.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
                <Paper variant="outlined" sx={{ p: 2, width: '100%', bgcolor: 'background.paper' }}>
                  <Typography variant="body1">
                    {solution.content}
                  </Typography>
                </Paper>
                <Divider sx={{ my: 2, width: '100%' }} />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary">
            No solutions yet. Be the first to submit a solution!
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default ProblemDetailPage;