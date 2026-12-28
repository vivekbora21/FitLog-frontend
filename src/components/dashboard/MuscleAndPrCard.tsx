'use client';

import React from 'react';
import Link from 'next/link';
import { Layers, Trophy } from 'lucide-react';
import { MuscleBreakdown30dEntry } from '@/lib/types';
import styles from '@/app/(app)/page.module.css';

interface RecentPrEntry {
  exercise: string;
  max_weight_kg: number;
  reps: number;
  estimated_1rm: number;
  achieved_at: string;
}

interface MuscleAndPrCardProps {
  muscleBreakdown: MuscleBreakdown30dEntry[];
  recentPrs: RecentPrEntry[];
}

const BAR_COLORS = [
  'var(--color-primary)',
  'var(--color-cyan)',
  'var(--color-calories)',
  'var(--color-violet)',
  'var(--color-carbs)',
  'var(--color-rose)',
];

export const MuscleAndPrCard: React.FC<MuscleAndPrCardProps> = ({
  muscleBreakdown,
  recentPrs,
}) => {
  const topMuscles = muscleBreakdown.slice(0, 5);
  const topPrs = recentPrs.slice(0, 3);

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader} style={{ marginBottom: '0.75rem' }}>
        <span className={styles.cardTitle}>
          <Layers size={18} className={styles.cardIcon} />
          30-Day Muscle Split
        </span>
        <span className={styles.kpiSubText}>Working sets</span>
      </div>

      {topMuscles.length > 0 ? (
        <div className={styles.muscleList}>
          {topMuscles.map((m, idx) => (
            <div key={m.muscle} className={styles.muscleRow}>
              <div className={styles.muscleRowTop}>
                <span className={styles.muscleRowName}>{m.muscle}</span>
                <span className={`${styles.muscleRowMeta} tabular-nums`}>
                  {m.sets} sets ({m.percent}%)
                </span>
              </div>
              <div className={styles.kpiProgressTrack}>
                <div
                  className={styles.kpiProgressFill}
                  style={{
                    width: `${Math.max(4, m.percent)}%`,
                    background: BAR_COLORS[idx % BAR_COLORS.length],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.muscleEmpty}>
          Log strength sessions to see your 30-day muscle group distribution.
        </div>
      )}

      <div className={styles.prSectionDivider} />

      <div className={styles.cardHeader} style={{ marginBottom: '0.6rem' }}>
        <span className={styles.cardTitle} style={{ fontSize: '0.92rem' }}>
          <Trophy size={16} className={styles.cardIcon} />
          Recent Personal Records
        </span>
        <Link href="/workouts" className={styles.viewPlanLink}>
          All PRs →
        </Link>
      </div>

      {topPrs.length > 0 ? (
        <div className={styles.prList}>
          {topPrs.map((pr, idx) => (
            <div key={`${pr.exercise}-${idx}`} className={styles.prRow}>
              <div className={styles.prRowLeft}>
                <span className={styles.prExerciseName}>{pr.exercise}</span>
                <span className={`${styles.prMeta} tabular-nums`}>
                  {pr.max_weight_kg} kg × {pr.reps} · {pr.achieved_at}
                </span>
              </div>
              <span className={`${styles.prBadge} tabular-nums`}>
                e1RM {Math.round(pr.estimated_1rm)} kg
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.muscleEmpty}>
          Complete sets to set your first personal record.
        </div>
      )}
    </section>
  );
};
