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

  // Safely access username and other properties
  const username = currentUser.username || 'User';
  const email = currentUser.email || 'No email provided';
  const avatarInitial = typeof username === 'string' && username.length > 0 ? username.charAt(0).toUpperCase() : '?';
  const memberSince = currentUser.createdAt ? new Date(currentUser.createdAt).toLocaleDateString() : 'N/A';
  const problemsCreated = currentUser.problemsCreated || 0;
  const solutionsSubmitted = currentUser.solutionsSubmitted || 0;
  const recentProblems = currentUser.recentProblems || [];

  return (
    <Box>
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar 
            sx={{ width: 80, height: 80, mr: 3, bgcolor: 'primary.main' }}
            alt={username}
          >
            {avatarInitial}
          </Avatar>
          <Box>
            <Typography variant="h4" gutterBottom>
              {username}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {email}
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
                secondary={memberSince} 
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
                secondary={problemsCreated} 
              />
            </ListItem>
            <ListItem>
              <ListItemText 
                primary="Solutions Submitted" 
                secondary={solutionsSubmitted} 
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
        {recentProblems.length > 0 ? (
          <List>
            {recentProblems.map((problem) => (
              <ListItem key={problem.id || problem._id}>
                <ListItemText 
                  primary={problem.title || 'Untitled Problem'} 
                  secondary={problem.createdAt ? new Date(problem.createdAt).toLocaleDateString() : ''} 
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