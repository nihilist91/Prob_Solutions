import React, { useState } from 'react';
import { 
  Typography, Box, TextField, Button, Paper, Alert, 
  Container, InputAdornment, IconButton, useTheme,
  Card, CardContent, alpha, Divider
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Icons
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login, error } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const success = await login(email, password);
    
    setLoading(false);
    if (success) {
      navigate('/');
    }
  };

  const toggleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Container maxWidth="md" sx={{ pt: { xs: 2, md: 5 } }}>
      <Card 
        elevation={2} 
        sx={{ 
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: theme => `0 6px 20px ${alpha(theme.palette.primary.main, 0.15)}`
        }}
      >
        <Box 
          sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', md: 'row' },
            height: { md: '550px' }
          }}
        >
          {/* Left side - Login Form */}
          <Box 
            sx={{ 
              flex: { xs: '1', md: '3' },
              p: { xs: 3, sm: 5 },
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}
          >
            <Box sx={{ mb: 4, textAlign: { xs: 'center', md: 'left' } }}>
              <Typography 
                variant="h4" 
                component="h1" 
                color="text.primary"
                fontWeight="700"
                gutterBottom
              >
                Welcome Back
              </Typography>
              <Typography variant="subtitle1" color="text.secondary">
                Sign in to access your account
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
            
            <Box component="form" onSubmit={handleSubmit} noValidate>
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
                autoFocus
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
                autoComplete="current-password"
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
              
              <Box sx={{ textAlign: 'right', mt: 1, mb: 2 }}>
                <RouterLink 
                  to="/forgot-password" 
                  style={{ 
                    color: theme.palette.primary.main,
                    textDecoration: 'none',
                    fontWeight: 500,
                    fontSize: '0.875rem'
                  }}
                >
                  Forgot password?
                </RouterLink>
              </Box>
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                startIcon={<LoginIcon />}
                sx={{ 
                  mt: 2, 
                  mb: 3, 
                  py: 1.2,
                  fontWeight: 600,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: '1rem',
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.35)}`
                }}
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign in'}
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
                  New user?
                </Typography>
              </Divider>
              
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Typography variant="body1">
                  Don't have an account?{' '}
                  <RouterLink 
                    to="/register" 
                    style={{ 
                      color: theme.palette.primary.main,
                      textDecoration: 'none',
                      fontWeight: 600
                    }}
                  >
                    Sign up here
                  </RouterLink>
                </Typography>
              </Box>
            </Box>
          </Box>
          
          {/* Right side - Image/Background */}
          <Box 
            sx={{ 
              flex: { md: '2' },
              bgcolor: theme.palette.primary.main,
              backgroundImage: `linear-gradient(135deg, ${alpha(theme.palette.primary.dark, 0.8)} 0%, ${alpha(theme.palette.primary.main, 0.9)} 100%), url(https://images.unsplash.com/photo-1573495627361-d9b87960b12d?q=80&w=2069)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              display: { xs: 'none', md: 'flex' },
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              p: 4,
              position: 'relative'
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
                Problem Solutions
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, mb: 3 }}>
                Find solutions to your technical challenges and connect with our community of experts.
              </Typography>
            </Box>
          </Box>
        </Box>
      </Card>
    </Container>
  );
};

export default LoginPage;