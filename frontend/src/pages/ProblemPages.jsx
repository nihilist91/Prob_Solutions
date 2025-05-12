import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Typography, Box, Paper, Button, TextField, Grid, Card, CardContent, 
  CardActions, Divider, List, ListItem, ListItemText, Chip, Alert 
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

// ProblemListPage Component
export const ProblemListPage = () => {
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

// ProblemDetailPage Component
export const ProblemDetailPage = () => {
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

// CreateProblemPage Component
export const CreateProblemPage = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!title || !description || !category) {
      setError('Please fill in all fields');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      // Replace with actual API call: await axios.post('/api/problems', { title, description, category });
      // Simulating API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setSuccess(true);
      setLoading(false);
      
      // Redirect after a short delay
      setTimeout(() => {
        navigate('/problems');
      }, 2000);
    } catch (err) {
      setError('Failed to create problem');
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
          
          <TextField
            margin="normal"
            required
            fullWidth
            id="category"
            label="Category"
            name="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            disabled={loading || success}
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
              variant="outlined"
              onClick={() => navigate('/problems')}
              disabled={loading}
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

// CreateSolutionPage Component
export const CreateSolutionPage = () => {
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