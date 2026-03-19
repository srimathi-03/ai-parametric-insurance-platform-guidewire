import React, { useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import { useSnackbar } from 'notistack';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend } from 'recharts';

function groupTrend(data) {
  // data: [{day,status,total}]
  const days = [...new Set(data.map((d) => d.day))].sort();
  const statuses = [...new Set(data.map((d) => d.status))];
  return days.map((day) => {
    const row = { day };
    for (const s of statuses) row[s] = 0;
    for (const d of data) {
      if (d.day === day) row[d.status] = d.total;
    }
    return row;
  });
}

export default function AnalyticsAndReportsPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [analytics, setAnalytics] = useState(null);

  async function refresh() {
    setLoading(true);
    try {
      const res = await api.get('/admin/analytics');
      setAnalytics(res.data.analytics);
    } catch (e) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to load analytics', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 60000);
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

  const trendData = groupTrend(analytics?.claimTrend || []);
  const claimStatuses = [...new Set((analytics?.claimTrend || []).map((d) => d.status))];

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 900, mb: 2 }}>
        Analytics & Reports
      </Typography>

      <Stack spacing={2}>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Claims Trend (by day and status)
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Visualizes how claims move through `PENDING/APPROVED/REJECTED`.
          </Typography>
          <Box sx={{ height: 320, mt: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis />
                <Tooltip />
                <Legend />
                {claimStatuses.map((s, idx) => (
                  <Bar key={s} dataKey={s} name={s} stackId="a" fill={idx === 0 ? '#1976d2' : idx === 1 ? '#ed6c02' : '#2e7d32'} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Recent Disruption Risk vs Readings
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Correlates Environmental API readings with the AI risk score.
          </Typography>
          <Box sx={{ height: 320, mt: 1 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={(analytics?.eventsLast || []).slice().reverse()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="created_at" tick={false} />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="risk_score" name="Risk Score" stroke="#1976d2" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        </Paper>
      </Stack>
    </Box>
  );
}

