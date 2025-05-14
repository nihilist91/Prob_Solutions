import React, { useState } from 'react';
import { 
  AppBar, Toolbar, Typography, Button, Box, IconButton,
  Drawer, List, ListItem, ListItemText, ListItemIcon,
  useMediaQuery, useTheme, Avatar, Container, Divider,
  Menu, MenuItem, Tooltip, alpha
} from '@mui/material';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

// Icons
import MenuIcon from '@mui/icons-material/Menu';
import HomeIcon from '@mui/icons-material/Home';
import BugReportIcon from '@mui/icons-material/BugReport';
import CloudDownloadIcon from '@mui/icons-material/CloudDownload';
import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import LogoutIcon from '@mui/icons-material/Logout';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import EmailIcon from '@mui/icons-material/Email';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const Header = () => {
  const { isAuthenticated, logout, currentUser } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const location = useLocation();
  const currentPath = location.pathname;

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
  };

  const toggleDrawer = () => {
    setDrawerOpen(!drawerOpen);
  };

  const navItems = [
    { text: 'Home', path: '/', icon: <HomeIcon /> },
    { text: 'Problems', path: '/problems', icon: <BugReportIcon /> },
    { text: 'Knowledge Base', path: '/knowledge-base', icon: <MenuBookIcon /> },
    { text: 'Resources', path: '/resources', icon: <CloudDownloadIcon /> }
  ];

  const authItems = isAuthenticated ? [
    { text: 'Create Problem', path: '/problems/create', icon: <AddIcon /> },
    { text: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
    { text: 'Email Templates', path: '/email-templates', icon: <EmailIcon /> },
    { text: 'Profile', path: '/profile', icon: <PersonIcon /> }
  ] : [
    { text: 'Login', path: '/login', icon: <LoginIcon /> },
    { text: 'Register', path: '/register', icon: <PersonAddIcon /> }
  ];

  const drawer = (
    <Box sx={{ width: 270 }} onClick={toggleDrawer}>
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        p: 2, 
        bgcolor: alpha(theme.palette.primary.main, 0.03) 
      }}>
        <Avatar 
          sx={{ 
            width: 60, 
            height: 60, 
            bgcolor: theme.palette.primary.main,
            mb: 1
          }}
        >
          {isAuthenticated && currentUser?.username ? 
            currentUser.username.charAt(0).toUpperCase() : 'P'}
        </Avatar>
        <Typography variant="h6" sx={{ fontWeight: 600, mt: 1 }}>
          {isAuthenticated ? 
            `${currentUser?.username || 'User'}` : 
            'Problem Solutions'}
        </Typography>
        {isAuthenticated && (
          <Typography variant="body2" color="textSecondary">
            {currentUser?.email}
          </Typography>
        )}
      </Box>
      
      <Divider />
      
      <List>
        {navItems.map((item) => (
          <ListItem 
            button 
            component={RouterLink} 
            to={item.path}
            key={item.text}
            selected={currentPath === item.path}
            sx={{
              borderLeft: currentPath === item.path ? 
                `4px solid ${theme.palette.primary.main}` : '4px solid transparent',
              bgcolor: currentPath === item.path ? 
                alpha(theme.palette.primary.main, 0.1) : 'transparent',
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.05),
              }
            }}
          >
            <ListItemIcon 
              sx={{ 
                color: currentPath === item.path ? 
                  theme.palette.primary.main : 'inherit' 
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text}
              primaryTypographyProps={{ 
                fontWeight: currentPath === item.path ? 600 : 400 
              }} 
            />
          </ListItem>
        ))}
        
        <Divider sx={{ my: 2 }} />
        
        {authItems.map((item) => (
          <ListItem 
            button 
            component={RouterLink} 
            to={item.path}
            key={item.text}
            selected={currentPath === item.path}
            sx={{
              borderLeft: currentPath === item.path ? 
                `4px solid ${theme.palette.primary.main}` : '4px solid transparent',
              bgcolor: currentPath === item.path ? 
                alpha(theme.palette.primary.main, 0.1) : 'transparent',
              '&:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.05),
              }
            }}
          >
            <ListItemIcon 
              sx={{ 
                color: currentPath === item.path ? 
                  theme.palette.primary.main : 'inherit' 
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText 
              primary={item.text} 
              primaryTypographyProps={{ 
                fontWeight: currentPath === item.path ? 600 : 400 
              }}
            />
          </ListItem>
        ))}
        
        {isAuthenticated && (
          <ListItem button onClick={logout}>
            <ListItemIcon>
              <LogoutIcon />
            </ListItemIcon>
            <ListItemText primary="Logout" />
          </ListItem>
        )}
      </List>
    </Box>
  );

  return (
    <AppBar 
      position="sticky" 
      elevation={0}
      sx={{ 
        bgcolor: 'white', 
        color: 'text.primary',
        borderBottom: `1px solid ${theme.palette.divider}`,
        boxShadow: `0 2px 10px ${alpha('#000', 0.05)}`
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          {/* Mobile View */}
          {isMobile && (
            <>
              <IconButton
                edge="start"
                color="inherit"
                aria-label="menu"
                onClick={toggleDrawer}
                sx={{ mr: 2 }}
              >
                <MenuIcon />
              </IconButton>
              <Typography 
                variant="h6" 
                component={RouterLink} 
                to="/" 
                sx={{ 
                  flexGrow: 1, 
                  textDecoration: 'none', 
                  color: theme.palette.primary.main,
                  fontWeight: 700
                }}
              >
                Problem Solutions
              </Typography>
              {isAuthenticated && (
                <Tooltip title="Account">
                  <IconButton 
                    onClick={handleMenuOpen}
                    size="small"
                  >
                    <Avatar 
                      sx={{ 
                        width: 32, 
                        height: 32, 
                        bgcolor: theme.palette.primary.main,
                        fontSize: '0.875rem'
                      }}
                    >
                      {currentUser?.username ? currentUser.username.charAt(0).toUpperCase() : 'P'}
                    </Avatar>
                  </IconButton>
                </Tooltip>
              )}
            </>
          )}
          
          {/* Desktop View */}
          {!isMobile && (
            <>
              <Typography 
                variant="h6" 
                component={RouterLink} 
                to="/" 
                sx={{ 
                  mr: 4, 
                  display: { xs: 'none', md: 'flex' },
                  textDecoration: 'none', 
                  color: theme.palette.primary.main,
                  fontWeight: 700,
                  fontSize: '1.5rem',
                  alignItems: 'center'
                }}
              >
                Problem Solutions
              </Typography>
              
              <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}>
                {navItems.map((item) => (
                  <Button
                    key={item.text}
                    component={RouterLink}
                    to={item.path}
                    sx={{
                      mx: 0.5,
                      color: 'text.primary',
                      fontWeight: currentPath === item.path ? 600 : 500,
                      position: 'relative',
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        width: currentPath === item.path ? '100%' : '0',
                        height: '3px',
                        bottom: 0,
                        left: 0,
                        backgroundColor: theme.palette.primary.main,
                        transition: 'width 0.3s'
                      },
                      '&:hover': {
                        backgroundColor: 'transparent',
                        color: theme.palette.primary.main,
                        '&::after': {
                          width: '100%'
                        }
                      },
                      textTransform: 'none',
                      fontSize: '1rem',
                      py: 2
                    }}
                    startIcon={item.icon}
                  >
                    {item.text}
                  </Button>
                ))}
              </Box>
              
              <Box sx={{ display: { xs: 'none', md: 'flex' } }}>
                {!isAuthenticated ? (
                  <>
                    <Button 
                      color="primary" 
                      component={RouterLink} 
                      to="/login"
                      variant="text"
                      startIcon={<LoginIcon />}
                      sx={{ mr: 1, textTransform: 'none' }}
                    >
                      Login
                    </Button>
                    <Button 
                      color="primary" 
                      component={RouterLink} 
                      to="/register"
                      variant="contained"
                      startIcon={<PersonAddIcon />}
                      sx={{ 
                        textTransform: 'none',
                        borderRadius: '8px',
                        boxShadow: 'none'
                      }}
                    >
                      Register
                    </Button>
                  </>
                ) : (
                  <>
                    <Button 
                      color="primary" 
                      component={RouterLink} 
                      to="/problems/create"
                      variant="outlined"
                      startIcon={<AddIcon />}
                      sx={{ 
                        mr: 2,
                        borderRadius: '8px',
                        textTransform: 'none'
                      }}
                    >
                      Create Problem
                    </Button>
                    <Button 
                      color="primary" 
                      component={RouterLink} 
                      to="/dashboard"
                      variant="outlined"
                      startIcon={<DashboardIcon />}
                      sx={{ 
                        mr: 2,
                        borderRadius: '8px',
                        textTransform: 'none'
                      }}
                    >
                      Dashboard
                    </Button>
                    <Button 
                      color="primary" 
                      component={RouterLink} 
                      to="/email-templates"
                      variant="outlined"
                      startIcon={<EmailIcon />}
                      sx={{ 
                        mr: 2,
                        borderRadius: '8px',
                        textTransform: 'none'
                      }}
                    >
                      Email Templates
                    </Button>
                    <Tooltip title="Account settings">
                      <IconButton onClick={handleMenuOpen} sx={{ p: 0 }}>
                        <Avatar 
                          sx={{ 
                            bgcolor: theme.palette.primary.main,
                            width: 36,
                            height: 36
                          }}
                        >
                          {currentUser?.username ? currentUser.username.charAt(0).toUpperCase() : 'P'}
                        </Avatar>
                      </IconButton>
                    </Tooltip>
                  </>
                )}
              </Box>
            </>
          )}
        </Toolbar>
      </Container>

      {/* Drawer for mobile */}
      <Drawer
        anchor="left"
        open={drawerOpen}
        onClose={toggleDrawer}
      >
        {drawer}
      </Drawer>
      
      {/* User menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        onClick={handleMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        PaperProps={{
          sx: {
            mt: 1,
            boxShadow: '0px 5px 15px rgba(0, 0, 0, 0.15)',
            minWidth: 180,
          },
        }}
      >
        <Box sx={{ px: 2, py: 1 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {currentUser?.username || 'User'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {currentUser?.email}
          </Typography>
        </Box>
        <Divider />
        <MenuItem component={RouterLink} to="/profile">
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>
    </AppBar>
  );
};

export default Header;