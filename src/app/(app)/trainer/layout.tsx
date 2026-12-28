'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';

export default function AppTrainerLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  const isAuthorizedTrainer = Boolean(
    user && (
      user.role === 'TRAINER' ||
      user.role === 'SUPER_ADMIN' ||
      user.memberships?.some((m) => (m.role === 'TRAINER' || m.role === 'OWNER') && m.status === 'ACTIVE')
    )
  );

  useEffect(() => {
    if (!loading && user && !isAuthorizedTrainer) {
      router.replace('/dashboard');
    }
  }, [loading, user, isAuthorizedTrainer, router]);

  if (loading || !user || !isAuthorizedTrainer) {
    return <div className="full-page-loader">Loading...</div>;
  }

  return <>{children}</>;
}
