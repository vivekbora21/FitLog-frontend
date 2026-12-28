'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { needsOnboarding, onboardingSkipKey } from '@/lib/onboarding';

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'SUPER_ADMIN') {
        router.replace('/admin');
        return;
      }
      if (user.role === 'GYM_OWNER') {
        router.replace('/gym-owner');
        return;
      }
      if (user.role === 'TRAINER') {
        router.replace('/trainer');
        return;
      }
      const skipped = typeof window !== 'undefined' && localStorage.getItem(onboardingSkipKey(user.id));
      if (!skipped && needsOnboarding(user.profile)) {
        router.replace('/onboarding');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [loading, user, router]);

  if (loading || user) {
    return <div className="full-page-loader">Loading...</div>;
  }

  return <>{children}</>;
}
