import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode } from 'react';

/**
 * Wraps admin‑only pages. If the user is not logged in or is not an admin,
 * they are redirected to the home page (or login page). The component does
 * not render its children until the auth check passes.
 */
export default function AdminGuard({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (user.role !== 'admin') {
        router.replace('/');
      }
    }
  }, [user, loading, router]);

  // While we are determining auth status, render nothing.
  if (loading || !user || user.role !== 'admin') return null;
  return <>{children}</>;
}
