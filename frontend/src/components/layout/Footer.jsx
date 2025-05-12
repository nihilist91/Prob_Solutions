import React from 'react';
import { Box, Container, Typography, Link } from '@mui/material';

const Footer = () => {
  return (
    <Box component="footer" sx={{ py: 3, mt: 'auto', backgroundColor: 'primary.main', color: 'white' }}>
      <Container maxWidth="lg">
        <Typography variant="body2" align="center">
          © {new Date().getFullYear()} Problem Solutions Platform
        </Typography>
        <Typography variant="body2" align="center">
          <Link color="inherit" href="/" sx={{ mx: 1 }}>
            Home
          </Link>
          <Link color="inherit" href="/problems" sx={{ mx: 1 }}>
            Problems
          </Link>
          <Link color="inherit" href="/about" sx={{ mx: 1 }}>
            About
          </Link>
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;