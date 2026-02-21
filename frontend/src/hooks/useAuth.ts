'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import Cookies from 'js-cookie';
import api from '@/lib/api';
import { User } from '@/types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const response = await api.get('/auth/me');
      setUser(response.data);
      Cookies.set('userId', response.data.id, { expires: 7 });
    } catch (error) {
      setUser(null);
      Cookies.remove('accessToken');
      Cookies.remove('refreshToken');
      Cookies.remove('userId');
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = Cookies.get('accessToken');
      if (token) {
        await refreshUser();
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    const { user: userData, accessToken, refreshToken } = response.data;

    Cookies.set('accessToken', accessToken, { expires: 1 / 96 });
    Cookies.set('refreshToken', refreshToken, { expires: 7 });
    Cookies.set('userId', userData.id, { expires: 7 });

    setUser(userData);
  };

  const register = async (username: string, email: string, password: string) => {
    const response = await api.post('/auth/register', {
      username,
      email,
      password,
    });
    const { user: userData, accessToken, refreshToken } = response.data;

    Cookies.set('accessToken', accessToken, { expires: 1 / 96 });
    Cookies.set('refreshToken', refreshToken, { expires: 7 });
    Cookies.set('userId', userData.id, { expires: 7 });

    setUser(userData);
  };

  const logout = () => {
    api.post('/auth/logout').catch(() => {});
    Cookies.remove('accessToken');
    Cookies.remove('refreshToken');
    Cookies.remove('userId');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
