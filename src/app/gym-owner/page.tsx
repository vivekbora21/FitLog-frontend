'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function GymOwnerIndexPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/gym-owner/dashboard');
  }, [router]);
  return null;
}
