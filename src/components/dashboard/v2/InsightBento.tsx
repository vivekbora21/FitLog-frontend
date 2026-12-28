'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Dumbbell,
  Heart,
} from 'lucide-react';
import { MuscleBreakdown30dEntry, WeeklySnapshot } from '@/lib/types';
import styles from '@/app/(app)/dashboard/dashboard.module.css';

interface ActivityItem {
  id: string;
  sessionId?: string | null;
  date: string;
  title: string;
  sub: string;
  volume: string;
  icon: 'dumbbell' | 'heart';
}

interface InsightBentoProps {
  muscleBreakdown: MuscleBreakdown30dEntry[];
  recentPrs: Array<{
    exercise?: string;
    exercise_name?: string;
    max_weight_kg?: number;
    estimated_1rm?: number;
    reps?: number;
  }>;
  weeklySnapshots?: WeeklySnapshot[];
  fallbackScoreRows: Array<{ label: string; actualText: string; pct: number }>;
  activities: ActivityItem[];
  onOpenWorkouts: () => void;
}

const MUSCLE_COLORS = [
  'var(--color-primary)',
  'var(--color-cyan)',
  'var(--color-calories)',
  'var(--color-fat)',
  'var(--color-amber)',
];

export const InsightBento: React.FC<InsightBentoProps> = ({
  muscleBreakdown,
  recentPrs,
  weeklySnapshots,
  fallbackScoreRows,
  activities,
  onOpenWorkouts,
}) => {
  const [weekIdx, setWeekIdx] = useState(0);
  const [activityFilter, setActivityFilter] = useState<'all' | 'strength' | 'cardio'>('all');

  const snapshots = useMemo(() => weeklySnapshots || [], [weeklySnapshots]);
  const activeSnap = snapshots[weekIdx] || null;

  const scoreRows = useMemo(() => {
    if (activeSnap) {
      return [
        {
          label: 'Workouts',
          actualText: `${activeSnap.workouts.actual ?? 0}/${activeSnap.workouts.target}`,
          pct: Math.round(activeSnap.workouts.percent),
        },
        {
          label: 'Protein avg',
          actualText: `${Math.round(activeSnap.protein.actual ?? 0)}/${activeSnap.protein.target}g`,
          pct: Math.round(activeSnap.protein.percent),
        },
        {
          label: 'Calories avg',
          actualText: `${Math.round(activeSnap.calories.actual ?? 0).toLocaleString()}/${activeSnap.calories.target.toLocaleString()}`,
          pct: Math.round(activeSnap.calories.percent),
        },
        {
          label: 'Water avg',
          actualText: `${((activeSnap.water.actual ?? 0) / 1000).toFixed(1)}/${(activeSnap.water.target / 1000).toFixed(1)}L`,
          pct: Math.round(activeSnap.water.percent),
        },
        {
          label: 'Steps avg',
          actualText: `${Math.round(activeSnap.steps.actual ?? 0).toLocaleString()}`,
          pct: Math.round(activeSnap.steps.percent),
        },
        {
          label: 'Sleep avg',
          actualText: `${activeSnap.sleep.actual != null ? activeSnap.sleep.actual.toFixed(1) : '—'}/${activeSnap.sleep.target}h`,
          pct: Math.round(activeSnap.sleep.percent),
        },
        {
          label: 'Cardio',
          actualText: `${activeSnap.cardio.actual ?? 0}/${activeSnap.cardio.target}m`,
          pct: Math.round(activeSnap.cardio.percent),
        },
        {
          label: 'Active burn',
          actualText: `${Math.round(activeSnap.calories_burned.actual ?? 0).toLocaleString()} kcal`,
          pct: Math.round(activeSnap.calories_burned.percent),
        },
      ];
    }
    return fallbackScoreRows;
  }, [activeSnap, fallbackScoreRows]);

  const targetsMet = scoreRows.filter((r) => r.pct >= 90).length;

  const filteredActivities = useMemo(() => {
    if (activityFilter === 'strength') return activities.filter((a) => a.icon === 'dumbbell');
    if (activityFilter === 'cardio') return activities.filter((a) => a.icon === 'heart');
    return activities;
  }, [activities, activityFilter]);

  return (
    <motion.section
      className={styles.bentoTriple}
      aria-label="Detailed insights and activity"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Column 1: 30-Day Muscle Balance & PRs */}
      <div className={styles.surfaceCard}>
        <div className={styles.cardHead}>
          <div className={styles.cardTitleGroup}>
            <h2 className={styles.cardTitle}>Muscle Balance</h2>
            <p className={styles.cardSub}>30-day volume split & PR highlights</p>
          </div>
          <Link href="/exercises" className={styles.cardLink}>
            <span>Library</span>
            <ChevronRight size={13} aria-hidden="true" />
          </Link>
        </div>

        {muscleBreakdown.length > 0 ? (
          <div className={styles.muscleList}>
            {muscleBreakdown.slice(0, 5).map((m, idx) => (
              <div key={m.muscle} className={styles.muscleRow}>
                <div className={styles.muscleHead}>
                  <span className={styles.muscleName}>{m.muscle}</span>
                  <span className={`${styles.muscleMeta} tabular-nums`}>
                    {m.sets} sets · {Math.round(m.percent)}%
                  </span>
                </div>
                <div className={styles.barTrack} style={{ height: 6 }}>
                  <div
                    className={styles.barFill}
                    style={{
                      width: `${Math.min(100, Math.max(4, m.percent))}%`,
                      background: MUSCLE_COLORS[idx % MUSCLE_COLORS.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Activity size={20} aria-hidden="true" />
            <div className={styles.emptyStateTitle}>No split data yet</div>
            <div className={styles.emptyStateSub}>Complete strength workouts to map muscle volume balance.</div>
          </div>
        )}

        {recentPrs.length > 0 && (
          <div className={styles.prMiniList}>
            {recentPrs.slice(0, 3).map((pr, idx) => (
              <div key={`${pr.exercise || idx}`} className={styles.prMiniItem}>
                <span className={styles.prMiniName}>
                  <Award size={12} style={{ color: 'var(--color-amber)', marginRight: 5, verticalAlign: '-1px' }} aria-hidden="true" />
                  {pr.exercise || pr.exercise_name || 'Lift'}
                </span>
                <span className={`${styles.prMiniVal} tabular-nums`}>
                  {Math.round(Number(pr.max_weight_kg || 0))} kg
                  {pr.estimated_1rm ? ` · e1RM ${Math.round(Number(pr.estimated_1rm))}` : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Column 2: Weekly Adherence Scorecard */}
      <div className={styles.surfaceCard}>
        <div className={styles.cardHead}>
          <div className={styles.cardTitleGroup}>
            <h2 className={styles.cardTitle}>Weekly Scorecard</h2>
            <p className={styles.cardSub}>
              {activeSnap ? activeSnap.label : 'This week adherence targets'}
            </p>
          </div>
          {snapshots.length > 1 && (
            <div className={styles.weekPager}>
              <button
                type="button"
                className={styles.pagerBtn}
                disabled={weekIdx >= snapshots.length - 1}
                onClick={() => setWeekIdx((i) => Math.min(snapshots.length - 1, i + 1))}
                aria-label="Previous week"
              >
                <ChevronLeft size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={styles.pagerBtn}
                disabled={weekIdx <= 0}
                onClick={() => setWeekIdx((i) => Math.max(0, i - 1))}
                aria-label="Next week"
              >
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className={styles.scoreSummary}>
          <span>Weekly Targets Hit</span>
          <span className="tabular-nums">{targetsMet}/{scoreRows.length} met</span>
        </div>

        <div className={styles.checkGrid}>
          {scoreRows.map((row) => {
            const met = row.pct >= 90;
            const capped = Math.min(100, Math.max(0, row.pct));
            return (
              <div key={row.label} className={styles.checkRow}>
                <div className={styles.checkTop}>
                  <span className={styles.checkLabel}>
                    {met ? (
                      <CheckCircle2 size={13} style={{ color: 'var(--color-primary)' }} aria-hidden="true" />
                    ) : (
                      <Circle size={13} style={{ color: 'var(--text-muted)' }} aria-hidden="true" />
                    )}
                    <span>{row.label}</span>
                  </span>
                  <span className={`${styles.checkVal} tabular-nums`}>{row.actualText}</span>
                </div>
                <div className={styles.barTrack} style={{ height: 5 }}>
                  <div
                    className={styles.barFill}
                    style={{
                      width: `${capped}%`,
                      background: met ? 'var(--color-primary)' : capped >= 60 ? 'var(--color-amber)' : 'var(--border-bright)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Column 3: Recent Activity Feed */}
      <div className={styles.surfaceCard}>
        <div className={styles.cardHead}>
          <div className={styles.cardTitleGroup}>
            <h2 className={styles.cardTitle}>Recent Activity</h2>
            <p className={styles.cardSub}>Latest logged sessions</p>
          </div>
          <Link href="/workouts" className={styles.cardLink}>
            <span>All Logs</span>
            <ChevronRight size={13} aria-hidden="true" />
          </Link>
        </div>

        <div className={styles.segControl} role="tablist" aria-label="Filter activity">
          {(['all', 'strength', 'cardio'] as const).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={activityFilter === f}
              onClick={() => setActivityFilter(f)}
              className={`${styles.segBtn} ${activityFilter === f ? styles.segBtnActive : ''}`}
              style={{ flex: 1, justifyContent: 'center' }}
            >
              {f === 'all' ? 'All' : f === 'strength' ? 'Strength' : 'Cardio'}
            </button>
          ))}
        </div>

        {filteredActivities.length > 0 ? (
          <div className={styles.activityList}>
            {filteredActivities.slice(0, 6).map((item) => (
              <button
                key={item.id}
                type="button"
                className={styles.activityItem}
                onClick={onOpenWorkouts}
              >
                <span
                  className={`${styles.activityIcon} ${item.icon === 'heart' ? styles.activityIconCardio : ''}`}
                  aria-hidden="true"
                >
                  {item.icon === 'heart' ? <Heart size={15} /> : <Dumbbell size={15} />}
                </span>
                <span className={styles.activityMeta}>
                  <span className={styles.activityTitle}>{item.title}</span>
                  <span className={styles.activitySub}>{item.sub}</span>
                </span>
                <span className={styles.activityRight}>
                  <span className={`${styles.activityVol} tabular-nums`}>{item.volume}</span>
                  <span className={styles.activityDate}>{item.date}</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <Dumbbell size={20} aria-hidden="true" />
            <div className={styles.emptyStateTitle}>No {activityFilter === 'all' ? '' : `${activityFilter} `}sessions</div>
            <div className={styles.emptyStateSub}>Log your next workout or cardio session to build momentum.</div>
          </div>
        )}
      </div>
    </motion.section>
  );
};
