import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSession, saveSession, clearSession } from './storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cek sesi tersimpan saat app dibuka (AsyncStorage)
  useEffect(() => {
    (async () => {
      const session = await getSession();
      setUser(session);
      setLoading(false);
    })();
  }, []);

  const login = useCallback(async (userData) => {
    await saveSession(userData);
    setUser(userData);
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    setUser(null);
  }, []);

  // Perbarui data profil yang sedang login (nama, email, dsb) dan simpan ke sesi
  const updateProfile = useCallback(
    async (updates) => {
      const updatedUser = { ...user, ...updates };
      await saveSession(updatedUser);
      setUser(updatedUser);
      return updatedUser;
    },
    [user]
  );

  const isAdmin = user?.role === 'admin';

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, updateProfile, isAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
