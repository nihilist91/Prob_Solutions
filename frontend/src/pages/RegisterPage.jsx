import React, { useState } from 'react';
import { 
  Typography, Box, TextField, Button, Alert, 
  Container, InputAdornment, IconButton, useTheme,
  Card, alpha, Divider, Grid
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Icons
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';

const RegisterPage = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordsMatch, setPasswordsMatch] = useState(true);
  const { register, error } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Check if passwords match
    if (password !== confirmPassword) {
      setPasswordsMatch(false);
      return;
    }
    setPasswordsMatch(true);
    
    setLoading(true);
    
    const success = await register(username, email, password);
    
    setLoading(false);
    if (success) {
      navigate('/');
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const toggleShowConfirmPassword = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  return (
    <Container maxWidth="md" sx={{ pt: { xs: 2, md: 5 }, pb: 5 }}>
      <Card 
        elevation={2} 
        sx={{ 
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: theme => `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`
        }}
      >
        <Grid container>
          {/* Left side - Image/Background */}
          <Grid 
            item 
            md={5} 
            sx={{ 
              display: { xs: 'none', md: 'flex' },
              bgcolor: theme.palette.primary.main,
              backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.8)} 0%, ${alpha(theme.palette.primary.main, 0.9)} 100%), url(https://images.unsplash.com/photo-1573496546038-82f9c39f0e40?q=80&w=2069)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              position: 'relative',
              p: 4,
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <Box 
              sx={{ 
                textAlign: 'center',
                color: 'white',
                position: 'relative',
                zIndex: 1,
                maxWidth: '80%'
              }}
            >
              <Typography variant="h4" fontWeight="bold" gutterBottom>
                Join Our Community
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, mb: 3 }}>
                Create an account to start posting problems and finding solutions
              </Typography>
            </Box>
          </Grid>
          
          {/* Right side - Registration Form */}
          <Grid item xs={12} md={7}>
            <Box 
              sx={{ 
                p: { xs: 3, sm: 5 },
                height: '100%',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <Box sx={{ mb: 4, textAlign: 'center' }}>
                <Typography 
                  variant="h4" 
                  component="h1" 
                  color="text.primary"
                  fontWeight="700"
                  gutterBottom
                >
                  Create an Account
                </Typography>
                <Typography variant="subtitle1" color="text.secondary">
                  Sign up to get started with Problem Solutions
                </Typography>
              </Box>
              
              {error && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 3,
                    borderRadius: 2,
                    '& .MuiAlert-message': { fontWeight: 500 }
                  }}
                >
                  {error}
                </Alert>
              )}
              
              {!passwordsMatch && (
                <Alert 
                  severity="error" 
                  sx={{ 
                    mb: 3,
                    borderRadius: 2,
                    '& .MuiAlert-message': { fontWeight: 500 }
                  }}
                >
                  Passwords do not match
                </Alert>
              )}
              
              <Box component="form" onSubmit={handleSubmit} noValidate>
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="username"
                  label="Username"
                  name="username"
                  autoComplete="username"
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 2, py: 0.5 }
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="email"
                  label="Email Address"
                  name="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailIcon color="action" />
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 2, py: 0.5 }
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  id="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle password visibility"
                          onClick={toggleShowPassword}
                          edge="end"
                          size="small"
                        >
                          {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 2, py: 0.5 }
                  }}
                />
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="confirmPassword"
                  label="Confirm Password"
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  error={!passwordsMatch}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle confirm password visibility"
                          onClick={toggleShowConfirmPassword}
                          edge="end"
                          size="small"
                        >
                          {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                        </IconButton>
                      </InputAdornment>
                    ),
                    sx: { borderRadius: 2, py: 0.5 }
                  }}
                />
                
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  startIcon={<PersonAddAlt1Icon />}
                  sx={{ 
                    mt: 3, 
                    mb: 2,
                    py: 1.2,
                    fontWeight: 600,
                    borderRadius: 2,
                    textTransform: 'none',
                    fontSize: '1rem',
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.35)}`
                  }}
                  disabled={loading}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
                
                <Divider sx={{ my: 3 }}>
                  <Typography 
                    variant="body2" 
                    component="span"
                    sx={{ 
                      color: 'text.secondary',
                      px: 1
                    }}
                  >
                    Already registered?
                  </Typography>
                </Divider>
                
                <Box sx={{ textAlign: 'center', mt: 2 }}>
                  <Typography variant="body1">
                    Have an account?{' '}
                    <RouterLink 
                      to="/login" 
                      style={{ 
                        color: theme.palette.primary.main,
                        textDecoration: 'none',
                        fontWeight: 600
                      }}
                    >
                      Login here
                    </RouterLink>
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Card>
    </Container>
  );
};

export default RegisterPage;