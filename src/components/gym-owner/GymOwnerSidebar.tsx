'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Dumbbell,
  CalendarCheck,
  ClipboardList,
  BarChart3,
  Settings,
  Mail,
  UserCircle,
  ChevronLeft,
  ChevronRight,
  X,
  LucideIcon,
} from 'lucide-react';
import { useGymOwner } from './gymOwnerContext';
import { GymOwnerLogoMark } from './GymOwnerLogo';
import styles from './GymOwnerSidebar.module.css';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const WORKSPACE_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/gym-owner/dashboard', icon: LayoutDashboard },
  { label: 'Members', href: '/gym-owner/members', icon: Users },
  { label: 'Trainers', href: '/gym-owner/trainers', icon: Dumbbell },
  { label: 'Attendance', href: '/gym-owner/attendance', icon: CalendarCheck },
  { label: 'Plans & Programs', href: '/gym-owner/plans-programs', icon: ClipboardList },
  { label: 'Analytics', href: '/gym-owner/analytics', icon: BarChart3 },
];

const ADMIN_ITEMS: NavItem[] = [
  { label: 'Gym Settings', href: '/gym-owner/gym-settings', icon: Settings },
  { label: 'Invitations', href: '/gym-owner/invitations', icon: Mail },
  { label: 'Profile & Account', href: '/gym-owner/profile-account', icon: UserCircle },
];

interface GymOwnerSidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

export const GymOwnerSidebar: React.FC<GymOwnerSidebarProps> = ({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}) => {
  const pathname = usePathname();
  const { gymProfile } = useGymOwner();
  const gymDisplayName = gymProfile?.name || 'Your Gym';

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const renderItem = (item: NavItem) => {
    const active = isActive(item.href);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onClose}
        title={item.label}
        className={`${styles.navItem} ${isCollapsed ? styles.navItemCollapsed : ''} ${active ? styles.navItemActive : ''}`}
      >
        <Icon size={isCollapsed ? 20 : 18} color={active ? 'var(--color-primary)' : 'var(--text-muted)'} strokeWidth={active ? 2.5 : 2} className={styles.navItemIcon} />
        {!isCollapsed && <span className={styles.navItemLabel}>{item.label}</span>}
      </Link>
    );
  };

  return (
    <>
      <div className={`app-sidebar-backdrop ${isOpen ? 'open' : ''}`} onClick={onClose} aria-hidden="true" />

      <aside
        className={`app-sidebar ${styles.sidebarTint} ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}
        aria-label="Gym Owner Navigation"
      >
        <div className={`${styles.header} ${isCollapsed ? styles.headerCollapsed : ''}`}>
          {isCollapsed ? (
            <div className={styles.brandIcon} onClick={onToggleCollapse} title="FitLog Pro (expand)" style={{ cursor: 'pointer' }}>
              <GymOwnerLogoMark size={17} />
            </div>
          ) : (
            <>
              <Link href="/gym-owner/dashboard" onClick={onClose} className={styles.brandLink}>
                <div className={styles.brandIcon}>
                  <GymOwnerLogoMark size={17} />
                </div>
                <div className={styles.brandText}>
                  <span className={styles.brandTitle}>FitLog Pro</span>
                  <span className={styles.brandSubtitle}>Gym Owner</span>
                </div>
              </Link>
              <button onClick={onClose} className="mobile-sidebar-close-btn" title="Close sidebar" aria-label="Close sidebar">
                <X size={18} />
              </button>
            </>
          )}

          <button
            onClick={onToggleCollapse}
            className="sidebar-edge-toggle-btn"
            title={isCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? <ChevronRight size={14} strokeWidth={2.5} /> : <ChevronLeft size={14} strokeWidth={2.5} />}
          </button>
        </div>

        <nav className={`${styles.navScroll} ${isCollapsed ? styles.navScrollCollapsed : ''}`}>
          {!isCollapsed && <div className={styles.sectionHeader}>Workspace</div>}
          {isCollapsed && <div className={styles.sectionDivider} />}
          {WORKSPACE_ITEMS.map(renderItem)}

          {!isCollapsed && <div className={styles.sectionHeader}>Administration</div>}
          {isCollapsed && <div className={styles.sectionDivider} />}
          {ADMIN_ITEMS.map(renderItem)}
        </nav>

        {!isCollapsed && (
          <div className={styles.footer}>
            <div className={styles.gymSelector}>
              <div className={styles.gymAvatar}>{gymDisplayName.charAt(0)}</div>
              <div className={styles.gymText}>
                <span className={styles.gymName}>{gymDisplayName}</span>
                <span className={styles.gymOwnerLabel}>Owner</span>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
