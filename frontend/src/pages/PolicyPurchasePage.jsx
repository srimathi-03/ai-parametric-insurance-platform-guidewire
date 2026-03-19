import React, { useEffect, useMemo, useState } from 'react';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import api from '../api/apiClient.js';

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import CircularProgress from '@mui/material/CircularProgress';

const schema = z.object({
  coverage_amount: z
    .number({ invalid_type_error: 'Coverage amount is required' })
    .positive('Coverage amount must be > 0')
});

function estimatePremium({ coverageAmount, riskScore }) {
  const baseRate = 0.02;
  const riskMarkupRate = riskScore / 10000;
  const premium = Number(coverageAmount) * (baseRate + riskMarkupRate);
  return Number(premium.toFixed(2));
}

export default function PolicyPurchasePage() {
  const { enqueueSnackbar } = useSnackbar();
  const [risk, setRisk] = useState(null);
  const [loadingRisk, setLoadingRisk] = useState(true);
  const coverageWindow = useMemo(() => {
    const start = new Date();
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    const fmt = (d) => d.toISOString().slice(0, 10);
    return { start: fmt(start), end: fmt(end) };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    formState: { isSubmitting, errors }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { coverage_amount: 10000 }
  });

  const coverageAmount = watch('coverage_amount');

  const estimatedPremium = useMemo(() => {
    if (!risk) return 0;
    return estimatePremium({ coverageAmount, riskScore: risk.risk_score });
  }, [coverageAmount, risk]);

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoadingRisk(true);
      try {
        const res = await api.get('/risk/current');
        if (mounted) setRisk(res.data);
      } catch (e) {
        enqueueSnackbar('Could not fetch current risk data. Using fallback values.', { variant: 'warning' });
        if (mounted) setRisk({ risk_score: 50, rainfallMm: 10, temperatureC: 30, aqi: 80 });
      } finally {
        setLoadingRisk(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSubmit(values) {
    try {
      const res = await api.post('/policies', {
        coverage_amount: values.coverage_amount
      });
      enqueueSnackbar('Policy purchased successfully. Claims will be automated on disruption.', { variant: 'success' });
    } catch (e) {
      enqueueSnackbar(e?.response?.data?.message || 'Policy purchase failed', { variant: 'error' });
    }
  }

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 800, mb: 2 }}>
        Weekly Income Protection Policy
      </Typography>

      <GridWrap>
        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Current Risk Snapshot
          </Typography>
          {loadingRisk ? (
            <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <>
              <Typography sx={{ mt: 1 }}>
                Risk Score: <b>{Number(risk?.risk_score ?? 0).toFixed(1)}</b>
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Rainfall: {Number(risk?.rainfallMm ?? 0).toFixed(1)} mm | Temperature: {Number(risk?.temperatureC ?? 0).toFixed(1)}°C | AQI: {Number(risk?.aqi ?? 0).toFixed(1)}
              </Typography>

              <Typography sx={{ mt: 1 }}>
                Estimated Premium: <b>₹{Number(estimatedPremium).toLocaleString()}</b>
              </Typography>

              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                Coverage window: {coverageWindow.start} to {coverageWindow.end} (7 days)
              </Typography>
            </>
          )}
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            Premium = coverage x (2% base + risk markup). Risk is computed by the Python AI Risk Engine.
          </Typography>
        </Paper>

        <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Purchase Policy
          </Typography>

          <Stack component="form" spacing={2} sx={{ mt: 1 }} onSubmit={handleSubmit(onSubmit)}>
            <TextField
              label="Coverage Amount (₹)"
              type="number"
              {...register('coverage_amount', { valueAsNumber: true })}
              error={Boolean(errors.coverage_amount)}
              helperText={errors.coverage_amount?.message}
              fullWidth
            />
            <Button type="submit" variant="contained" disabled={isSubmitting || !risk}>
              {isSubmitting ? 'Purchasing...' : 'Buy Weekly Policy'}
            </Button>
            <Typography variant="body2" color="text.secondary">
              After purchase, the system continuously monitors environmental disruptions and triggers claims automatically.
            </Typography>
          </Stack>
        </Paper>
      </GridWrap>
    </Box>
  );
}

function GridWrap({ children }) {
  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
      {children}
    </Box>
  );
}

