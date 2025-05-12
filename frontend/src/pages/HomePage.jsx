import React from 'react';
import { Typography, Box, Button, Container, Grid, Paper } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const HomePage = () => {
  // For testing - initialize with some demo resources
  // useEffect(() => {
  //   // Check if we already have demo resources
  //   const existingResources = localStorage.getItem('resources');
  //   if (!existingResources) {
  //     const demoResources = [
  //       {
  //         id: 'demo_resource_1',
  //         name: 'VS Code for Windows',
  //         description: 'Visual Studio Code IDE for Windows systems',
  //         link: 'https://onedrive.live.com/download?cid=DEMO_CID&resid=DEMO_RESID',
  //         category: 'development',
  //         tags: ['ide', 'development', 'microsoft'],
  //         type: 'application',
  //         size: '70 MB',
  //         lastUpdated: '2025-05-01'
  //       },
  //       {
  //         id: 'demo_resource_2',
  //         name: 'Edge Browser',
  //         description: 'Microsoft Edge browser for Windows',
  //         link: 'https://onedrive.live.com/download?cid=DEMO_CID&resid=DEMO_RESID',
  //         category: 'browsers',
  //         tags: ['browser', 'microsoft', '64-bit'],
  //         type: 'application',
  //         size: '95 MB',
  //         lastUpdated: '2025-04-15'
  //       }
  //     ];
  //     localStorage.setItem('resources', JSON.stringify(demoResources));
  //   }
  // }, []);

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 8 }}>
        <Typography variant="h3" component="h1" gutterBottom align="center">
          Welcome to Problem Solutions
        </Typography>
        
        <Typography variant="h5" paragraph align="center" color="text.secondary" sx={{ mb: 6 }}>
          A platform for sharing and solving technical problems
        </Typography>
        
        <Grid container spacing={4} sx={{ mb: 8 }}>
          <Grid item xs={12} md={4}>
            <Paper elevation={3} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h5" component="h2" gutterBottom>
                Browse Problems
              </Typography>
              <Typography paragraph sx={{ flexGrow: 1 }}>
                Explore a collection of technical problems submitted by the community. Find solutions or contribute your own expertise.
              </Typography>
              <Button variant="contained" component={RouterLink} to="/problems">
                View Problems
              </Button>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Paper elevation={3} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h5" component="h2" gutterBottom>
                Share a Problem
              </Typography>
              <Typography paragraph sx={{ flexGrow: 1 }}>
                Got a technical challenge you're facing? Share it with the community to receive solutions and insights.
              </Typography>
              <Button variant="contained" color="primary" component={RouterLink} to="/problems/create">
                Submit Problem
              </Button>
            </Paper>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Paper elevation={3} sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h5" component="h2" gutterBottom>
                Team Resources
              </Typography>
              <Typography paragraph sx={{ flexGrow: 1 }}>
                Access and download software, tools, and guides commonly used by our team for various technical tasks.
              </Typography>
              <Button variant="contained" color="primary" component={RouterLink} to="/resources">
                View Resources
              </Button>
            </Paper>
          </Grid>
        </Grid>
        
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h5" component="h2" gutterBottom>
            How It Works
          </Typography>
          <Typography variant="body1" paragraph>
            Our platform connects problem-solvers with those seeking solutions. Browse existing problems, 
            contribute your own solutions, or submit new problems for the community to solve.
          </Typography>
        </Box>
      </Box>
    </Container>
  );
};

export default HomePage;
