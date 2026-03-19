import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';

import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

import { AuthContext } from '../auth/AuthContext.jsx';
import AuthLayout from '../components/AuthLayout.jsx';

const schema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  phone: z.string().optional(),
  city: z.string().optional()
});

export default function RegisterPage() {
  const { register } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const {
    register: reg,
    handleSubmit,
    formState: { errors, isSubmitting, isValid }
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: { full_name: '', email: '', password: '', phone: '', city: '' }
  });

  async function onSubmit(values) {
    try {
      await register(values);
      enqueueSnackbar('Account created. Please log in.', { variant: 'success' });
      navigate('/login');
    } catch (e) {
      const msg = e?.response?.data?.message || 'Registration failed';
      enqueueSnackbar(msg, { variant: 'error' });
    }
  }

  return (
    <AuthLayout
      title="Worker Registration"
      subtitle="Required fields are marked. Enter your details below to create an account."
    >
      <Stack spacing={2} component="form" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          required
          label="Full Name"
          placeholder="e.g., Srimathi K"
          autoComplete="name"
          {...reg('full_name')}
          error={Boolean(errors.full_name)}
          helperText={errors.full_name?.message ?? 'Enter your full legal name (min 2 characters).'}
          fullWidth
        />
        <TextField
          required
          label="Email"
          type="email"
          placeholder="e.g., srimathi@example.com"
          autoComplete="email"
          {...reg('email')}
          error={Boolean(errors.email)}
          helperText={errors.email?.message ?? 'Use the email you want for your login.'}
          fullWidth
        />
        <TextField
          required
          label="Password"
          type="password"
          placeholder="Min 8 characters"
          autoComplete="new-password"
          {...reg('password')}
          error={Boolean(errors.password)}
          helperText={errors.password?.message ?? 'At least 8 characters.'}
          fullWidth
        />

        <TextField
          label="Phone (optional)"
          placeholder="e.g., 9876543210"
          autoComplete="tel"
          {...reg('phone')}
          error={Boolean(errors.phone)}
          helperText={errors.phone?.message ?? 'Optional. Used for contact if needed.'}
          fullWidth
        />
        <TextField
          label="City (optional)"
          placeholder="e.g., Chennai"
          autoComplete="address-level2"
          {...reg('city')}
          error={Boolean(errors.city)}
          helperText={errors.city?.message ?? 'Optional. Helps contextualize monitoring.'}
          fullWidth
        />

        <Button type="submit" variant="contained" disabled={isSubmitting || !isValid}>
          {isSubmitting ? 'Creating...' : 'Create Account'}
        </Button>

        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          By continuing, you agree to the parametric insurance terms.
        </Typography>
      </Stack>
    </AuthLayout>
  );
}

