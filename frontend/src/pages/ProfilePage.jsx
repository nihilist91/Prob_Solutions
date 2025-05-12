import React from 'react';
import { Typography, Box, Paper, Avatar, Divider, List, ListItem, ListItemText, Button } from '@mui/material';
import { useAuth } from '../contexts/AuthContext';

const ProfilePage = () => {
  const { currentUser } = useAuth();

  if (!currentUser) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h5">Loading profile...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar 
            sx={{ width: 80, height: 80, mr: 3, bgcolor: 'primary.main' }}
            alt={currentUser.name}
          >
            {currentUser.name.charAt(0).toUpperCase()}
          </Avatar>
          <Box>
            <Typography variant="h4" gutterBottom>
              {currentUser.name}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {currentUser.email}
            </Typography>
          </Box>
        </Box>
        
        <Divider sx={{ my: 3 }} />
        
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Account Information
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText 
                primary="Member Since" 
                secondary={new Date(currentUser.createdAt || Date.now()).toLocaleDateString()} 
              />
            </ListItem>
          </List>
        </Box>
        
        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Your Activity
          </Typography>
          <List dense>
            <ListItem>
              <ListItemText 
                primary="Problems Created" 
                secondary={currentUser.problemsCreated || 0} 
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Solutions Submitted" 
                secondary={currentUser.solutionsSubmitted || 0} 
              />
            </ListItem>
          </List>
        </Box>
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button variant="outlined" color="primary">
            Edit Profile
          </Button>
          <Button variant="outlined" color="error">
            Change Password
          </Button>
        </Box>
      </Paper>
      
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h6" gutterBottom>
          Your Recent Problems
        </Typography>
        {currentUser.recentProblems && currentUser.recentProblems.length > 0 ? (
          <List>
            {currentUser.recentProblems.map((problem) => (
              <ListItem key={problem.id}>
                <ListItemText 
                  primary={problem.title} 
                  secondary={new Date(problem.createdAt).toLocaleDateString()} 
                />
              </ListItem>
            ))}
          </List>
        ) : (
          <Typography variant="body2" color="text.secondary">
            You haven't created any problems yet.
          </Typography>
        )}
      </Paper>
    </Box>
  );
};

export default ProfilePage;