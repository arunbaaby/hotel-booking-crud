'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LoginModal({ isOpen, onClose, onSuccess }: LoginModalProps) {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }

    try {
      // Step 1: Try to login
      const loginRes = await fetch('http://127.0.0.1:8000/api/login', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const loginData = await loginRes.json();

      if (loginRes.ok) {
        // Existing user logged in successfully
        login(loginData.token, loginData.user);
        onClose();
        if (loginData.user?.role === 'admin') {
          router.push('/admin');
        } else if (onSuccess) {
          onSuccess();
        }
        return;
      }

      // Step 2: If login failed, try to register (new user)
      const regRes = await fetch('http://127.0.0.1:8000/api/register', {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, password_confirmation: password }),
      });
      const regData = await regRes.json();

      if (regRes.ok) {
        // New user registered and logged in
        login(regData.token, regData.user);
        onClose();
        if (onSuccess) onSuccess();
        return;
      }

      // Both failed — most likely wrong password for an existing account
      if (regData.errors?.email) {
        // Email already taken but wrong password
        setError('Wrong password. Please try again.');
      } else {
        setError(regData.message || 'Something went wrong. Please try again.');
      }
    } catch {
      setError('Network error – please ensure the backend server is running');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-2xl overflow-hidden relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>

        <div className="p-8">
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="flex items-center gap-1">
              <span className="text-2xl font-extrabold tracking-tight text-brand-navy">book</span>
              <span className="text-white text-sm font-extrabold px-2 py-0.5 rounded-lg bg-brand-red">My</span>
              <span className="text-2xl font-extrabold tracking-tight text-brand-navy">Hotel</span>
            </div>
          </div>

          <h2 className="text-center text-lg font-bold text-gray-800 mb-1">Welcome</h2>
          <p className="text-center text-sm text-gray-500 mb-6">
            Enter your email and password to login or create a new account.
          </p>

          {error && (
            <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="modal-email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                id="modal-email"
                required
                autoFocus
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm placeholder-gray-400 focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy transition-colors"
              />
            </div>
            <div>
              <label htmlFor="modal-password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
                <span className="ml-1 text-gray-400 font-normal">(min. 8 characters)</span>
              </label>
              <input
                type="password"
                id="modal-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm placeholder-gray-400 focus:border-brand-navy focus:outline-none focus:ring-1 focus:ring-brand-navy transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 rounded-lg bg-brand-navy px-4 py-3 text-white font-bold hover:bg-brand-navy-dark focus:outline-none disabled:opacity-60 transition-colors"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                  </svg>
                  Please wait…
                </span>
              ) : 'Continue'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-gray-400">
            New accounts are created automatically. By continuing you agree to our{' '}
            <span className="text-brand-navy font-medium">Terms of Service</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
