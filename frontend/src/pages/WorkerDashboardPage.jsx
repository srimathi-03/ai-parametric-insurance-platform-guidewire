import React, { useContext, useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useSnackbar } from 'notistack';

import api from '../api/apiClient.js';
import { AuthContext } from '../auth/AuthContext.jsx';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';

export default function WorkerDashboardPage() {
  const { user } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);

  const [activePolicy, setActivePolicy] = useState(null);
  const [events, setEvents] = useState([]);
  const [claims, setClaims] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [lastNotifiedEventId, setLastNotifiedEventId] = useState(null);
  const [lastNotifiedTransactionId, setLastNotifiedTransactionId] = useState(null);

  const claimStats = useMemo(() => {
    const byStatus = {};
    for (const c of claims || []) byStatus[c.status] = (byStatus[c.status] || 0) + 1;
    return Object.entries(byStatus).map(([status, total]) => ({ status, total }));
  }, [claims]);

  async function refresh() {
    setLoading(true);
    try {
      const [polRes, envRes, claimRes, txRes] = await Promise.all([
        api.get('/policies/active'),
        api.get('/environment/events'),
        api.get('/claims'),
        api.get('/transactions')
      ]);

      setActivePolicy(polRes.data.policy);
      setEvents(envRes.data.events || []);
      setClaims(claimRes.data.claims || []);
      setTransactions(txRes.data.transactions || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 25000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!events?.length) return;
    const latest = events[0];
    if (!latest?.id) return;
    if (lastNotifiedEventId !== latest.id && latest.risk_score >= 0) {
      // Basic notification. In production you'd use risk_score thresholds.
      enqueueSnackbar(`Disruption alert: ${latest.event_type}`, { variant: 'info' });
      setLastNotifiedEventId(latest.id);
    }
  }, [events]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!transactions?.length) return;
    const latest = transactions[0];
    if (!latest?.id) return;

    // Avoid firing an alert on initial load: only notify when we detect a new transaction id.
    if (lastNotifiedTransactionId === null) {
      setLastNotifiedTransactionId(latest.id);
      return;
    }

    if (lastNotifiedTransactionId !== latest.id) {
      const status = latest.status || '';
      if (status.includes('SUCCESS') || status === 'PAID') {
        enqueueSnackbar(`Payout simulated: ₹${Number(latest.amount || 0).toLocaleString()}`, { variant: 'success' });
      } else {
        enqueueSnackbar(`Payout update: ${status}`, { variant: 'info' });
      }
      setLastNotifiedTransactionId(latest.id);
    }
  }, [transactions]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  const colorMap = {
    ACTIVE: '#1976d2',
    PENDING: '#ed6c02',
    APPROVED: '#2e7d32',
    REJECTED: '#d32f2f'
  };

  const payoutBarData = (transactions || []).slice(0, 10).reverse().map((t) => ({
    day: t.created_at?.slice(0, 10) ?? '—',
    amount: Number(t.amount || 0)
  }));

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Welcome, {user?.full_name || 'Worker'}
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={5}>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Active Policy
              </Typography>
              {activePolicy ? (
                <Box sx={{ mt: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                    <Chip label="WEEKLY" color="primary" />
                    <Chip label={activePolicy.status} sx={{ bgcolor: '#e3f2fd', color: '#0d47a1' }} />
                  </Stack>
                  <Divider sx={{ my: 1.5 }} />
                  <Typography variant="body2" color="text.secondary">
                    Coverage Amount
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 900 }}>
                    ₹{Number(activePolicy.coverage_amount).toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Premium Paid
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800 }}>
                    ₹{Number(activePolicy.premium).toLocaleString()}
                  </Typography>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    Coverage window: {String(activePolicy.start_date).slice(0, 10)} - {String(activePolicy.end_date).slice(0, 10)}
                  </Typography>
                </Box>
              ) : (
                <Typography sx={{ mt: 2, color: 'text.secondary' }}>No active policy. Purchase one to enable automatic claims.</Typography>
              )}
            </Paper>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={7}>
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.05 }}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Disruption Alerts
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Based on Weather + Pollution monitoring. Latest readings drive risk scoring.
              </Typography>
              <Stack spacing={1} sx={{ mt: 1 }}>
                {(events || []).slice(0, 5).map((ev) => (
                  <Paper key={ev.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#fafafa' }}>
                    <Stack direction="row" spacing={1} alignItems="center" sx={{ justifyContent: 'space-between' }}>
                      <Chip label={ev.event_type} color="primary" />
                      <Typography variant="caption" color="text.secondary">
                        {String(ev.created_at).slice(0, 19).replace('T', ' ')}
                      </Typography>
                    </Stack>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      Rainfall: {Number(ev.rainfall_mm).toFixed(1)} mm | Temp: {Number(ev.temperature_c).toFixed(1)}°C | AQI: {Number(ev.aqi).toFixed(1)}
                    </Typography>
                    <Typography variant="body2">
                      Risk Score: <b>{Number(ev.risk_score).toFixed(1)}</b>
                    </Typography>
                  </Paper>
                ))}
              </Stack>
            </Paper>
          </motion.div>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Claim Status Overview
            </Typography>
            {claimStats.length ? (
              <Box sx={{ height: 240, mt: 1 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={claimStats}
                      dataKey="total"
                      nameKey="status"
                      innerRadius={55}
                      outerRadius={85}
                      cx="50%"
                      cy="50%"
                    >
                      {claimStats.map((entry, idx) => (
                        <Cell
                          key={`cell-${idx}`}
                          fill={colorMap[entry.status] || '#6c757d'}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            ) : (
              <Typography sx={{ mt: 2, color: 'text.secondary' }}>No claims yet.</Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Payout Activity
            </Typography>
            {payoutBarData.length ? (
              <Box sx={{ height: 240, mt: 1 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={payoutBarData}>
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="amount" fill="#1976d2" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            ) : (
              <Typography sx={{ mt: 2, color: 'text.secondary' }}>No payouts yet.</Typography>
            )}
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Claims approved by risk scoring trigger automated Razorpay sandbox payouts.
            </Typography>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

