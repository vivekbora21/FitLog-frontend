'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Clock,
  CalendarDays,
  ClipboardList,
  Ruler,
  Utensils,
  Award,
  BookOpen,
  Target,
  History,
  ListOrdered,
  Users,
  Building2,
  Dumbbell,
  Plus,
  User,
  X,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Search,
  Activity,
  LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { isPlanGatedRoute } from '@/lib/planGating';
import { JourneyPacingData } from '@/lib/types';
import { Badge } from './ui/Badge';
import styles from './Sidebar.module.css';

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
  badgeVariant?: 'amber' | 'violet' | 'emerald' | 'cyan' | 'rose';
  isGated?: boolean;
}

interface SidebarProps {
  isOpen: boolean;
  isCollapsed?: boolean;
  onClose: () => void;
  onToggleCollapse?: () => void;
  journey?: JourneyPacingData | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, isCollapsed = false, onClose, onToggleCollapse, journey = null }) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const isPlatformGymOwner = user?.role === 'GYM_OWNER';
  const isPlatformTrainer = user?.role === 'TRAINER';
  const isTrainer = user?.memberships?.some((m) => m.role === 'TRAINER');

  const hasProgram = Boolean(journey?.has_program);
  const planBadge = journey?.has_program && journey?.current_day && journey?.duration_days
    ? `DAY ${journey.current_day}/${journey.duration_days}`
    : undefined;

  const baseNavGroups: { label: string; items: NavItem[] }[] = [
    {
      label: 'Overview',
      items: [
        { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { label: 'Today', href: '/today', icon: Clock, badge: 'LIVE', badgeVariant: 'emerald' },
      ],
    },
    {
      label: 'Training',
      items: [
        { label: 'Workouts', href: '/workouts', icon: Activity },
        { label: 'Programs', href: '/workouts/plan', icon: CalendarDays, badge: planBadge, badgeVariant: 'cyan' },
        { label: 'Plan History', href: '/workouts/plan/history', icon: History },
        { label: 'Routines', href: '/workouts/routines', icon: ListOrdered },
        { label: 'Exercise Library', href: '/exercises', icon: Dumbbell },
      ],
    },
    {
      label: 'Health & Body',
      items: [
        { label: 'Daily Log', href: '/daily', icon: ClipboardList },
        { label: 'Measurements', href: '/measurements', icon: Ruler },
        { label: 'Nutrition', href: '/nutrition', icon: Utensils },
        { label: 'Find a Gym', href: '/gyms', icon: Search },
      ],
    },
    {
      label: 'Progress',
      items: [
        { label: 'Review', href: '/review', icon: Award },
        { label: 'Guidelines', href: '/guidelines', icon: BookOpen },
        { label: 'Milestones', href: '/expectations', icon: Target },
        { label: 'Profile', href: '/settings', icon: User },
      ],
    },
  ];
  const navGroups = baseNavGroups.map((g) => ({
    ...g,
    items: g.items.map((item) => ({ ...item, isGated: isPlanGatedRoute(item.href) })),
  }));

  const managementNavItems: NavItem[] = [
    ...(isSuperAdmin ? [{ label: 'Admin Portal', href: '/admin', icon: ShieldCheck, badge: 'Super', badgeVariant: 'emerald' as const }] : []),
    ...(isPlatformGymOwner ? [{ label: 'Gym Owner Portal', href: '/gym-owner', icon: Building2, badge: 'Owner', badgeVariant: 'violet' as const }] : []),
    ...((isPlatformTrainer || isTrainer) ? [{ label: 'Trainer Hub', href: '/trainer', icon: Users, badge: 'Coach', badgeVariant: 'amber' as const }] : []),
  ];

  const isItemActive = (href: string) => {
    if (href === '/admin') {
      return pathname === '/admin' || pathname.startsWith('/admin/');
    }
    if (href === '/dashboard') {
      return pathname === '/dashboard' || pathname === '/dashboard/';
    }
    if (href === '/today') {
      return pathname === '/today' || pathname.startsWith('/today');
    }
    if (href === '/workouts/plan') {
      return (
        pathname === '/workouts/plan' ||
        (pathname.startsWith('/workouts/plan/') && !pathname.startsWith('/workouts/plan/history'))
      );
    }
    if (href === '/workouts') {
      return (
        pathname === '/workouts' ||
        pathname === '/workouts/active' ||
        pathname.startsWith('/workouts/active/')
      );
    }
    return pathname === href || pathname.startsWith(href + '/') || pathname.startsWith(href + '?');
  };

  const userInitials = (user?.full_name || user?.email || 'U')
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
        className={`app-sidebar ${styles.memberSidebarDark} ${isOpen ? 'open' : ''} ${isCollapsed ? 'collapsed' : ''}`}
        aria-label="Sidebar Navigation"
      >
        {/* Header: Brand + Edge Collapse Toggle */}
        <div className={`${styles.header} ${isCollapsed ? styles.headerCollapsed : ''}`}>
          {isCollapsed ? (
            <div
              onClick={onToggleCollapse}
              title="FITLOG PRO (Click to expand)"
              className={styles.logoCollapsed}
            >
              <Dumbbell size={18} color="#FFFFFF" strokeWidth={2.5} />
            </div>
          ) : (
            <>
              <Link
                href="/dashboard"
                onClick={onClose}
                className={styles.brandLink}
              >
                <div className={styles.brandIcon}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
                <span className={styles.proBadge}>PRO</span>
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
          {navGroups.map((group, groupIdx) => (
            <React.Fragment key={group.label}>
              {isCollapsed ? (
                groupIdx > 0 ? <div className={styles.sectionDivider} /> : null
              ) : (
                <div
                  className={styles.sectionHeader}
                  style={{ paddingTop: groupIdx === 0 ? '0.25rem' : '0.85rem' }}
                >
                  {group.label}
                </div>
              )}

              {group.items.map((item) => {
                const active = isItemActive(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={hasProgram || !item.isGated ? item.href : '/dashboard'}
                    onClick={(e) => {
                      onClose();
                      if (!hasProgram && item.isGated) {
                        e.preventDefault();
                        router.push('/dashboard');
                      }
                    }}
                    title={item.label}
                    className={`${styles.navItem} ${isCollapsed ? styles.navItemCollapsed : ''} ${active ? styles.navItemActive : ''}`}
                  >
                    {/* Active Indicator Bar */}
                    {active && <span className={styles.activeIndicator} />}

                    <Icon
                      size={isCollapsed ? 20 : 17}
                      color={active ? 'var(--color-primary)' : 'var(--text-muted)'}
                      strokeWidth={active ? 2.4 : 2}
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
            </React.Fragment>
          ))}

          {managementNavItems.length > 0 && (
            <>
              {isCollapsed ? (
                <div className={styles.sectionDivider} />
              ) : (
                <div className={styles.sectionHeader}>
                  Management
                </div>
              )}

              {managementNavItems.map((item) => {
                const active = isItemActive(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={onClose}
                    title={item.label}
                    className={`${styles.navItem} ${isCollapsed ? styles.navItemCollapsed : ''} ${active ? styles.navItemActive : ''}`}
                  >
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
            </>
          )}
        </nav>

        {/* Quick Action */}
        <div className={`${styles.quickActionWrap} ${isCollapsed ? styles.quickActionWrapCollapsed : ''}`}>
          {isCollapsed ? (
            <button
              onClick={() => {
                onClose();
                router.push('/workouts/active');
              }}
              title="Log Workout"
              className={styles.quickActionBtnCollapsed}
              aria-label="Log Workout"
            >
              <Plus size={18} strokeWidth={2.5} />
            </button>
          ) : (
            <div className={styles.bottomBarRow}>
              <div className={styles.bottomUserAvatar}>
                {userInitials[0] || 'N'}
              </div>
              <button
                onClick={() => {
                  onClose();
                  router.push('/workouts/active');
                }}
                className={styles.logWorkoutBtn}
              >
                <Plus size={16} strokeWidth={2.5} />
                <span>Log Workout</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
};
