import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: Record<string, unknown>) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GUEST_USER: User = {
  id: '99999999-9999-4999-8999-999999999999',
  email: 'player@courtmate.app',
  role: 'ADMIN',
  profile: {
    id: '88888888-8888-4888-8888-888888888888',
    userId: '99999999-9999-4999-8999-999999999999',
    fullName: 'CourtMate Player',
    location: 'San Francisco, CA',
    preferredSportId: '11111111-1111-4111-8111-111111111111',
    preferredSport: { id: '11111111-1111-4111-8111-111111111111', name: 'Tennis' },
    skillLevel: 'INTERMEDIATE',
    playingAvailability: 'Weekends, Evenings',
    preferredPlayingTime: '18:00 - 20:00',
  },
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(GUEST_USER);
  const [loading, setLoading] = useState(false);

  const refreshUser = async () => {
    const token = localStorage.getItem('courtmate_token');
    if (!token) {
      setUser(GUEST_USER);
      setLoading(false);
      return;
    }
    try {
      const res = await api.get('/auth/me');
      setUser(res.data.user);
    } catch {
      localStorage.removeItem('courtmate_token');
      setUser(GUEST_USER);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('courtmate_token', res.data.token);
    setUser(res.data.user);
  };

  const register = async (payload: Record<string, unknown>) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('courtmate_token', res.data.token);
    setUser(res.data.user);
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // ignore
    }
    localStorage.removeItem('courtmate_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
