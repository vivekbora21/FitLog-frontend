'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  Bell,
  ChevronDown,
  Menu,
  X,
  Settings,
  ArrowUpRight,
  LogOut,
  Shield,
} from 'lucide-react';
import { useAdmin } from './adminContext';
import { useAuth } from '@/lib/authContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import styles from './AdminHeader.module.css';

interface AdminHeaderProps {
  onToggleSidebar: () => void;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ onToggleSidebar }) => {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { searchQuery, setSearchQuery } = useAdmin();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className={styles.header}>
      {/* Search Bar & Mobile Hamburger */}
      <div className={styles.leftSection}>
        <button
          className={styles.menuButton}
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          <Menu size={22} />
        </button>

        <div className={styles.searchWrap}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search gyms, users, or anything..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              className={styles.clearSearch}
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Notifications & Super Admin User Menu */}
      <div className={styles.rightSection}>
        <ThemeToggle />

        <div ref={notifRef} style={{ position: 'relative' }}>
          <button
            className={styles.iconButton}
            onClick={() => setNotificationsOpen((prev) => !prev)}
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className={styles.notificationDot} />
          </button>

          {notificationsOpen && (
            <div className={styles.dropdownMenu} style={{ width: 280 }}>
              <div className={styles.menuHeader}>
                <div className={styles.menuHeaderTitle}>Platform Alerts</div>
                <div className={styles.menuHeaderEmail}>2 unread system notifications</div>
              </div>
              <div style={{ padding: '0.5rem 0.75rem', fontSize: '0.8125rem' }}>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Payment Failed</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Iron Den Fitness monthly renewal failed</p>
              </div>
              <div style={{ padding: '0.5rem 0.75rem', borderTop: '1px solid var(--border-subtle)', fontSize: '0.8125rem' }}>
                <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>New Gym Registration</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>PowerFit Gym registered 2 hours ago</p>
              </div>
            </div>
          )}
        </div>

        <div className={styles.userMenuWrap} ref={menuRef}>
          <button
            className={styles.userTrigger}
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-label="Super Admin menu"
          >
            <div className={styles.avatar}>{(user?.full_name || user?.email || 'S').charAt(0).toUpperCase()}</div>
            <span className={styles.userName}>{user?.full_name || 'Super Admin'}</span>
            <ChevronDown size={16} color="var(--text-muted)" />
          </button>

          {dropdownOpen && (
            <div className={styles.dropdownMenu}>
              <div className={styles.menuHeader}>
                <div className={styles.menuHeaderTitle}>{user?.full_name || 'Super Admin'}</div>
                <div className={styles.menuHeaderEmail}>{user?.email}</div>
              </div>

              <Link
                href="/admin/settings"
                className={styles.menuItem}
                onClick={() => setDropdownOpen(false)}
              >
                <Settings size={16} />
                <span>Platform Settings</span>
              </Link>

              <Link
                href="/app"
                className={styles.menuItem}
                onClick={() => setDropdownOpen(false)}
              >
                <ArrowUpRight size={16} />
                <span>Switch to Member App</span>
              </Link>

              <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 0' }} />

              <button
                className={`${styles.menuItem} ${styles.menuItemDanger}`}
                onClick={() => {
                  setDropdownOpen(false);
                  logout();
                  router.push('/login');
                }}
              >
                <LogOut size={16} />
                <span>Log Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
