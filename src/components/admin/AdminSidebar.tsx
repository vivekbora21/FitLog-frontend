'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Layers,
  BarChart3,
  Dumbbell,
  FileText,
  Settings,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  X,
  LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { Badge } from '@/components/ui/Badge';
import styles from './AdminSidebar.module.css';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  badgeVariant?: 'amber' | 'violet' | 'emerald' | 'cyan' | 'rose';
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'Gyms', href: '/admin/gyms', icon: Building2 },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Subscriptions', href: '/admin/subscriptions', icon: CreditCard },
  { label: 'Plans & Features', href: '/admin/plans', icon: Layers },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Content', href: '/admin/content', icon: Dumbbell },
  { label: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
  { label: 'Settings', href: '/admin/settings', icon: Settings },
];

interface AdminSidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onClose: () => void;
  onToggleCollapse: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isOpen,
  isCollapsed,
  onClose,
  onToggleCollapse,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const isItemActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin' || pathname === '/admin/';
    }
    return pathname === href || pathname.startsWith(href + '/') || pathname.startsWith(href + '?');
  };

  const userInitials = (user?.full_name || user?.email || 'A')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      <div
        className={`app-sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Sidebar */}
      <aside
        className={`app-sidebar ${styles.sidebarTint} ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}
        aria-label="Admin Sidebar Navigation"
      >
        {/* Header: Brand + Edge Collapse Toggle */}
        <div className={`${styles.header} ${isCollapsed ? styles.headerCollapsed : ''}`}>
          {isCollapsed ? (
            <div
              onClick={onToggleCollapse}
              title="FITLOG ADMIN (Click to expand)"
              className={styles.logoCollapsed}
            >
              <Dumbbell size={18} color="#FFFFFF" strokeWidth={2.5} />
            </div>
          ) : (
            <>
              <Link
                href="/admin"
                onClick={onClose}
                className={styles.brandLink}
              >
                <div className={styles.brandIcon}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6.5 6.5 11 11" />
                    <path d="m21 21-1-1" />
                    <path d="m3 3 1 1" />
                    <path d="m18 22 4-4" />
                    <path d="m2 6 4-4" />
                    <path d="m3 10 7-7" />
                    <path d="m14 21 7-7" />
                  </svg>
                </div>
                <span className={styles.brandTitle}>FITLOG</span>
                <span className={styles.adminBadge}>SUPER ADMIN</span>
              </Link>

              {/* Mobile close button (visible only in mobile drawer) */}
              <button
                onClick={onClose}
                className="mobile-sidebar-close-btn"
                title="Close sidebar"
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            </>
          )}

          {/* Edge Collapse Button: centered on the border seam where both lines meet */}
          <button
            onClick={onToggleCollapse}
            className="sidebar-edge-toggle-btn"
            title={isCollapsed ? 'Expand sidebar (Ctrl+B)' : 'Collapse sidebar (Ctrl+B)'}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCollapsed ? (
              <ChevronRight size={14} strokeWidth={2.5} />
            ) : (
              <ChevronLeft size={14} strokeWidth={2.5} />
            )}
          </button>
        </div>

        {/* Navigation Item List */}
        <nav className={`${styles.navList} ${isCollapsed ? styles.navListCollapsed : ''}`}>
          {NAV_ITEMS.map((item) => {
            const active = isItemActive(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                title={item.label}
                className={`${styles.navItem} ${isCollapsed ? styles.navItemCollapsed : ''} ${
                  active ? styles.navItemActive : ''
                }`}
              >
                {/* Active Indicator Bar */}
                {active && <span className={styles.activeIndicator} />}

                <Icon
                  size={isCollapsed ? 20 : 18}
                  color={active ? 'var(--color-primary)' : 'var(--text-muted)'}
                  strokeWidth={active ? 2.5 : 2}
                  className={`${styles.navItemIcon} ${!isCollapsed && active ? styles.navItemIconActive : ''}`}
                />

                {!isCollapsed && (
                  <>
                    <span className={styles.navItemLabel}>
                      {item.label}
                    </span>

                    {item.badge && (
                      <Badge variant={item.badgeVariant || 'emerald'} size="sm">
                        {item.badge}
                      </Badge>
                    )}
                  </>
                )}
              </Link>
            );
          })}

          {/* Portals Section */}
          {isCollapsed ? (
            <div className={styles.sectionDivider} />
          ) : (
            <div className={styles.sectionHeader}>
              Portals
            </div>
          )}

          <Link
            href="/dashboard"
            onClick={onClose}
            title="Member Portal"
            className={`${styles.navItem} ${isCollapsed ? styles.navItemCollapsed : ''}`}
          >
            <ArrowUpRight
              size={isCollapsed ? 20 : 18}
              color="var(--text-muted)"
              strokeWidth={2}
              className={styles.navItemIcon}
            />
            {!isCollapsed && (
              <>
                <span className={styles.navItemLabel}>
                  Member Portal
                </span>
                <Badge variant="emerald" size="sm">
                  App
                </Badge>
              </>
            )}
          </Link>
        </nav>

        {/* Quick Action / Bottom Profile Bar */}
        <div className={`${styles.quickActionWrap} ${isCollapsed ? styles.quickActionWrapCollapsed : ''}`}>
          {isCollapsed ? (
            <button
              onClick={() => {
                onClose();
                router.push('/dashboard');
              }}
              title="Member Portal"
              className={styles.quickActionBtnCollapsed}
              aria-label="Member Portal"
            >
              <ArrowUpRight size={18} strokeWidth={2.5} />
            </button>
          ) : (
            <div className={styles.bottomBarRow}>
              <div className={styles.bottomUserAvatar}>
                {userInitials[0] || 'N'}
              </div>
              <button
                onClick={() => {
                  onClose();
                  router.push('/dashboard');
                }}
                className={styles.actionBtn}
                title="Switch to Member Portal"
              >
                <ArrowUpRight size={16} strokeWidth={2.5} />
                <span>Member Portal</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
