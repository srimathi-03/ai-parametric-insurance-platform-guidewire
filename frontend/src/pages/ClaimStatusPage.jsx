import React, { useEffect, useState } from 'react';
import api from '../api/apiClient.js';
import { useSnackbar } from 'notistack';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';

export default function ClaimStatusPage() {
  const { enqueueSnackbar } = useSnackbar();
  const [loading, setLoading] = useState(true);
  const [claims, setClaims] = useState([]);

  async function refresh() {
    setLoading(true);
    try {
      const res = await api.get('/claims');
      setClaims(res.data.claims || []);
    } catch (e) {
      enqueueSnackbar(e?.response?.data?.message || 'Failed to load claims', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    const id = setInterval(refresh, 30000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const statusColor = (s) => {
    if (s === 'APPROVED') return 'success';
    if (s === 'PENDING') return 'warning';
    if (s === 'REJECTED') return 'error';
    return 'default';
  };

  return (
    <Box>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 800 }}>
          Claim Status
        </Typography>
        <Button variant="outlined" onClick={refresh} disabled={loading}>
          Refresh
        </Button>
      </Stack>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        ) : claims.length === 0 ? (
          <Typography sx={{ mt: 2, color: 'text.secondary' }}>
            No claims yet. When environmental disruptions exceed thresholds, eligible workers are automatically triggered.
          </Typography>
        ) : (
          <Stack spacing={1.5}>
            {claims.map((c) => (
              <Paper key={c.id} variant="outlined" sx={{ p: 1.5, borderRadius: 2, bgcolor: '#fafafa' }}>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ justifyContent: 'space-between' }}>
                  <Chip label={c.status} color={statusColor(c.status)} />
                  <Typography variant="caption" color="text.secondary">
                    {String(c.created_at).slice(0, 19).replace('T', ' ')}
                  </Typography>
                </Stack>
                <Divider sx={{ my: 1 }} />
                <Typography variant="body2">
                  Claim Amount: <b>₹{Number(c.claim_amount).toLocaleString()}</b>
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Risk Score at Trigger: <b>{Number(c.risk_score).toFixed(1)}</b>
                </Typography>
                <Typography variant="body2" sx={{ mt: 0.5 }}>
                  Payout Status: <b>{c.payout_status || 'NOT_PAID'}</b>
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Transaction Status: <b>{c.transaction_status || 'Not processed yet'}</b>
                </Typography>
              </Paper>
            ))}
          </Stack>
        )}
      </Paper>
    </Box>
  );
}

