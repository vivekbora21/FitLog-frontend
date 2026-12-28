'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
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
  Users,
  Building2,
  Dumbbell,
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
  const { searchQuery, setSearchQuery, users, gyms, exercises, auditLogs } = useAdmin();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { users: [], gyms: [], exercises: [] };
    return {
      users: users
        .filter(
          (u) =>
            u.name.toLowerCase().includes(q) ||
            u.email.toLowerCase().includes(q) ||
            (u.phone || '').toLowerCase().includes(q),
        )
        .slice(0, 4),
      gyms: gyms
        .filter(
          (g) =>
            g.name.toLowerCase().includes(q) ||
            g.city.toLowerCase().includes(q) ||
            g.ownerName.toLowerCase().includes(q),
        )
        .slice(0, 3),
      exercises: exercises
        .filter(
          (ex) =>
            ex.name.toLowerCase().includes(q) ||
            ex.muscleGroup.toLowerCase().includes(q),
        )
        .slice(0, 3),
    };
  }, [searchQuery, users, gyms, exercises]);

  const hasResults =
    searchResults.users.length > 0 ||
    searchResults.gyms.length > 0 ||
    searchResults.exercises.length > 0;

  const recentLogs = auditLogs.slice(0, 5);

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

        <div className={styles.searchWrap} ref={searchRef} style={{ position: 'relative' }}>
          <Search size={18} className={styles.searchIcon} />
          <input
            type="text"
            className={styles.searchInput}
            placeholder="Search gyms, users, or exercises..."
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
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

          {searchFocused && searchQuery.trim().length > 0 && (
            <div
              className={styles.dropdownMenu}
              style={{ left: 0, right: 'auto', width: '100%', minWidth: 320, maxHeight: 380, overflowY: 'auto' }}
            >
              {!hasResults ? (
                <div style={{ padding: '0.75rem 1rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  No matching users, gyms, or exercises found.
                </div>
              ) : (
                <>
                  {searchResults.users.map((u) => (
                    <button
                      key={`u-${u.id}`}
                      className={styles.menuItem}
                      onClick={() => {
                        setSearchFocused(false);
                        setSearchQuery('');
                        router.push(`/admin/users/${u.id}`);
                      }}
                    >
                      <Users size={15} />
                      <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.8125rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.email} • {u.role}</div>
                      </div>
                    </button>
                  ))}
                  {searchResults.gyms.map((g) => (
                    <button
                      key={`g-${g.id}`}
                      className={styles.menuItem}
                      onClick={() => {
                        setSearchFocused(false);
                        setSearchQuery('');
                        router.push('/admin/gyms');
                      }}
                    >
                      <Building2 size={15} />
                      <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{g.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{g.city} • {g.plan} • {g.status}</div>
                      </div>
                    </button>
                  ))}
                  {searchResults.exercises.map((ex) => (
                    <button
                      key={`ex-${ex.id}`}
                      className={styles.menuItem}
                      onClick={() => {
                        setSearchFocused(false);
                        setSearchQuery('');
                        router.push('/admin/content');
                      }}
                    >
                      <Dumbbell size={15} />
                      <div style={{ textAlign: 'left', minWidth: 0, flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.8125rem' }}>{ex.name}</div>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{ex.muscleGroup} • {ex.equipment}</div>
                      </div>
                    </button>
                  ))}
                </>
              )}
            </div>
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
            {recentLogs.length > 0 && <span className={styles.notificationDot} />}
          </button>

          {notificationsOpen && (
            <div className={styles.dropdownMenu} style={{ width: 320 }}>
              <div className={styles.menuHeader}>
                <div className={styles.menuHeaderTitle}>Recent Platform Events</div>
                <div className={styles.menuHeaderEmail}>
                  {recentLogs.length > 0
                    ? `Latest ${recentLogs.length} audit events`
                    : 'No recent events logged'}
                </div>
              </div>
              {recentLogs.length === 0 ? (
                <div style={{ padding: '0.75rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  No recent administrative activity.
                </div>
              ) : (
                recentLogs.map((log, idx) => (
                  <div
                    key={log.id}
                    style={{
                      padding: '0.55rem 0.75rem',
                      borderTop: idx > 0 ? '1px solid var(--border-subtle)' : undefined,
                      fontSize: '0.8125rem',
                    }}
                  >
                    <p style={{ fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{log.action}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: '0.15rem 0 0 0' }}>
                      {log.details}
                    </p>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: '0.15rem 0 0 0' }}>
                      {log.timestamp}
                    </p>
                  </div>
                ))
              )}
              <div style={{ borderTop: '1px solid var(--border-subtle)', padding: '0.35rem' }}>
                <Link
                  href="/admin/audit-logs"
                  className={styles.menuItem}
                  onClick={() => setNotificationsOpen(false)}
                >
                  <span>View all audit logs</span>
                </Link>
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
                href="/dashboard"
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
