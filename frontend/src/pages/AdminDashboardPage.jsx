import React, { useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import { useSnackbar } from 'notistack';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Divider from '@mui/material/Divider';
import Button from '@mui/material/Button';

function StatCard({ title, value }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
      <Typography variant="body2" color="text.secondary">
        {title}
      </Typography>
      <Typography variant="h4" sx={{ fontWeight: 900, mt: 0.5 }}>
        {value}
      </Typography>
    </Paper>
  );
}

function SmallTable({ title, rows, renderRow }) {
  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
      <Typography variant="h6" sx={{ fontWeight: 800 }}>
        {title}
      </Typography>
      <Divider sx={{ my: 1 }} />
      {rows.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          No data.
        </Typography>
      ) : (
        <Stack spacing={1}>
          {rows.map((r) => (
            <Box key={r.id} sx={{ '&:hover': { bgcolor: 'action.hover' }, p: 1, borderRadius: 1 }}>
              {renderRow(r)}
            </Box>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

export default function AdminDashboardPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);
  const [tables, setTables] = useState(null);

  async function refresh() {
    setLoading(true);
    try {
      const [aRes, tRes] = await Promise.all([api.get('/admin/analytics'), api.get('/admin/tables?limit=10&offset=0')]);
      setAnalytics(aRes.data.analytics);
      setTables(tRes.data);
    } catch (e) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to load admin dashboard', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 45000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  const workers = tables?.workers || [];
  const policies = tables?.policies || [];
  const claims = tables?.claims || [];
  const events = tables?.events || [];

  return (
    <Box>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 900 }}>
          Admin Dashboard
        </Typography>
        <Button variant="outlined" href="/admin/analytics">
          Analytics & Reports
        </Button>
      </Stack>

      <Grid container spacing={2}>
        <Grid item xs={12} md={3}>
          <StatCard title="Workers" value={analytics?.workers ?? 0} />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Active Policies" value={analytics?.activePolicies ?? 0} />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard title="Total Transactions" value={analytics?.payoutSummary?.totalTransactions ?? 0} />
        </Grid>
        <Grid item xs={12} md={3}>
          <StatCard
            title="Total Payout Amount"
            value={`₹${Number(analytics?.payoutSummary?.totalPayoutAmount ?? 0).toLocaleString()}`}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <SmallTable
            title="Latest Environmental Events"
            rows={events.slice(0, 8)}
            renderRow={(e) => (
              <Stack spacing={0.5}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {e.event_type}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {String(e.created_at).slice(0, 19).replace('T', ' ')} | Rain {Number(e.rainfall_mm).toFixed(1)}mm | AQI {Number(e.aqi).toFixed(1)}
                </Typography>
              </Stack>
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SmallTable
            title="Latest Claims"
            rows={claims.slice(0, 8)}
            renderRow={(c) => (
              <Stack spacing={0.5}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  Claim #{c.id} • {c.status}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Amount ₹{Number(c.claim_amount).toLocaleString()} • Risk {Number(c.risk_score).toFixed(1)}
                </Typography>
              </Stack>
            )}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <SmallTable
            title="Latest Policies"
            rows={policies.slice(0, 8)}
            renderRow={(p) => (
              <Stack spacing={0.5}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  Policy #{p.id} • Worker #{p.worker_id}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Coverage ₹{Number(p.coverage_amount).toLocaleString()} | Premium ₹{Number(p.premium).toLocaleString()}
                </Typography>
              </Stack>
            )}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <SmallTable
            title="Latest Workers"
            rows={workers.slice(0, 8)}
            renderRow={(w) => (
              <Stack spacing={0.5}>
                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                  {w.full_name} ({w.role})
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {w.email} • {String(w.created_at).slice(0, 10)}
                </Typography>
              </Stack>
            )}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

