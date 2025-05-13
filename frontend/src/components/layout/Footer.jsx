import React from 'react';
import { Box, Container, Typography, Link, Grid, Divider, useTheme, alpha, IconButton } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

// Icons
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import TwitterIcon from '@mui/icons-material/Twitter';

const Footer = () => {
  const theme = useTheme();
  const { isAuthenticated } = useAuth();
  
  const year = new Date().getFullYear();
  
  // Basic links for all users
  const basicLinks = [
    { title: 'Home', path: '/' },
    { title: 'Problems', path: '/problems' },
    { title: 'Resources', path: '/resources' },
  ];
  
  // Auth links for non-authenticated users
  const authLinks = [
    { title: 'Login', path: '/login' },
    { title: 'Register', path: '/register' },
  ];
  
  // Get final links based on authentication status
  const footerLinks = isAuthenticated ? basicLinks : [...basicLinks, ...authLinks];

  return (
    <Box 
      component="footer" 
      sx={{ 
        mt: 'auto',
        borderTop: `1px solid ${theme.palette.divider}`,
        backgroundColor: theme.palette.background.paper,
        color: theme.palette.text.secondary
      }}
    >
      <Container maxWidth="lg">
        <Grid container spacing={4} sx={{ py: 6 }}>
          <Grid item xs={12} md={4}>
            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
              Problem Solutions
            </Typography>
            <Typography variant="body2" paragraph>
              Find solutions to your most challenging problems and share your knowledge with others.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton 
                size="small" 
                sx={{ 
                  color: theme.palette.text.secondary,
                  '&:hover': {
                    color: theme.palette.primary.main,
                    bgcolor: alpha(theme.palette.primary.main, 0.1)
                  }
                }}
              >
                <GitHubIcon fontSize="small" />
              </IconButton>
              <IconButton 
                size="small" 
                sx={{ 
                  color: theme.palette.text.secondary,
                  '&:hover': {
                    color: theme.palette.primary.main,
                    bgcolor: alpha(theme.palette.primary.main, 0.1)
                  }
                }}
              >
                <LinkedInIcon fontSize="small" />
              </IconButton>
              <IconButton 
                size="small" 
                sx={{ 
                  color: theme.palette.text.secondary,
                  '&:hover': {
                    color: theme.palette.primary.main,
                    bgcolor: alpha(theme.palette.primary.main, 0.1)
                  }
                }}
              >
                <TwitterIcon fontSize="small" />
              </IconButton>
            </Box>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
              Quick Links
            </Typography>
            <Grid container>
              {footerLinks.map((link) => (
                <Grid item xs={6} key={link.title}>
                  <Link
                    component={RouterLink}
                    to={link.path}
                    color="inherit"
                    sx={{
                      display: 'block',
                      py: 1,
                      textDecoration: 'none',
                      '&:hover': {
                        color: theme.palette.primary.main,
                      },
                      transition: 'color 0.2s'
                    }}
                  >
                    {link.title}
                  </Link>
                </Grid>
              ))}
            </Grid>
          </Grid>
          
          <Grid item xs={12} md={4}>
            <Typography variant="h6" color="text.primary" fontWeight={600} gutterBottom>
              About
            </Typography>
            <Typography variant="body2" paragraph>
              Our platform helps users solve technical problems through a collaborative community. Connect with experts and find the solutions you need.
            </Typography>
            <Link 
              component={RouterLink} 
              to="/about" 
              color="primary"
              sx={{ 
                textDecoration: 'none',
                '&:hover': {
                  textDecoration: 'underline',
                }
              }}
            >
              Learn More
            </Link>
          </Grid>
        </Grid>
        
        <Divider sx={{ my: 2, opacity: 0.7 }} />
        
        <Box 
          sx={{ 
            py: 3, 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' }, 
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Typography variant="body2" sx={{ mb: { xs: 1, sm: 0 } }}>
            © {year} Problem Solutions Platform. All rights reserved.
          </Typography>
          <Box sx={{ display: 'flex', gap: 3 }}>
            <Link color="inherit" component={RouterLink} to="/privacy" sx={{ textDecoration: 'none' }}>
              Privacy
            </Link>
            <Link color="inherit" component={RouterLink} to="/terms" sx={{ textDecoration: 'none' }}>
              Terms
            </Link>
            <Link color="inherit" href="#" sx={{ textDecoration: 'none' }}>
              Contact
            </Link>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Footer;