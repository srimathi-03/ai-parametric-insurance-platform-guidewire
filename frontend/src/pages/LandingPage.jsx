import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';

export default function LandingPage() {
  return (
    <Box>
      <Paper elevation={0} sx={{ p: 3, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          AI-Powered Parametric Insurance for Gig Workers
        </Typography>
        <Typography sx={{ mt: 1, color: 'text.secondary' }}>
          Get automatic disruption alerts and claim payouts when heavy rain, extreme heat, or high pollution impacts your area.
        </Typography>

        <Grid container spacing={2} sx={{ mt: 3 }}>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                How it works
              </Typography>
              <Typography sx={{ mt: 1, color: 'text.secondary' }}>
                1) Register and create a weekly protection policy
                <br />
                2) Environmental APIs detect disruptions continuously
                <br />
                3) Claims are created automatically and payouts are simulated via Razorpay Sandbox
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={12} md={6}>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Ready to protect your income?
              </Typography>
              <Typography sx={{ mt: 1, color: 'text.secondary' }}>
                Start in minutes. Purchase a weekly income protection policy and track alerts instantly.
              </Typography>
              <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                <Button variant="contained" href="/register">
                  Create Account
                </Button>
                <Button variant="outlined" href="/login">
                  Log In
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Paper>
    </Box>
  );
}

