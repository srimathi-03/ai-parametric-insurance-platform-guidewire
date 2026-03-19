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
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters')
});

export default function LoginPage() {
  const { login } = useContext(AuthContext);
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid }
  } = useForm({
    resolver: zodResolver(schema),
    mode: 'onChange',
    reValidateMode: 'onChange',
    defaultValues: { email: '', password: '' }
  });

  async function onSubmit(values) {
    try {
      const worker = await login(values);
      enqueueSnackbar(`Welcome, ${worker.full_name || 'worker'}!`, { variant: 'success' });
      navigate(worker.role === 'admin' ? '/admin/analytics' : '/worker/dashboard');
    } catch (e) {
      const msg = e?.response?.data?.message || 'Login failed';
      enqueueSnackbar(msg, { variant: 'error' });
    }
  }

  return (
    <AuthLayout
      title="Log In"
      subtitle="Enter your registered email and password to access your worker dashboard."
    >
      <Stack spacing={2} component="form" onSubmit={handleSubmit(onSubmit)}>
        <TextField
          required
          label="Email"
          type="email"
          placeholder="e.g., srimathi@example.com"
          autoComplete="email"
          {...register('email')}
          error={Boolean(errors.email)}
          helperText={errors.email?.message ?? 'Use the email you used during registration.'}
          fullWidth
        />

        <TextField
          required
          label="Password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          {...register('password')}
          error={Boolean(errors.password)}
          helperText={errors.password?.message ?? 'Password must be at least 8 characters.'}
          fullWidth
        />

        <Button type="submit" variant="contained" disabled={isSubmitting || !isValid}>
          {isSubmitting ? 'Logging in...' : 'Log In'}
        </Button>

        <Button variant="text" href="/register" sx={{ alignSelf: 'flex-start' }}>
          New here? Create an account
        </Button>
      </Stack>
    </AuthLayout>
  );
}

