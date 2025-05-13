import React, { useState } from 'react';
import { 
  Typography, Box, Avatar, Divider, List, ListItem, ListItemText, 
  Button, Container, Grid, useTheme, alpha, Card, CardContent, Tab, 
  Tabs, CardHeader, Chip, Dialog, DialogTitle, DialogContent, 
  DialogActions, TextField, Snackbar, Alert
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

// Icons
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import LightbulbOutlinedIcon from '@mui/icons-material/LightbulbOutlined';
import EventNoteIcon from '@mui/icons-material/EventNote';
import EmailIcon from '@mui/icons-material/Email';
import SaveIcon from '@mui/icons-material/Save';

const ProfilePage = () => {
  const { currentUser, setCurrentUser } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const [tabValue, setTabValue] = React.useState(0);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    username: '',
    email: ''
  });
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  const handleOpenEditDialog = () => {
    setProfileForm({
      username: currentUser?.username || '',
      email: currentUser?.email || ''
    });
    setEditDialogOpen(true);
  };

  const handleCloseEditDialog = () => {
    setEditDialogOpen(false);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setProfileForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    
    if (!profileForm.username || !profileForm.email) {
      setSnackbar({
        open: true,
        message: 'Username and email are required',
        severity: 'error'
      });
      return;
    }
    
    setLoading(true);
    
    try {
      // Make sure token is in the headers
      const token = localStorage.getItem('token');
      
      // Log to help debug
      console.log('Updating profile with data:', profileForm);
      console.log('Auth token available:', !!token);
      
      // Updated API endpoint with proper headers
      const response = await axios.put('/api/users/me', 
        profileForm,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      console.log('Update response:', response.data);
      
      // Update local user data
      if (response.data && response.data.user) {
        // Check if setCurrentUser is available before calling it
        if (typeof setCurrentUser === 'function') {
          setCurrentUser({
            ...currentUser,
            ...response.data.user
          });
        } else {
          // Fallback - update page with window reload after a short delay
          console.log('setCurrentUser not available, will refresh page');
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
        
        // Update display values
        setSnackbar({
          open: true,
          message: 'Profile updated successfully',
          severity: 'success'
        });
        
        setEditDialogOpen(false);
      } else {
        throw new Error('No user data in response');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      console.error('Error details:', error.response?.data || error.message);
      
      setSnackbar({
        open: true,
        message: error.response?.data?.message || 'Failed to update profile',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({
      ...snackbar,
      open: false
    });
  };

  if (!currentUser) {
    return (
      <Container maxWidth="lg">
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h5">Loading profile...</Typography>
        </Box>
      </Container>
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
  const role = currentUser.role || 'user';

  return (
    <>
      {/* Hero Section */}
      <Box 
        sx={{ 
          bgcolor: theme.palette.primary.main,
          color: '#ffffff',
          py: { xs: 4, md: 5 },
          mb: 5,
          borderRadius: { xs: 0, sm: '0 0 24px 24px' },
          boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.25)}`,
          position: 'relative',
          overflow: 'hidden',
          backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.95)} 0%, ${alpha(theme.palette.primary.main, 0.85)} 100%)`,
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={3} alignItems="center">
            <Grid item>
              <Avatar 
                sx={{ 
                  width: 100, 
                  height: 100,
                  bgcolor: alpha('#ffffff', 0.9),
                  color: theme.palette.primary.main,
                  border: `4px solid ${alpha('#ffffff', 0.6)}`,
                  fontSize: '2.5rem',
                  fontWeight: 'bold',
                  boxShadow: `0 4px 12px ${alpha('#000000', 0.15)}`
                }}
              >
                {avatarInitial}
              </Avatar>
            </Grid>
            <Grid item xs>
              <Box sx={{ ml: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                  <PersonIcon sx={{ mr: 1 }} />
                  <Typography variant="h4" component="h1" fontWeight="bold">
                    {username}
                  </Typography>
                  {role === 'admin' && (
                    <Chip 
                      label="Admin" 
                      size="small" 
                      color="secondary" 
                      sx={{ ml: 2, fontWeight: 500 }} 
                    />
                  )}
                </Box>
                <Typography variant="h6" sx={{ opacity: 0.9, fontWeight: 400 }}>
                  {email}
                </Typography>
              </Box>
            </Grid>
            <Grid item>
              <Button 
                variant="contained" 
                startIcon={<EditIcon />}
                onClick={handleOpenEditDialog}
                sx={{ 
                  bgcolor: alpha('#ffffff', 0.9),
                  color: theme.palette.primary.main,
                  '&:hover': {
                    bgcolor: '#ffffff',
                  },
                  fontWeight: 600,
                  borderRadius: 2,
                  px: 3
                }}
              >
                Edit Profile
              </Button>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mb: 6 }}>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Box component="aside" sx={{ position: { md: 'sticky' }, top: 24 }}>
              <Card 
                elevation={1} 
                sx={{ 
                  borderRadius: 3,
                  overflow: 'hidden',
                  boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`,
                  mb: 3
                }}
              >
                <CardHeader
                  title={
                    <Typography variant="h6" fontWeight="600">
                      Account Information
                    </Typography>
                  }
                  sx={{ 
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    bgcolor: alpha(theme.palette.primary.light, 0.05)
                  }}
                />
                <CardContent>
                  <List disablePadding>
                    <ListItem sx={{ px: 0 }}>
                      <EventNoteIcon sx={{ mr: 2, color: 'text.secondary' }} />
                      <ListItemText 
                        primary="Member Since" 
                        secondary={memberSince} 
                        primaryTypographyProps={{ fontWeight: 500 }}
                      />
                    </ListItem>
                    <ListItem sx={{ px: 0 }}>
                      <Box component="span" 
                        sx={{ 
                          width: 24, 
                          height: 24, 
                          borderRadius: '50%',
                          bgcolor: theme.palette.success.light,
                          color: theme.palette.success.contrastText,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          mr: 2,
                          fontSize: '0.75rem',
                          fontWeight: 'bold'
                        }}
                      >
                        {role.charAt(0).toUpperCase()}
                      </Box>
                      <ListItemText 
                        primary="Account Type" 
                        secondary={role.charAt(0).toUpperCase() + role.slice(1)} 
                        primaryTypographyProps={{ fontWeight: 500 }}
                      />
                    </ListItem>
                  </List>

                  <Box sx={{ mt: 3 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      color="primary"
                      startIcon={<LockIcon />}
                      sx={{ borderRadius: 2 }}
                    >
                      Change Password
                    </Button>
                  </Box>
                </CardContent>
              </Card>
              
              <Card 
                elevation={1} 
                sx={{ 
                  borderRadius: 3,
                  overflow: 'hidden',
                  boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
                }}
              >
                <CardHeader
                  title={
                    <Typography variant="h6" fontWeight="600">
                      Your Activity
                    </Typography>
                  }
                  sx={{ 
                    borderBottom: `1px solid ${theme.palette.divider}`,
                    bgcolor: alpha(theme.palette.primary.light, 0.05)
                  }}
                />
                <CardContent>
                  <Grid container spacing={2} sx={{ mb: 1 }}>
                    <Grid item xs={6}>
                      <Box 
                        sx={{ 
                          textAlign: 'center', 
                          p: 2, 
                          bgcolor: alpha(theme.palette.primary.light, 0.1),
                          borderRadius: 2
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
                          <HelpOutlineIcon fontSize="large" color="primary" />
                        </Box>
                        <Typography variant="h4" fontWeight="bold" color="primary.main">
                          {problemsCreated}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Problems Created
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={6}>
                      <Box 
                        sx={{ 
                          textAlign: 'center', 
                          p: 2, 
                          bgcolor: alpha(theme.palette.secondary.light, 0.1),
                          borderRadius: 2
                        }}
                      >
                        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
                          <LightbulbOutlinedIcon fontSize="large" color="secondary" />
                        </Box>
                        <Typography variant="h4" fontWeight="bold" color="secondary.main">
                          {solutionsSubmitted}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Solutions Submitted
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                  
                  <Box sx={{ textAlign: 'center', mt: 2 }}>
                    <Button 
                      variant="contained" 
                      color="primary"
                      fullWidth
                      sx={{ 
                        borderRadius: 2, 
                        fontWeight: 600,
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.25)}`
                      }}
                      onClick={() => navigate('/problems/create')}
                    >
                      Create New Problem
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={8}>
            <Card 
              elevation={1} 
              sx={{ 
                borderRadius: 3,
                overflow: 'hidden',
                boxShadow: `0 2px 12px ${alpha(theme.palette.common.black, 0.08)}`
              }}
            >
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs 
                  value={tabValue} 
                  onChange={handleTabChange} 
                  aria-label="profile tabs"
                  sx={{
                    '& .MuiTab-root': {
                      fontWeight: 600,
                      py: 2
                    }
                  }}
                >
                  <Tab label="Your Problems" id="tab-0" />
                  <Tab label="Your Solutions" id="tab-1" />
                  <Tab label="Saved" id="tab-2" />
                </Tabs>
              </Box>
              
              <TabPanel value={tabValue} index={0}>
                {recentProblems.length > 0 ? (
                  <List disablePadding>
                    {recentProblems.map((problem, index) => (
                      <React.Fragment key={problem.id || problem._id || index}>
                        <ListItem 
                          sx={{ 
                            px: 3, 
                            py: 2,
                            cursor: 'pointer',
                            '&:hover': {
                              bgcolor: alpha(theme.palette.primary.light, 0.05)
                            }
                          }}
                          onClick={() => navigate(`/problems/${problem.id || problem._id}`)}
                        >
                          <ListItemText 
                            primary={
                              <Typography variant="subtitle1" fontWeight={500}>
                                {problem.title || 'Untitled Problem'}
                              </Typography>
                            }
                            secondary={
                              <Box sx={{ display: 'flex', alignItems: 'center', mt: 0.5 }}>
                                <Chip 
                                  label={problem.status || 'Open'} 
                                  size="small"
                                  color={problem.status === 'Solved' ? 'success' : 'primary'}
                                  sx={{ mr: 1 }}
                                />
                                <Typography variant="caption" color="text.secondary">
                                  Posted on {problem.createdAt ? new Date(problem.createdAt).toLocaleDateString() : 'Unknown date'}
                                </Typography>
                              </Box>
                            }
                          />
                          <Box>
                            <Typography variant="caption" color="text.secondary">
                              {problem.solutionCount || 0} solution{(problem.solutionCount || 0) !== 1 ? 's' : ''}
                            </Typography>
                          </Box>
                        </ListItem>
                        {index < recentProblems.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                ) : (
                  <Box sx={{ p: 4, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary" gutterBottom>
                      You haven't created any problems yet.
                    </Typography>
                    <Button 
                      variant="contained" 
                      color="primary" 
                      sx={{ mt: 2, borderRadius: 2 }}
                      onClick={() => navigate('/problems/create')}
                    >
                      Create Your First Problem
                    </Button>
                  </Box>
                )}
              </TabPanel>
              
              <TabPanel value={tabValue} index={1}>
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    Your solutions will appear here.
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    sx={{ mt: 2, borderRadius: 2 }}
                    onClick={() => navigate('/problems')}
                  >
                    Browse Problems to Solve
                  </Button>
                </Box>
              </TabPanel>
              
              <TabPanel value={tabValue} index={2}>
                <Box sx={{ p: 4, textAlign: 'center' }}>
                  <Typography variant="body1" color="text.secondary" gutterBottom>
                    You haven't saved any problems yet.
                  </Typography>
                  <Button 
                    variant="contained" 
                    color="primary" 
                    sx={{ mt: 2, borderRadius: 2 }}
                    onClick={() => navigate('/problems')}
                  >
                    Browse Problems
                  </Button>
                </Box>
              </TabPanel>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Edit Profile Dialog */}
      <Dialog 
        open={editDialogOpen} 
        onClose={handleCloseEditDialog}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
          }
        }}
      >
        <DialogTitle sx={{ borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Typography variant="h6" fontWeight="600" component="div">
            Edit Profile
          </Typography>
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TextField
                name="username"
                label="Username"
                value={profileForm.username}
                onChange={handleFormChange}
                fullWidth
                required
                InputProps={{ 
                  startAdornment: <PersonIcon color="action" sx={{ mr: 1 }} />,
                  sx: { borderRadius: 2 }
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                name="email"
                label="Email"
                type="email"
                value={profileForm.email}
                onChange={handleFormChange}
                fullWidth
                required
                InputProps={{ 
                  startAdornment: <EmailIcon color="action" sx={{ mr: 1 }} />,
                  sx: { borderRadius: 2 }
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button 
            onClick={handleCloseEditDialog}
            sx={{ borderRadius: 2 }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleProfileUpdate} 
            color="primary" 
            variant="contained"
            disabled={loading}
            startIcon={<SaveIcon />}
            sx={{ 
              borderRadius: 2,
              px: 3,
              fontWeight: 600,
              boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.25)}`
            }}
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={handleCloseSnackbar} 
          severity={snackbar.severity}
          variant="filled"
          sx={{ 
            width: '100%',
            borderRadius: 2,
            fontWeight: 500
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};

// Tab Panel Component
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && children}
    </div>
  );
}

export default ProfilePage;