import React, { useMemo } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AppShell from './components/AppShell.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import RequireAdmin from './components/RequireAdmin.jsx';

import LandingPage from './pages/LandingPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import WorkerDashboardPage from './pages/WorkerDashboardPage.jsx';
import PolicyPurchasePage from './pages/PolicyPurchasePage.jsx';
import ClaimStatusPage from './pages/ClaimStatusPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import AnalyticsAndReportsPage from './pages/AnalyticsAndReportsPage.jsx';

export default function App() {
  const location = useLocation();
  const activeRoute = useMemo(() => {
    if (location.pathname.startsWith('/admin')) return 'admin';
    if (location.pathname.startsWith('/worker/purchase')) return 'purchase';
    if (location.pathname.startsWith('/worker/claims')) return 'claims';
    if (location.pathname.startsWith('/worker/dashboard')) return 'dashboard';
    return '';
  }, [location.pathname]);

  return (
    <AppShell activeRoute={activeRoute}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/worker/dashboard"
          element={
            <RequireAuth>
              <WorkerDashboardPage />
            </RequireAuth>
          }
        />
        <Route
          path="/worker/purchase"
          element={
            <RequireAuth>
              <PolicyPurchasePage />
            </RequireAuth>
          }
        />
        <Route
          path="/worker/claims"
          element={
            <RequireAuth>
              <ClaimStatusPage />
            </RequireAuth>
          }
        />

        <Route
          path="/admin"
          element={
            <RequireAuth>
              <RequireAdmin>
                <AdminDashboardPage />
              </RequireAdmin>
            </RequireAuth>
          }
        />
        <Route
          path="/admin/analytics"
          element={
            <RequireAuth>
              <RequireAdmin>
                <AnalyticsAndReportsPage />
              </RequireAdmin>
            </RequireAuth>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

