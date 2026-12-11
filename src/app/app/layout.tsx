'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Sidebar } from '@/components/Sidebar';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { JourneyPacingData } from '@/lib/types';
import { needsOnboarding, onboardingSkipKey } from '@/lib/onboarding';
import { domainEvents } from '@/lib/events';
import { isPlanGatedRoute } from '@/lib/planGating';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [journeyChecked, setJourneyChecked] = useState(false);
  const [hasProgram, setHasProgram] = useState<boolean | null>(null);
  const [journey, setJourney] = useState<JourneyPacingData | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    } else if (!loading && user && user.role === 'USER') {
      const skipped = typeof window !== 'undefined' && localStorage.getItem(onboardingSkipKey(user.id));
      if (!skipped && needsOnboarding(user.profile)) {
        router.replace('/onboarding');
      }
    }
  }, [loading, user, router]);

  useEffect(() => {
    let isMounted = true;
    const checkJourney = async () => {
      try {
        const pacing = await api.getJourneyPacingStatus();
        if (isMounted) {
          setJourney(pacing ?? null);
          setHasProgram(Boolean(pacing?.has_program));
          setJourneyChecked(true);
        }
      } catch {
        if (isMounted) {
          setJourney(null);
          setHasProgram(true); // Don't block on network error
          setJourneyChecked(true);
        }
      }
    };

    if (!loading && user) {
      checkJourney();
    }

    const handleUpdate = () => {
      checkJourney();
    };
    window.addEventListener('fitlog:journey-updated', handleUpdate);
    // Plan creation/extension triggered from pages other than /app and
    // /onboarding (e.g. Review, Workout Plan) only emit on the domain event
    // bus, not the raw window event — listen to both so this gate never
    // acts on stale "no active plan" state after a plan change elsewhere.
    const unsubscribe = domainEvents.subscribe('plan-updated', handleUpdate);
    return () => {
      isMounted = false;
      window.removeEventListener('fitlog:journey-updated', handleUpdate);
      unsubscribe();
    };
  }, [loading, user]);

  useEffect(() => {
    if (journeyChecked && hasProgram === false && isPlanGatedRoute(pathname)) {
      router.replace('/app');
    }
  }, [journeyChecked, hasProgram, pathname, router]);

  useEffect(() => {
    const map: Record<string, string> = {
      '/app': 'Dashboard',
      '/app/today': "Today's Workout",
      '/app/workouts': 'Workout History',
      '/app/workouts/active': 'Active Workout',
      '/app/workouts/plan': 'Workout Plan',
      '/app/workouts/plan/history': 'Plan History',
      '/app/workouts/routines': 'Workout Routines',
      '/app/exercises': 'Exercise Library',
      '/app/nutrition': 'Nutrition & Macros',
      '/app/daily': 'Daily Log',
      '/app/measurements': 'Body Measurements',
      '/app/progress': 'Journey Progress',
      '/app/review': 'Weekly Review',
      '/app/guidelines': 'Program Guidelines',
      '/app/expectations': 'Milestones',
      '/app/gyms': 'Find a Gym',
      '/app/trainer': 'Trainer Hub',
      '/app/settings': 'Profile & Settings',
    };
    const match = Object.entries(map).find(([route]) =>
      route === '/app' ? pathname === '/app' : pathname === route || pathname.startsWith(`${route}/`)
    );
    if (match) {
      document.title = `${match[1]} | FitLog Pro`;
    }
  }, [pathname]);

  const handleToggleSidebar = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setIsSidebarCollapsed((prev) => !prev);
    }
  };

  const handleCollapse = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSidebarOpen(false);
    } else {
      setIsSidebarCollapsed((prev) => !prev);
    }
  };

  // Keyboard shortcut (Ctrl+B / Cmd+B)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        handleToggleSidebar();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading || !user) {
    return <div className="full-page-loader">Loading...</div>;
  }

  return (
    <div className="app-layout-wrapper">
      <Sidebar
        isOpen={mobileSidebarOpen}
        isCollapsed={isSidebarCollapsed}
        onClose={() => setMobileSidebarOpen(false)}
        onToggleCollapse={handleCollapse}
        journey={journey}
      />

      <div className={`app-main-content-wrap ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <React.Suspense fallback={<div style={{ height: 64 }} />}>
          <Navbar
            onToggleSidebar={handleToggleSidebar}
            isSidebarCollapsed={isSidebarCollapsed}
          />
        </React.Suspense>
        <main className="app-main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
