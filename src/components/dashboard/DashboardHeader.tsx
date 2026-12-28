'use client';

import React from 'react';
import Link from 'next/link';
import {
  Calendar,
  Flame,
  Bookmark,
  BarChart3,
  Plus,
  Play,
  Droplets,
  Sparkles,
  Activity,
  Search,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import styles from '@/app/(app)/page.module.css';

interface DashboardHeaderProps {
  formattedDate: string;
  streakDays: number;
  greeting: string;
  userName: string;
  programName: string | null;
  programDay: number | null;
  programDuration: number | null;
  daysRemaining: number | null;
  programPct: number;
  pacingStatus?: string | null;
  pacingScore?: number | null;
  hasCoachInsight?: boolean;
  showCoachInsight?: boolean;
  onShowCoachInsight?: () => void;
  onQuickWater?: () => void;
  waterSaving?: boolean;
  onQuickCheckIn: () => void;
  onOpenSearch?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  onToggleCustomize?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  formattedDate,
  streakDays,
  greeting,
  userName,
  programName,
  programDay,
  programDuration,
  daysRemaining,
  programPct,
  pacingStatus,
  pacingScore,
  hasCoachInsight = false,
  showCoachInsight = true,
  onShowCoachInsight,
  onQuickWater,
  waterSaving = false,
  onQuickCheckIn,
  onOpenSearch,
  onRefresh,
  isRefreshing = false,
  onToggleCustomize,
}) => {
  const pacingLabel =
    pacingStatus === 'ON_TRACK'
      ? 'On Track'
      : pacingStatus === 'PACING_ALERT'
        ? 'Pacing Alert'
        : pacingStatus === 'OFF_TRACK'
          ? 'Off Track'
          : null;

  const pacingBadgeClass =
    pacingStatus === 'ON_TRACK'
      ? styles.pacingBadgeGood
      : pacingStatus === 'PACING_ALERT'
        ? styles.pacingBadgeWarn
        : styles.pacingBadgeBad;

  return (
    <section className={styles.headerSection}>
      <div className={styles.headerLeft}>
        <div className={styles.dateAndStreak}>
          <Calendar size={14} className={styles.chevronIcon} />
          <span className={styles.dateText}>{formattedDate}</span>
          {streakDays > 0 && (
            <span className={styles.streakBadge}>
              <Flame size={12} className={styles.streakIcon} />
              +{streakDays} Day Streak
            </span>
          )}
          {pacingLabel && pacingScore != null && pacingScore > 0 && (
            <Link href="/review" className={`${styles.pacingBadge} ${pacingBadgeClass} tabular-nums`}>
              <Activity size={12} />
              <span>Pacing {Math.round(pacingScore)}/100 · {pacingLabel}</span>
            </Link>
          )}
        </div>

        <div className={styles.greetingRow}>
          <Bookmark size={22} className={styles.greetingIcon} />
          <h2 className={styles.greetingTitle}>
            {greeting}, {userName}
          </h2>
        </div>

        <div className={styles.greetingSubtitle}>
          {programName && programDay && programDuration ? (
            <>Stay consistent. Day {programDay} of {programDuration} elapsed — {programName}</>
          ) : (
            <>Stay consistent. Track your nutrition, workouts, and body metrics.</>
          )}
        </div>
      </div>

      <div className={styles.headerRight}>
        {/* Program Progress Card (Real DB) */}
        {programName && (
          <div className={styles.programCard}>
            <div className={styles.programIconCircle}>
              <BarChart3 size={20} />
            </div>
            <div className={styles.programInfo}>
              <span className={styles.programTitle}>{programName}</span>
              <span className={styles.programSubtitle}>
                {programDay && programDuration ? (
                  <>Day {programDay} of {programDuration} elapsed{daysRemaining != null ? ` · ${daysRemaining} days remaining` : ''}</>
                ) : (
                  <>Active Journey</>
                )}
              </span>
              <div className={styles.programBarRow}>
                <div className={styles.programBarTrack}>
                  <div className={styles.programBarFill} style={{ width: `${programPct}%` }} />
                </div>
                <span className={`${styles.programBarPercent} tabular-nums`}>{programPct}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Header Action Buttons */}
        <div className={styles.actionButtons}>
          {hasCoachInsight && !showCoachInsight && onShowCoachInsight && (
            <button
              type="button"
              onClick={onShowCoachInsight}
              className={styles.quickCheckInBtn}
              title="Show Coach Insight"
            >
              <Sparkles size={14} className={styles.cardIcon} />
              <span>Insight</span>
            </button>
          )}
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              className={styles.headerIconBtn}
              title="Quick Search (Ctrl+K / ⌘K)"
              aria-label="Open quick search"
            >
              <Search size={14} />
            </button>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className={styles.headerIconBtn}
              title="Refresh dashboard data"
              aria-label="Refresh dashboard"
            >
              <RefreshCw size={14} className={isRefreshing ? styles.spinIcon : undefined} />
            </button>
          )}
          {onToggleCustomize && (
            <button
              type="button"
              onClick={onToggleCustomize}
              className={styles.headerIconBtn}
              title="Customize dashboard widgets"
              aria-label="Customize dashboard"
            >
              <SlidersHorizontal size={14} />
            </button>
          )}
          <button
            type="button"
            onClick={onQuickCheckIn}
            className={styles.quickCheckInBtn}
          >
            <Plus size={14} />
            <span>Check-in</span>
          </button>
          {onQuickWater && (
            <button
              type="button"
              onClick={onQuickWater}
              disabled={waterSaving}
              className={styles.quickCheckInBtn}
              title="Add 250 ml water"
            >
              <Droplets size={14} style={{ color: 'var(--color-cyan)' }} />
              <span>+250ml</span>
            </button>
          )}
          <Link href="/workouts/active" className={styles.startWorkoutBtn}>
            <Play size={13} fill="#FFFFFF" />
            <span>Start Workout</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
