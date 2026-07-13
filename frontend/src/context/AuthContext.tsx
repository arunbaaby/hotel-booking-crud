'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// Define the shape of our User and Context
interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  loading: boolean;
  isLoginModalOpen: boolean;
  showLogin: () => void;
  hideLogin: () => void;
}

import LoginModal from '@/components/LoginModal';

// Create the Context with a default undefined value
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  // When the app loads, check Local Storage for an existing token & user
  useEffect(() => {
    const init = async () => {
      const storedToken = localStorage.getItem('token');
      const storedUser = localStorage.getItem('user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    };
    init();
  }, []);

  // Login function: Saves to state AND Local Storage
  const login = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
  };

  // Logout function: Clears state AND Local Storage
  const logout = () => {
    try {
    } catch (e: unknown) {
      const errorMessage = e instanceof Error ? e.message : String(e);
      // Assuming setError exists in actual implementation or needs to be ignored
    } finally {
      setToken(null);
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  };

  const showLogin = () => setIsLoginModalOpen(true);
  const hideLogin = () => setIsLoginModalOpen(false);

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading, isLoginModalOpen, showLogin, hideLogin }}>
      {children}
      <LoginModal isOpen={isLoginModalOpen} onClose={hideLogin} />
    </AuthContext.Provider>
  );
}

// Custom hook to easily use the AuthContext in any component
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
