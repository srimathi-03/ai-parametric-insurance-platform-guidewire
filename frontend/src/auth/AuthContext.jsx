import React, { createContext, useEffect, useMemo, useState } from 'react';
import api from '../api/apiClient.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const isAuthed = Boolean(token);

  useEffect(() => {
    if (!token) return;
    // Keep user in sync (optional).
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.worker || user);
      })
      .catch(() => {
        // Token invalid/expired.
        setToken('');
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = useMemo(() => {
    async function login({ email, password }) {
      const res = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.worker));
      setToken(res.data.token);
      setUser(res.data.worker);
      return res.data.worker;
    }

    async function register({ full_name, email, password, phone, city }) {
      const res = await api.post('/auth/register', { full_name, email, password, phone, city });
      return res.data;
    }

    function logout() {
      setToken('');
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    return {
      token,
      user,
      isAuthed,
      login,
      register,
      logout
    };
  }, [token, user, isAuthed]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

