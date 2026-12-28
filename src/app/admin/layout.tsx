'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/authContext';
import { AdminProvider } from '@/components/admin/adminContext';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminHeader } from '@/components/admin/AdminHeader';
import styles from './admin.module.css';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
    } else if (user.role !== 'SUPER_ADMIN') {
      if (user.role === 'GYM_OWNER') {
        router.replace('/gym-owner');
      } else if (user.role === 'TRAINER') {
        router.replace('/trainer');
      } else {
        router.replace('/dashboard');
      }
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (pathname.startsWith('/admin/users/') && pathname !== '/admin/users/') {
      document.title = 'User Profile | FitLog Pro';
      return;
    }
    const map: Record<string, string> = {
      '/admin': 'Admin Overview',
      '/admin/gyms': 'Admin Gyms',
      '/admin/users': 'Admin Users',
      '/admin/subscriptions': 'Admin Subscriptions',
      '/admin/plans': 'Admin Plans & Features',
      '/admin/analytics': 'Admin Analytics',
      '/admin/content': 'Admin Exercise Content',
      '/admin/audit-logs': 'Admin Audit Logs',
      '/admin/settings': 'Admin Settings',
    };
    const match = Object.entries(map).find(([r]) => (r === '/admin' ? pathname === '/admin' : pathname.startsWith(r)));
    if (match) document.title = `${match[1]} | FitLog Pro`;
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

  // Keyboard shortcut Ctrl+B or Cmd+B to collapse/expand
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

  if (loading || !user || user.role !== 'SUPER_ADMIN') {
    return <div className="full-page-loader">Loading...</div>;
  }

  return (
    <AdminProvider>
      <div className={styles.adminWrapper}>
        <AdminSidebar
          isOpen={mobileSidebarOpen}
          isCollapsed={isSidebarCollapsed}
          onClose={() => setMobileSidebarOpen(false)}
          onToggleCollapse={handleCollapse}
        />

        <div
          className={`${styles.mainContentWrap} ${
            isSidebarCollapsed ? styles.mainContentWrapCollapsed : ''
          }`}
        >
          <AdminHeader onToggleSidebar={handleToggleSidebar} />
          <main className={styles.mainContent}>{children}</main>
        </div>
      </div>
    </AdminProvider>
  );
}
