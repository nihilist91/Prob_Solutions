import React from 'react';
import { Typography, Box, Button, Grid, Paper } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const HomePage = () => {
  return (
    <Box>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h3" component="h1" gutterBottom>
          Welcome to Problem Solutions Platform
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          A community-driven platform for sharing and solving problems across various domains
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          size="large" 
          component={RouterLink} 
          to="/problems"
          sx={{ mt: 2 }}
        >
          Explore Problems
        </Button>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h5" gutterBottom>Share Your Problems</Typography>
            <Typography paragraph>
              Describe your challenges and get help from experts and enthusiasts in the community.
            </Typography>
            <Button variant="outlined" component={RouterLink} to="/problems/create">
              Post a Problem
            </Button>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h5" gutterBottom>Solve Problems</Typography>
            <Typography paragraph>
              Browse through problems posted by others and contribute your solutions and insights.
            </Typography>
            <Button variant="outlined" component={RouterLink} to="/problems">
              Find Problems to Solve
            </Button>
          </Paper>
        </Grid>
        <Grid item xs={12} md={4}>
          <Paper elevation={3} sx={{ p: 3, height: '100%' }}>
            <Typography variant="h5" gutterBottom>Build Your Profile</Typography>
            <Typography paragraph>
              Gain recognition for your contributions and build a portfolio of your problem-solving skills.
            </Typography>
            <Button variant="outlined" component={RouterLink} to="/register">
              Join the Community
            </Button>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default HomePage;