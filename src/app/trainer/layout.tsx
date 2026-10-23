'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';

export default function TrainerLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'TRAINER') {
      router.replace('/app');
    }
  }, [loading, user, router]);

  if (loading || !user || user.role !== 'TRAINER') {
    return <div className="full-page-loader">Loading...</div>;
  }

  return <>{children}</>;
}
