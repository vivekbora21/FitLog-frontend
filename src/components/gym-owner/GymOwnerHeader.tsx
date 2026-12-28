'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Bell, ChevronDown, Menu, X, Settings, UserCircle, LogOut } from 'lucide-react';
import { api } from '@/lib/api';
import { Notification } from '@/lib/types';
import { formatRelativeTime } from '@/lib/date';
import { useAuth } from '@/lib/authContext';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import styles from './GymOwnerHeader.module.css';

interface GymOwnerHeaderProps {
  onToggleSidebar: () => void;
}

export const GymOwnerHeader: React.FC<GymOwnerHeaderProps> = ({ onToggleSidebar }) => {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notifRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    api.getNotifications()
      .then((res) => {
        if (active) setNotifications(res.results || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkRead = async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    try {
      await api.markNotificationRead(id);
    } catch {
      // Ignore
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    try {
      await api.markAllNotificationsRead();
    } catch {
      // Ignore
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotificationsOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const runSearch = () => {
    const query = searchQuery.trim();
    router.push(query ? `/gym-owner/members?search=${encodeURIComponent(query)}` : '/gym-owner/members');
  };

  const initial = (user?.full_name || user?.email || 'G').charAt(0).toUpperCase();

  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button className={styles.menuButton} onClick={onToggleSidebar} aria-label="Toggle sidebar">
          <Menu size={22} />
        </button>

        <div className={styles.searchWrap}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search members or trainers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') runSearch();
            }}
          />
          {searchQuery && (
            <button className={styles.clearSearch} onClick={() => setSearchQuery('')} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className={styles.rightSection}>
        <ThemeToggle />

        <div ref={notifRef} style={{ position: 'relative' }}>
          <button className={styles.iconButton} onClick={() => setNotificationsOpen((p) => !p)} aria-label="Notifications">
            <Bell size={18} />
            {unreadCount > 0 && <span className={styles.notificationDot} />}
          </button>

          {notificationsOpen && (
            <div className={styles.dropdownMenu} style={{ width: 320, maxHeight: 360, overflowY: 'auto' }}>
              <div className={styles.menuHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div className={styles.menuHeaderTitle}>Notifications</div>
                  <div className={styles.menuHeaderEmail}>{unreadCount} unread</div>
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--color-primary)',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: '1rem 0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  No notifications yet.
                </div>
              ) : (
                notifications.slice(0, 10).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleMarkRead(n.id)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: n.is_read ? 'transparent' : 'rgba(15, 118, 110, 0.06)',
                      border: 'none',
                      borderBottom: '1px solid var(--border-subtle)',
                      padding: '0.6rem 0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    <p style={{ fontWeight: n.is_read ? 500 : 600, fontSize: '0.8125rem', color: 'var(--text-primary)' }}>
                      {n.message}
                    </p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {formatRelativeTime(n.created_at)}
                    </p>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        <div className={styles.userMenuWrap} ref={menuRef}>
          <button className={styles.userTrigger} onClick={() => setDropdownOpen((p) => !p)} aria-label="Account menu">
            <div className={styles.avatar}>{initial}</div>
            <span className={styles.userName}>{user?.full_name || 'Gym Owner'}</span>
            <ChevronDown size={16} color="var(--text-muted)" />
          </button>

          {dropdownOpen && (
            <div className={styles.dropdownMenu}>
              <div className={styles.menuHeader}>
                <div className={styles.menuHeaderTitle}>{user?.full_name || 'Gym Owner'}</div>
                <div className={styles.menuHeaderEmail}>{user?.email}</div>
              </div>

              <Link href="/gym-owner/profile-account" className={styles.menuItem} onClick={() => setDropdownOpen(false)}>
                <UserCircle size={16} />
                <span>Profile & Account</span>
              </Link>

              <Link href="/gym-owner/gym-settings" className={styles.menuItem} onClick={() => setDropdownOpen(false)}>
                <Settings size={16} />
                <span>Gym Settings</span>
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
