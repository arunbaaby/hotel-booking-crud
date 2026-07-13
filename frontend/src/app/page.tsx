'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import HotelsPage from './hotels/page';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role === 'admin') {
      router.replace('/admin');
    }
  }, [user, loading, router]);

  // While loading or redirecting admin, show nothing (avoids flash)
  if (loading || user?.role === 'admin') return null;

  return <HotelsPage />;
}
