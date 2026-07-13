'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean; // Optional flag to require admin role
}

export default function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { user, token, loading, showLogin } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      // If not logged in, redirect to home and show login modal
      if (!token || !user) {
        router.push('/');
        showLogin();
      } 
      // If the route requires admin, but the user is not an admin, redirect them
      else if (requireAdmin && user.role !== 'admin') {
        router.push('/'); // Or an unauthorized page
      }
    }
  }, [user, token, loading, router, requireAdmin]);

  // While loading or if not authorized, render nothing (or a spinner)
  if (loading || !token || !user || (requireAdmin && user.role !== 'admin')) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return <>{children}</>;
}
