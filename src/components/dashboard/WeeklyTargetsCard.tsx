'use client';

import React, { useState } from 'react';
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
  Moon,
} from 'lucide-react';
import { WeeklySnapshot } from '@/lib/types';
import styles from '@/app/(app)/page.module.css';

interface WeeklyTargetsCardProps {
  currentWeekLabel: string;
  weeklySnapshots?: WeeklySnapshot[];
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
  caloriesBurnedActual?: number;
  caloriesBurnedTarget?: number;
  caloriesBurnedPct?: number;
  waterConsumedMl: number;
  waterTargetMl: number;
  waterPct: number;
  dailySteps: number | null;
  stepsTarget?: number;
  stepsPct: number;
  sleepHours?: number | null;
  sleepTarget?: number;
  sleepPct?: number;
}

export const WeeklyTargetsCard: React.FC<WeeklyTargetsCardProps> = ({
  currentWeekLabel,
  weeklySnapshots = [],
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
  caloriesBurnedActual = 0,
  caloriesBurnedTarget = 1800,
  caloriesBurnedPct = 0,
  waterConsumedMl,
  waterTargetMl,
  waterPct,
  dailySteps,
  stepsTarget = 10000,
  stepsPct,
  sleepHours = null,
  sleepTarget = 7.5,
  sleepPct = 0,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);

  const hasSnapshots = weeklySnapshots.length > 0;
  const safeIdx = Math.min(selectedIdx, Math.max(0, weeklySnapshots.length - 1));
  const activeSnapshot = hasSnapshots ? weeklySnapshots[safeIdx] : null;
  const isCurrentWeek = !activeSnapshot || activeSnapshot.is_current;

  const canGoPrev = hasSnapshots && safeIdx < weeklySnapshots.length - 1;
  const canGoNext = hasSnapshots && safeIdx > 0;

  const displayLabel = activeSnapshot ? activeSnapshot.label : currentWeekLabel;

  // Use live today/current values when on current week where appropriate,
  // and historical weekly averages from snapshot when viewing past weeks.
  const wActual = activeSnapshot ? (activeSnapshot.workouts.actual ?? 0) : workoutsThisWeekActual;
  const wTarget = activeSnapshot ? activeSnapshot.workouts.target : workoutsThisWeekTarget;
  const wPct = activeSnapshot ? activeSnapshot.workouts.percent : workoutsThisWeekPct;

  const cActual = activeSnapshot ? (activeSnapshot.cardio.actual ?? 0) : cardioActual;
  const cTarget = activeSnapshot ? activeSnapshot.cardio.target : cardioTarget;
  const cPct = activeSnapshot ? activeSnapshot.cardio.percent : cardioPct;

  const bActual = activeSnapshot ? (activeSnapshot.calories_burned.actual ?? 0) : caloriesBurnedActual;
  const bTarget = activeSnapshot ? activeSnapshot.calories_burned.target : caloriesBurnedTarget;
  const bPct = activeSnapshot ? activeSnapshot.calories_burned.percent : caloriesBurnedPct;

  const calActual = isCurrentWeek ? caloriesConsumed : activeSnapshot?.calories.actual;
  const calTarget = activeSnapshot ? activeSnapshot.calories.target : caloriesTarget;
  const calPctVal = isCurrentWeek ? caloriesPct : (activeSnapshot?.calories.percent ?? 0);

  const proActual = isCurrentWeek ? proteinConsumed : activeSnapshot?.protein.actual;
  const proTarget = activeSnapshot ? activeSnapshot.protein.target : proteinTarget;
  const proPctVal = isCurrentWeek ? proteinPct : (activeSnapshot?.protein.percent ?? 0);

  const watActual = isCurrentWeek ? waterConsumedMl : activeSnapshot?.water.actual;
  const watTarget = activeSnapshot ? activeSnapshot.water.target : waterTargetMl;
  const watPctVal = isCurrentWeek ? waterPct : (activeSnapshot?.water.percent ?? 0);

  const stpActual = isCurrentWeek ? dailySteps : activeSnapshot?.steps.actual;
  const stpTarget = activeSnapshot ? activeSnapshot.steps.target : stepsTarget;
  const stpPctVal = isCurrentWeek ? stepsPct : (activeSnapshot?.steps.percent ?? 0);

  const slpActual = isCurrentWeek ? sleepHours : activeSnapshot?.sleep.actual;
  const slpTarget = activeSnapshot ? activeSnapshot.sleep.target : sleepTarget;
  const slpPctVal = isCurrentWeek ? sleepPct : (activeSnapshot?.sleep.percent ?? 0);

  const weeklyRows = [
    {
      key: 'workouts',
      label: 'Workouts',
      icon: Dumbbell,
      chipClass: styles.targetChipEmerald,
      pct: wPct,
      fill: 'var(--color-primary)',
      valueText: `${wActual} / ${wTarget}`,
      muted: false,
    },
    {
      key: 'cardio',
      label: 'Cardio',
      icon: Heart,
      chipClass: styles.targetChipRose,
      pct: cPct,
      fill: 'var(--color-rose)',
      valueText: `${cActual} / ${cTarget} min`,
      muted: false,
    },
    {
      key: 'burn',
      label: 'Active Burn',
      icon: Flame,
      chipClass: styles.targetChipCalories,
      pct: bPct,
      fill: 'var(--color-calories)',
      valueText: `${bActual.toLocaleString()} / ${bTarget.toLocaleString()} kcal`,
      muted: bActual === 0,
    },
  ];

  const dailyRows = [
    {
      key: 'calories',
      label: isCurrentWeek ? 'Calories' : 'Cal (avg)',
      icon: Flame,
      chipClass: styles.targetChipCalories,
      pct: calPctVal,
      fill: 'var(--color-calories)',
      valueText: calActual != null ? `${calActual.toLocaleString()} / ${calTarget.toLocaleString()} kcal` : 'Not logged',
      muted: calActual == null,
    },
    {
      key: 'protein',
      label: isCurrentWeek ? 'Protein' : 'Pro (avg)',
      icon: Utensils,
      chipClass: styles.targetChipProtein,
      pct: proPctVal,
      fill: 'var(--color-protein)',
      valueText: proActual != null ? `${proActual} / ${proTarget} g` : 'Not logged',
      muted: proActual == null,
    },
    {
      key: 'water',
      label: isCurrentWeek ? 'Water' : 'Water (avg)',
      icon: Droplets,
      chipClass: styles.targetChipCyan,
      pct: watPctVal,
      fill: 'var(--color-cyan)',
      valueText: watActual != null ? `${watActual.toLocaleString()} / ${watTarget.toLocaleString()} ml` : 'Not logged',
      muted: watActual == null,
    },
    {
      key: 'steps',
      label: isCurrentWeek ? 'Steps' : 'Steps (avg)',
      icon: Footprints,
      chipClass: styles.targetChipAmber,
      pct: stpPctVal,
      fill: 'var(--color-carbs)',
      valueText: stpActual ? `${stpActual.toLocaleString()} / ${stpTarget.toLocaleString()}` : 'Not logged',
      muted: !stpActual,
    },
    {
      key: 'sleep',
      label: isCurrentWeek ? 'Sleep' : 'Sleep (avg)',
      icon: Moon,
      chipClass: styles.targetChipEmerald,
      pct: slpPctVal,
      fill: 'var(--color-violet)',
      valueText: slpActual ? `${slpActual} / ${slpTarget} h` : 'Not logged',
      muted: !slpActual,
    },
  ];

  const allRows = [...weeklyRows, ...dailyRows];
  const completedCount = allRows.filter((r) => !r.muted && r.pct >= 95).length;

  const renderRow = (row: (typeof weeklyRows)[number]) => {
    const Icon = row.icon;
    const pctVal = Math.min(100, Math.max(0, Math.round(row.pct)));
    return (
      <div key={row.key} className={styles.targetRow}>
        <div className={`${styles.targetIcon} ${row.chipClass}`}>
          <Icon size={14} />
        </div>
        <span className={styles.targetName}>{row.label}</span>
        <div className={styles.targetProgressTrack} title={`${pctVal}% of target`}>
          <div
            className={styles.targetProgressFill}
            style={{ width: `${row.muted ? 0 : pctVal}%`, background: row.fill }}
          />
          <span className={styles.targetMarker} aria-hidden="true" />
        </div>
        <span className={`${row.muted ? styles.targetValuesMuted : styles.targetValues} tabular-nums`}>
          {row.valueText}
        </span>
        <span className={`${styles.targetPercent} tabular-nums`}>
          {row.muted ? '—' : `${pctVal}%`}
        </span>
      </div>
    );
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitleGroup}>
          <span className={styles.cardTitle}>
            <BarChart2 size={18} className={styles.cardIcon} />
            Adherence &amp; Targets
          </span>
          <span className={`${styles.summaryPill} tabular-nums`}>
            {completedCount}/{allRows.length} met
          </span>
        </div>

        <div className={styles.weekSelector}>
          <span>{displayLabel}</span>
          <button
            type="button"
            className={styles.arrowBtn}
            onClick={() => canGoPrev && setSelectedIdx((i) => i + 1)}
            disabled={!canGoPrev}
            title="Previous week"
            aria-label="Previous week"
          >
            <ChevronLeft size={13} />
          </button>
          <button
            type="button"
            className={styles.arrowBtn}
            onClick={() => canGoNext && setSelectedIdx((i) => i - 1)}
            disabled={!canGoNext}
            title="Next week"
            aria-label="Next week"
          >
            <ChevronRight size={13} />
          </button>
        </div>
      </div>

      <div className={styles.targetsGroupedWrap}>
        <div className={styles.targetGroupLabel}>Weekly Cumulative</div>
        <div className={styles.targetsList}>{weeklyRows.map(renderRow)}</div>

        <div className={styles.targetGroupDivider} />

        <div className={styles.targetGroupLabel}>
          {isCurrentWeek ? 'Today vs. Daily Target' : 'Daily Averages'}
        </div>
        <div className={styles.targetsList}>{dailyRows.map(renderRow)}</div>
      </div>
    </div>
  );
};
