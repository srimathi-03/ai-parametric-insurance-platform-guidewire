import React, { useContext } from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';

import { AuthContext } from '../auth/AuthContext.jsx';

export default function AppShell({ children, activeRoute }) {
  const { user, logout } = useContext(AuthContext);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static" elevation={0}>
        <Toolbar sx={{ gap: 1 }}>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            AI Parametric Insurance
          </Typography>

          {user?.role === 'admin' ? (
            <Button color="inherit" variant={activeRoute === 'admin' ? 'outlined' : 'text'} href="/admin">
              Admin
            </Button>
          ) : null}
          <Button
            color="inherit"
            variant={activeRoute === 'dashboard' ? 'outlined' : 'text'}
            href="/worker/dashboard"
          >
            Dashboard
          </Button>
          {user?.role !== 'admin' ? (
            <>
              <Button
                color="inherit"
                variant={activeRoute === 'purchase' ? 'outlined' : 'text'}
                href="/worker/purchase"
              >
                Policy Purchase
              </Button>
              <Button color="inherit" variant={activeRoute === 'claims' ? 'outlined' : 'text'} href="/worker/claims">
                Claims
              </Button>
            </>
          ) : null}
          {user ? (
            <Button color="inherit" onClick={logout} variant="text">
              Logout
            </Button>
          ) : (
            <>
              <Button color="inherit" href="/login">
                Login
              </Button>
              <Button color="inherit" href="/register">
                Register
              </Button>
            </>
          )}
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 3, flexGrow: 1 }}>
        {children}
      </Container>
    </Box>
  );
}

