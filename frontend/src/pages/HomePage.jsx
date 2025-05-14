import React from 'react';
import { 
  Typography, Box, Button, Container, Grid, Card, CardContent, 
  CardActions, useTheme, alpha, Divider, CardMedia, Avatar
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext'; // Import useAuth hook

// Icons
import SearchIcon from '@mui/icons-material/Search';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import DownloadIcon from '@mui/icons-material/Download';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import EmailIcon from '@mui/icons-material/Email';
import PersonIcon from '@mui/icons-material/Person';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';

const HomePage = () => {
  const theme = useTheme();
  const { isAuthenticated } = useAuth(); // Get authentication status
  
  const features = [
    {
      title: "Find Solutions",
      description: "Search through a curated collection of technical problems and solutions shared by our community of experts.",
      icon: <SearchIcon fontSize="large" />,
      color: theme.palette.primary.main,
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2070&auto=format&fit=crop"
    },
    {
      title: "Share Problems",
      description: "Stuck on a technical issue? Share it with our community to receive expert insights and solutions.",
      icon: <HelpOutlineIcon fontSize="large" />,
      color: theme.palette.secondary.main,
      image: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?q=80&w=2070&auto=format&fit=crop"
    },
    {
      title: "Access Resources",
      description: "Download software, tools, documentation, and guides used by our team for various technical tasks.",
      icon: <DownloadIcon fontSize="large" />,
      color: theme.palette.success.main,
      image: "https://images.unsplash.com/photo-1543286386-713bdd548da4?q=80&w=2070&auto=format&fit=crop"
    }
  ];
  
  const steps = [
    {
      title: "Browse or Submit Problems",
      description: "Explore existing problems or submit your own technical challenges for the community to solve.",
      icon: <SearchIcon />
    },
    {
      title: "Share Solutions",
      description: "Contribute your expertise by providing solutions to problems that match your skill set.",
      icon: <QuestionAnswerIcon />
    },
    {
      title: "Find What You Need",
      description: "Access a comprehensive library of resources, tools, and documentation to support your work.",
      icon: <CheckCircleOutlineIcon />
    }
  ];

  return (
    <>
      {/* Hero Section */}
      <Box 
        sx={{ 
          position: 'relative',
          overflow: 'hidden',
          bgcolor: 'background.paper',
          backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.95)} 0%, ${alpha(theme.palette.primary.main, 0.85)} 100%)`,
          color: 'white',
          pt: { xs: 8, md: 12 },
          pb: { xs: 10, md: 16 },
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={7}>
              <Box sx={{ mb: { xs: 5, md: 0 } }}>
                <Typography 
                  variant="h2" 
                  component="h1" 
                  gutterBottom
                  fontWeight="800"
                  sx={{ 
                    fontSize: { xs: '2.5rem', md: '3.5rem' },
                    lineHeight: 1.2,
                    mb: 2
                  }}
                >
                  Solve Technical Challenges Together
                </Typography>
                
                <Typography 
                  variant="h5" 
                  paragraph 
                  color="rgba(255, 255, 255, 0.9)"
                  sx={{ mb: 4, fontWeight: 400 }}
                >
                  Connect with experts, find solutions, and share your knowledge on our collaborative problem-solving platform.
                </Typography>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                  <Button 
                    variant="contained"
                    color="secondary"
                    size="large"
                    component={RouterLink} 
                    to="/problems"
                    sx={{ 
                      py: 1.5, 
                      px: 4, 
                      fontWeight: 600,
                      borderRadius: 2,
                      textTransform: 'none',
                      fontSize: '1rem',
                      bgcolor: '#ffffff',
                      color: theme.palette.primary.main,
                      '&:hover': {
                        bgcolor: alpha('#ffffff', 0.9),
                      }
                    }}
                  >
                    Browse Problems
                  </Button>
                  
                  {/* Only show Join Now button if user is not authenticated */}
                  {!isAuthenticated && (
                    <Button 
                      variant="outlined"
                      size="large"
                      component={RouterLink} 
                      to="/register"
                      sx={{ 
                        py: 1.5, 
                        px: 4, 
                        fontWeight: 600,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontSize: '1rem',
                        borderColor: '#ffffff',
                        color: '#ffffff',
                        '&:hover': {
                          borderColor: '#ffffff',
                          bgcolor: alpha('#ffffff', 0.1),
                        }
                      }}
                    >
                      Join Now
                    </Button>
                  )}
                </Box>
              </Box>
            </Grid>
            
            <Grid item xs={12} md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Box 
                component="img"
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=2070&auto=format&fit=crop"
                alt="Team collaboration"
                sx={{ 
                  width: '100%',
                  maxHeight: 400,
                  objectFit: 'cover',
                  borderRadius: 4,
                  boxShadow: '0 16px 32px rgba(0, 0, 0, 0.15)',
                  transform: 'perspective(1500px) rotateY(-15deg)',
                  transition: 'transform 0.5s',
                  '&:hover': {
                    transform: 'perspective(1500px) rotateY(0)',
                  }
                }}
              />
            </Grid>
          </Grid>
        </Container>
        
        {/* Wave shape divider */}
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            overflow: 'hidden',
            lineHeight: 0,
            transform: 'rotate(180deg)',
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            style={{
              position: 'relative',
              display: 'block',
              width: 'calc(100% + 1.3px)',
              height: '50px',
              transform: 'rotateY(180deg)',
            }}
          >
            <path
              d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"
              fill={theme.palette.background.default}
            ></path>
          </svg>
        </Box>
      </Box>

      {/* Quick Links Section (only for authenticated users) */}
      {isAuthenticated && (
        <Container maxWidth="lg" sx={{ py: 6 }}>
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Typography 
              variant="h4" 
              component="h2" 
              fontWeight="700"
              gutterBottom
            >
              Quick Access
            </Typography>
            <Typography 
              variant="subtitle1" 
              color="text.secondary"
              sx={{ maxWidth: 700, mx: 'auto' }}
            >
              Access frequently used tools and features
            </Typography>
          </Box>
          
          <Grid container spacing={3} justifyContent="center">
            <Grid item xs={6} sm={4} md={2}>
              <Card 
                component={RouterLink} 
                to="/problems/create"
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4]
                  },
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: 2
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                  <Box 
                    sx={{ 
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main,
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    <AddCircleIcon fontSize="medium" />
                  </Box>
                  <Typography variant="subtitle1" component="h3" fontWeight="600">
                    Create Problem
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={4} md={2}>
              <Card 
                component={RouterLink} 
                to="/dashboard"
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4]
                  },
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: 2
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                  <Box 
                    sx={{ 
                      bgcolor: alpha(theme.palette.secondary.main, 0.1),
                      color: theme.palette.secondary.main,
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    <DashboardIcon fontSize="medium" />
                  </Box>
                  <Typography variant="subtitle1" component="h3" fontWeight="600">
                    Dashboard
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={4} md={2}>
              <Card 
                component={RouterLink}
                to="/email-templates"
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4]
                  },
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: 2
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                  <Box 
                    sx={{ 
                      bgcolor: alpha(theme.palette.warning.main, 0.1),
                      color: theme.palette.warning.main,
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    <EmailIcon fontSize="medium" />
                  </Box>
                  <Typography variant="subtitle1" component="h3" fontWeight="600">
                    Email Templates
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={4} md={2}>
              <Card 
                component={RouterLink}
                to="/resources"
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4]
                  },
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: 2
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                  <Box 
                    sx={{ 
                      bgcolor: alpha(theme.palette.success.main, 0.1),
                      color: theme.palette.success.main,
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    <DownloadIcon fontSize="medium" />
                  </Box>
                  <Typography variant="subtitle1" component="h3" fontWeight="600">
                    Resources
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={4} md={2}>
              <Card 
                component={RouterLink}
                to="/profile"
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4]
                  },
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: 2
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                  <Box 
                    sx={{ 
                      bgcolor: alpha(theme.palette.info.main, 0.1),
                      color: theme.palette.info.main,
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    <PersonIcon fontSize="medium" />
                  </Box>
                  <Typography variant="subtitle1" component="h3" fontWeight="600">
                    My Profile
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            
            <Grid item xs={6} sm={4} md={2}>
              <Card 
                component={RouterLink} 
                to="/knowledge-base"
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: theme.shadows[4]
                  },
                  textDecoration: 'none',
                  color: 'inherit',
                  borderRadius: 2
                }}
              >
                <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 3 }}>
                  <Box 
                    sx={{ 
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      color: theme.palette.primary.main,
                      width: 50,
                      height: 50,
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 2
                    }}
                  >
                    <MenuBookIcon fontSize="medium" />
                  </Box>
                  <Typography variant="subtitle1" component="h3" fontWeight="600">
                    Knowledge Base
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      )}

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: { xs: 8, md: 12 } }}>
        <Box sx={{ textAlign: 'center', mb: 8 }}>
          <Typography 
            variant="h3" 
            component="h2" 
            fontWeight="700"
            gutterBottom
          >
            How We Can Help
          </Typography>
          <Typography 
            variant="subtitle1" 
            color="text.secondary"
            sx={{ 
              maxWidth: 700, 
              mx: 'auto',
              fontSize: '1.1rem'
            }}
          >
            Our platform connects problem-solvers with those seeking solutions in a collaborative environment
          </Typography>
        </Box>
        
        <Grid container spacing={4}>
          {features.map((feature, index) => (
            <Grid item xs={12} md={4} key={index}>
              <Card 
                elevation={2} 
                sx={{ 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column',
                  borderRadius: 3,
                  transition: 'transform 0.3s, box-shadow 0.3s',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 8
                  }
                }}
              >
                <CardMedia
                  component="img"
                  height="200"
                  image={feature.image}
                  alt={feature.title}
                />
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Box 
                    sx={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      mb: 2 
                    }}
                  >
                    <Box 
                      sx={{ 
                        mr: 1.5,
                        color: feature.color,
                        display: 'flex'
                      }}
                    >
                      {feature.icon}
                    </Box>
                    <Typography variant="h5" component="h3" fontWeight="700">
                      {feature.title}
                    </Typography>
                  </Box>
                  <Typography variant="body1" color="text.secondary" paragraph>
                    {feature.description}
                  </Typography>
                </CardContent>
                <CardActions sx={{ p: 0 }}>
                  <Button 
                    component={RouterLink}
                    to={index === 0 ? '/problems' : (index === 1 ? '/problems/create' : '/resources')}
                    fullWidth
                    size="large"
                    sx={{ 
                      py: 1.5, 
                      borderRadius: 0,
                      textTransform: 'none',
                      fontWeight: 600,
                      justifyContent: 'space-between',
                      px: 3,
                      borderTop: `1px solid ${theme.palette.divider}`
                    }}
                    endIcon={<ArrowForwardIcon />}
                  >
                    {index === 0 ? 'Browse Problems' : (index === 1 ? 'Submit Problem' : 'View Resources')}
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
      
      {/* How It Works Section */}
      <Box sx={{ bgcolor: alpha(theme.palette.primary.light, 0.06), py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', mb: 6 }}>
            <Typography 
              variant="h3" 
              component="h2" 
              fontWeight="700"
              gutterBottom
            >
              How It Works
            </Typography>
            <Typography 
              variant="subtitle1" 
              color="text.secondary"
              sx={{ 
                maxWidth: 700, 
                mx: 'auto',
                fontSize: '1.1rem'
              }}
            >
              Our step-by-step process makes it easy to find and share technical solutions
            </Typography>
          </Box>
          
          <Grid container spacing={5} justifyContent="center">
            {steps.map((step, index) => (
              <Grid item xs={12} md={4} key={index}>
                <Box 
                  sx={{ 
                    textAlign: 'center',
                    p: 3,
                    position: 'relative'
                  }}
                >
                  <Box 
                    sx={{ 
                      width: 80,
                      height: 80,
                      borderRadius: '50%',
                      bgcolor: alpha(theme.palette.primary.main, 0.1),
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mx: 'auto',
                      mb: 3,
                      color: theme.palette.primary.main,
                      position: 'relative',
                      '&::before': {
                        content: `"${index + 1}"`,
                        position: 'absolute',
                        top: -10,
                        right: -10,
                        width: 32,
                        height: 32,
                        borderRadius: '50%',
                        bgcolor: theme.palette.primary.main,
                        color: '#ffffff',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 'bold',
                        fontSize: '1.1rem'
                      }
                    }}
                  >
                    {step.icon}
                  </Box>
                  <Typography 
                    variant="h5" 
                    component="h3" 
                    fontWeight="600"
                    gutterBottom
                  >
                    {step.title}
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    {step.description}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
          
          <Box sx={{ textAlign: 'center', mt: 8 }}>
            {/* Only show Get Started Now button if user is not authenticated */}
            {!isAuthenticated ? (
              <Button 
                variant="contained"
                size="large"
                component={RouterLink}
                to="/register"
                endIcon={<ArrowForwardIcon />}
                sx={{ 
                  py: 1.5,
                  px: 4,
                  borderRadius: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '1rem'
                }}
              >
                Get Started Now
              </Button>
            ) : (
              <Button 
                variant="contained"
                size="large"
                component={RouterLink}
                to="/problems/create"
                endIcon={<ArrowForwardIcon />}
                sx={{ 
                  py: 1.5,
                  px: 4,
                  borderRadius: 2,
                  fontWeight: 600,
                  textTransform: 'none',
                  fontSize: '1rem'
                }}
              >
                Submit a Problem
              </Button>
            )}
          </Box>
        </Container>
      </Box>
    </>
  );
};

export default HomePage;
