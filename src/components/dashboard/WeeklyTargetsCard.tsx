'use client';

import React from 'react';
import {
  BarChart2,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  Utensils,
  Flame,
  Heart,
  Droplets,
  Footprints,
} from 'lucide-react';
import styles from '@/app/app/page.module.css';

interface WeeklyTargetsCardProps {
  currentWeekLabel: string;
  workoutsThisWeekActual: number;
  workoutsThisWeekTarget: number;
  workoutsThisWeekPct: number;
  proteinConsumed: number;
  proteinTarget: number;
  proteinPct: number;
  caloriesConsumed: number;
  caloriesTarget: number;
  caloriesPct: number;
  cardioActual: number;
  cardioTarget: number;
  cardioPct: number;
  waterConsumedMl: number;
  waterTargetMl: number;
  waterPct: number;
  dailySteps: number | null;
  stepsPct: number;
}

export const WeeklyTargetsCard: React.FC<WeeklyTargetsCardProps> = ({
  currentWeekLabel,
  workoutsThisWeekActual,
  workoutsThisWeekTarget,
  workoutsThisWeekPct,
  proteinConsumed,
  proteinTarget,
  proteinPct,
  caloriesConsumed,
  caloriesTarget,
  caloriesPct,
  cardioActual,
  cardioTarget,
  cardioPct,
  waterConsumedMl,
  waterTargetMl,
  waterPct,
  dailySteps,
  stepsPct,
}) => {
  const rows = [
    {
      key: 'workouts',
      label: 'Workouts',
      icon: Dumbbell,
      chipClass: styles.targetChipEmerald,
      pct: workoutsThisWeekPct,
      fill: 'var(--color-primary)',
      valueText: `${workoutsThisWeekActual} / ${workoutsThisWeekTarget}`,
      muted: false,
    },
    {
      key: 'protein',
      label: 'Protein',
      icon: Utensils,
      chipClass: styles.targetChipProtein,
      pct: proteinPct,
      fill: 'var(--color-protein)',
      valueText: `${proteinConsumed} / ${proteinTarget} g`,
      muted: false,
    },
    {
      key: 'calories',
      label: 'Calories',
      icon: Flame,
      chipClass: styles.targetChipCalories,
      pct: caloriesPct,
      fill: 'var(--color-calories)',
      valueText: `${caloriesConsumed.toLocaleString()} / ${caloriesTarget.toLocaleString()} kcal`,
      muted: false,
    },
    {
      key: 'cardio',
      label: 'Cardio',
      icon: Heart,
      chipClass: styles.targetChipRose,
      pct: cardioPct,
      fill: 'var(--color-rose)',
      valueText: `${cardioActual} / ${cardioTarget} min`,
      muted: false,
    },
    {
      key: 'water',
      label: 'Water',
      icon: Droplets,
      chipClass: styles.targetChipCyan,
      pct: waterPct,
      fill: 'var(--color-cyan)',
      valueText: `${waterConsumedMl.toLocaleString()} / ${waterTargetMl.toLocaleString()} ml`,
      muted: false,
    },
    {
      key: 'steps',
      label: 'Steps',
      icon: Footprints,
      chipClass: styles.targetChipAmber,
      pct: stepsPct,
      fill: 'var(--color-carbs)',
      valueText: dailySteps ? `${dailySteps.toLocaleString()} steps` : 'Not logged',
      muted: !dailySteps,
    },
  ];

  const completedCount = rows.filter((r) => r.pct >= 100).length;

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitleGroup}>
          <span className={styles.cardTitle}>
            <BarChart2 size={18} className={styles.cardIcon} />
            Weekly Targets
          </span>
          <span className={`${styles.summaryPill} tabular-nums`}>
            {completedCount}/{rows.length} met
          </span>
        </div>

        <div className={styles.weekSelector}>
          <span>{currentWeekLabel}</span>
          <button type="button" className={styles.arrowBtn} title="Previous week" aria-label="Previous week">
            <ChevronLeft size={13} />
          </button>
          <button type="button" className={styles.arrowBtn} title="Next week" aria-label="Next week">
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      <div className={styles.targetsList}>
        {rows.map((row) => {
          const Icon = row.icon;
          const pctVal = Math.min(100, Math.max(0, Math.round(row.pct)));
          return (
            <div key={row.key} className={styles.targetRow}>
              <div className={`${styles.targetIcon} ${row.chipClass}`}>
                <Icon size={14} />
              </div>
              <span className={styles.targetName}>{row.label}</span>
              <div className={styles.targetProgressTrack}>
                <div
                  className={styles.targetProgressFill}
                  style={{ width: `${pctVal}%`, background: row.fill }}
                />
              </div>
              <span className={`${row.muted ? styles.targetValuesMuted : styles.targetValues} tabular-nums`}>
                {row.valueText}
              </span>
              <span className={`${styles.targetPercent} tabular-nums`}>
                {row.muted ? '—' : `${pctVal}%`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
