'use client';

import React, { useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Users } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export default function TrainerPortalPage() {
  const { user } = useAuth();
  const router = useRouter();

  const activeTrainerMembership = useMemo(
    () => user?.memberships?.find((m) => m.role === 'TRAINER' && m.status === 'ACTIVE'),
    [user]
  );

  useEffect(() => {
    if (activeTrainerMembership) {
      router.replace('/app/trainer');
    }
  }, [activeTrainerMembership, router]);

  if (activeTrainerMembership) {
    return <div className="full-page-loader">Loading...</div>;
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <Card elevated style={{ maxWidth: 440, textAlign: 'center', padding: '2.5rem' }}>
        <Users size={40} style={{ marginBottom: '1rem', opacity: 0.6 }} />
        <h1 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No gym yet</h1>
        <p style={{ color: 'var(--text-secondary, #64748B)', marginBottom: '1.5rem' }}>
          You&apos;re set up as a trainer, but you haven&apos;t been added to a gym yet.
          Ask a gym owner to invite you as a trainer to get started.
        </p>
        <Button variant="secondary" onClick={() => router.push('/app')}>
          Go to my dashboard
        </Button>
      </Card>
    </div>
  );
}
