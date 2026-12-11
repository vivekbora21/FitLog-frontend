'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { Gym } from '@/lib/types';
import { GymOwnerProvider } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerToastProvider } from '@/components/gym-owner/Toast';
import { GymOwnerSidebar } from '@/components/gym-owner/GymOwnerSidebar';
import { GymOwnerHeader } from '@/components/gym-owner/GymOwnerHeader';
import styles from './gym-owner.module.css';

export default function GymOwnerLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [hasGym, setHasGym] = useState<boolean | null>(null);
  const [initialGym, setInitialGym] = useState<Gym | null>(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'GYM_OWNER') {
      router.replace('/app');
      return;
    }

    // A gym owner must fill in their gym's details before they can use the
    // rest of this module — everything here (members, trainers, analytics)
    // is scoped to a gym that doesn't exist yet otherwise.
    let isMounted = true;
    api.getGyms()
      .then((data) => {
        const gyms: Gym[] = data?.results || data || [];
        if (!isMounted) return;
        if (!Array.isArray(gyms) || gyms.length === 0) {
          router.replace('/gym-owner-setup');
        } else {
          setInitialGym(gyms[0]);
          setHasGym(true);
        }
      })
      .catch(() => {
        if (isMounted) setHasGym(true); // Don't block access on a network hiccup.
      });

    return () => {
      isMounted = false;
    };
  }, [loading, user, router]);

  useEffect(() => {
    const map: Record<string, string> = {
      '/gym-owner': 'Gym Owner Dashboard',
      '/gym-owner/dashboard': 'Gym Owner Dashboard',
      '/gym-owner/members': 'Gym Members',
      '/gym-owner/trainers': 'Gym Trainers',
      '/gym-owner/attendance': 'Gym Attendance',
      '/gym-owner/plans-programs': 'Plans & Programs',
      '/gym-owner/analytics': 'Gym Analytics',
      '/gym-owner/gym-settings': 'Gym Settings',
      '/gym-owner/invitations': 'Gym Invitations',
      '/gym-owner/profile-account': 'Owner Profile & Account',
    };
    const match = Object.entries(map).find(([r]) => (r === '/gym-owner' ? pathname === '/gym-owner' : pathname.startsWith(r)));
    if (match) document.title = `${match[1]} | FitLog Pro`;
  }, [pathname]);

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileOpen((prev) => !prev);
    } else {
      setIsCollapsed((prev) => !prev);
    }
  };

  if (loading || !user || user.role !== 'GYM_OWNER' || !hasGym) {
    return <div className="full-page-loader">Loading...</div>;
  }

  return (
    <GymOwnerProvider initialGym={initialGym}>
      <GymOwnerToastProvider>
        <div className={styles.gymOwnerWrapper}>
          <GymOwnerSidebar
            isOpen={mobileOpen}
            isCollapsed={isCollapsed}
            onClose={() => setMobileOpen(false)}
            onToggleCollapse={handleToggleSidebar}
          />
          <div className={`${styles.mainContentWrap} ${isCollapsed ? styles.mainContentWrapCollapsed : ''}`}>
            <GymOwnerHeader onToggleSidebar={handleToggleSidebar} />
            <main className={styles.mainContent}>{children}</main>
          </div>
        </div>
      </GymOwnerToastProvider>
    </GymOwnerProvider>
  );
}
