import React, { createContext, useState, useEffect } from 'react';
import { authApi } from '../../infrastructure/api';
import { STORAGE_KEYS } from '../../shared/constants/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      const storedToken = localStorage.getItem(STORAGE_KEYS.token);
      const storedUser = localStorage.getItem(STORAGE_KEYS.user);

      if (!storedToken || !storedUser) {
        if (active) setLoading(false);
        return;
      }

      try {
        const parsedUser = JSON.parse(storedUser);
        const response = await authApi.getMe();
        const freshUser = response.data?.user;

        if (!active) return;

        const normalizedUser = {
          ...parsedUser,
          id: freshUser?._id || freshUser?.id || parsedUser.id,
          name: freshUser?.name || parsedUser.name,
          email: freshUser?.email || parsedUser.email,
          phone: freshUser?.phone || parsedUser.phone,
          role: freshUser?.role || parsedUser.role,
        };

        setToken(storedToken);
        setUser(normalizedUser);
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(normalizedUser));
      } catch (err) {
        localStorage.removeItem(STORAGE_KEYS.token);
        localStorage.removeItem(STORAGE_KEYS.user);
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const register = async (name, email, phone, password) => {
    try {
      setError(null);
      const response = await authApi.register({ name, email, phone, password });

      const { token: newToken, user: newUser } = response.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem(STORAGE_KEYS.token, newToken);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(newUser));

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Đăng ký thất bại';
      setError(errorMessage);
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const response = await authApi.login({ email, password });

      const { token: newToken, user: newUser } = response.data;
      setToken(newToken);
      setUser(newUser);
      localStorage.setItem(STORAGE_KEYS.token, newToken);
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(newUser));

      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Đăng nhập thất bại';
      setError(errorMessage);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem(STORAGE_KEYS.token);
    localStorage.removeItem(STORAGE_KEYS.user);
  };

  const value = {
    user,
    token,
    loading,
    error,
    register,
    login,
    logout,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'admin',
    isStaff: user?.role === 'staff',
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth phải được sử dụng bên trong AuthProvider');
  }
  return context;
};
