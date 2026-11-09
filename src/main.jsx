import React from 'react';
import { createRoot } from 'react-dom/client';
import { Container, CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import Layout from './containers/Layout/Layout';
import './styles.css';

const theme = createTheme({ palette: { primary: { main: '#222b45' }, secondary: { main: '#dc6b5a' } } });

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Container maxWidth="lg">
        <Layout />
      </Container>
    </ThemeProvider>
  </React.StrictMode>
);
