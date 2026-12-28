'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Dumbbell, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import styles from '@/app/auth.module.css';
import localStyles from './accept.module.css';

type Status = 'pending' | 'accepting' | 'success' | 'error';

export default function AcceptInvitationPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;
  const { user, loading, refreshUser } = useAuth();

  const [status, setStatus] = useState<Status>('pending');
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{ gym_name?: string; role?: string } | null>(null);
  const attempted = useRef(false);

  useEffect(() => {
    if (loading || !user || attempted.current) return;
    attempted.current = true;

    async function accept() {
      setStatus('accepting');
      try {
        const membership = await api.acceptInvitation(token);
        setResult({ gym_name: membership.gym_name, role: membership.role });
        setStatus('success');
        await refreshUser();
      } catch (err) {
        setMessage(err instanceof Error ? err.message : 'This invitation could not be accepted.');
        setStatus('error');
      }
    }
    accept();
  }, [loading, user, token, refreshUser]);

  if (loading || (!user && status === 'pending')) {
    return (
      <div className={styles.shell}>
        <div className={styles.container}>
          <Card elevated>
            <div className="full-page-loader">Loading...</div>
          </Card>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className={styles.shell}>
        <div className={styles.container}>
          <div className={styles.logo}>
            <Dumbbell size={26} className={styles.logoMark} />
            <span>FitLog Pro</span>
          </div>
          <Card elevated>
            <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
              <h2 style={{ marginBottom: '0.5rem' }}>Log in to accept this invitation</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                Sign in with the email address this invitation was sent to, then revisit this link to join the gym.
              </p>
              <Button variant="primary" onClick={() => router.push('/login')}>
                Go to Login
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.shell}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <Dumbbell size={26} className={styles.logoMark} />
          <span>FitLog Pro</span>
        </div>
        <Card elevated>
          <div style={{ textAlign: 'center', padding: '1.5rem 1rem' }}>
            {(status === 'pending' || status === 'accepting') && (
              <>
                <Loader2 size={32} className={localStyles.spinner} style={{ marginBottom: '1rem' }} />
                <h2>Accepting your invitation...</h2>
              </>
            )}

            {status === 'success' && (
              <>
                <CheckCircle2 size={36} color="var(--color-primary)" style={{ marginBottom: '1rem' }} />
                <h2 style={{ marginBottom: '0.5rem' }}>You&apos;re in!</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>
                  You&apos;ve joined {result?.gym_name || 'the gym'} as a {(result?.role || 'MEMBER').toLowerCase()}.
                </p>
                <Button variant="primary" onClick={() => router.push('/dashboard')}>
                  Continue to Dashboard
                </Button>
              </>
            )}

            {status === 'error' && (
              <>
                <AlertCircle size={36} color="var(--color-danger, #DC2626)" style={{ marginBottom: '1rem' }} />
                <h2 style={{ marginBottom: '0.5rem' }}>Invitation couldn&apos;t be accepted</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '1.25rem' }}>{message}</p>
                <Button variant="secondary" onClick={() => router.push('/dashboard')}>
                  Go to Dashboard
                </Button>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
