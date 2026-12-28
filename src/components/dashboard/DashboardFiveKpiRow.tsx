'use client';

import React, { useId } from 'react';
import { motion } from 'framer-motion';
import { Scale, Flame, Layers, Droplets, Moon, Plus } from 'lucide-react';
import { DASH_EASE, AnimatedStatNumber } from './DashboardMotion';
import styles from '@/app/(app)/page.module.css';

interface DashboardFiveKpiRowProps {
  currentWeight: number | null;
  weightChangeText?: string | null;
  weightSparklineD: string | null;
  caloriesConsumed: number;
  caloriesTarget: number;
  caloriesPct: number;
  proteinConsumed: number;
  proteinTarget: number;
  proteinPct: number;
  waterConsumedMl: number;
  waterTargetMl: number;
  waterPct: number;
  waterSaving: boolean;
  onAddWater: () => void;
  sleepHours: number | null;
  sleepTarget?: number;
  onOpenCheckIn: () => void;
  onNavigate: (path: string) => void;
}

export const DashboardFiveKpiRow: React.FC<DashboardFiveKpiRowProps> = ({
  currentWeight,
  weightChangeText,
  weightSparklineD,
  caloriesConsumed,
  caloriesTarget,
  caloriesPct,
  proteinConsumed,
  proteinTarget,
  proteinPct,
  waterConsumedMl,
  waterTargetMl,
  waterPct,
  waterSaving,
  onAddWater,
  sleepHours,
  sleepTarget = 7.5,
  onOpenCheckIn,
  onNavigate,
}) => {
  const sparkId = useId();
  const sleepLabel =
    sleepHours != null && sleepHours > 0
      ? sleepHours >= sleepTarget
        ? 'Good'
        : sleepHours >= sleepTarget - 1
          ? 'Fair'
          : 'Low'
      : 'Not logged';

  const sleepTone =
    sleepLabel === 'Good'
      ? styles.fiveBadgeGreen
      : sleepLabel === 'Fair'
        ? styles.fiveBadgeAmber
        : styles.fiveBadgeMuted;

  const formatSleep = (hrs: number | null) => {
    if (hrs == null || hrs <= 0) return '—';
    const h = Math.floor(hrs);
    const m = Math.round((hrs - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  return (
    <section className={styles.fiveKpiGrid} aria-label="Key daily metrics">
      {/* 1. Current Weight */}
      <div
        className={styles.fiveKpiCard}
        onClick={() => onNavigate('/measurements')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onNavigate('/measurements')}
      >
        <div className={styles.fiveKpiHead}>
          <span className={`${styles.fiveIcon} ${styles.fiveIconEmerald}`}>
            <Scale size={14} />
          </span>
          <span className={styles.fiveTitle}>Current Weight</span>
        </div>
        <div className={styles.fiveWeightRow}>
          <div>
            <div className={`${styles.fiveValue} tabular-nums`}>
              {currentWeight != null ? (
                <>
                  <AnimatedStatNumber value={currentWeight} decimals={2} />{' '}
                  <span className={styles.fiveUnit}>kg</span>
                </>
              ) : (
                '—'
              )}
            </div>
            <div className={styles.fiveSub}>
              {weightChangeText || 'Latest check-in'}
            </div>
          </div>
          {weightSparklineD && (
            <svg viewBox="0 0 80 28" className={styles.fiveSpark} aria-hidden="true">
              <defs>
                <linearGradient id={sparkId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#16A34A" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#16A34A" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${weightSparklineD} L 78 26 L 2 26 Z`} fill={`url(#${sparkId})`} />
              <motion.path
                d={weightSparklineD}
                fill="none"
                stroke="#16A34A"
                strokeWidth="2.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, ease: DASH_EASE }}
              />
            </svg>
          )}
        </div>
      </div>

      {/* 2. Calories Today */}
      <div
        className={styles.fiveKpiCard}
        onClick={() => onNavigate('/nutrition')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onNavigate('/nutrition')}
      >
        <div className={styles.fiveKpiHead}>
          <span className={`${styles.fiveIcon} ${styles.fiveIconAmber}`}>
            <Flame size={14} />
          </span>
          <span className={styles.fiveTitle}>Calories Today</span>
        </div>
        <div className={`${styles.fiveValue} tabular-nums`}>
          <AnimatedStatNumber value={caloriesConsumed} />
          <span className={styles.fiveUnit}> / {caloriesTarget.toLocaleString()} kcal</span>
        </div>
        <div className={styles.fiveBarRow}>
          <div className={styles.fiveBarTrack}>
            <motion.div
              className={styles.fiveBarFill}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.round(caloriesPct))}%` }}
              transition={{ duration: 0.85, ease: DASH_EASE }}
              style={{ background: 'linear-gradient(90deg, #16A34A, #22C55E)' }}
            />
          </div>
          <span className={`${styles.fivePct} tabular-nums`}>{Math.round(caloriesPct)}%</span>
        </div>
      </div>

      {/* 3. Protein Intake */}
      <div
        className={styles.fiveKpiCard}
        onClick={() => onNavigate('/nutrition')}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onNavigate('/nutrition')}
      >
        <div className={styles.fiveKpiHead}>
          <span className={`${styles.fiveIcon} ${styles.fiveIconEmerald}`}>
            <Layers size={14} />
          </span>
          <span className={styles.fiveTitle}>Protein</span>
        </div>
        <div className={`${styles.fiveValue} tabular-nums`}>
          <AnimatedStatNumber value={Math.round(proteinConsumed)} />
          <span className={styles.fiveUnit}> / {Math.round(proteinTarget)} g</span>
        </div>
        <div className={styles.fiveBarRow}>
          <div className={styles.fiveBarTrack}>
            <motion.div
              className={styles.fiveBarFill}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.round(proteinPct))}%` }}
              transition={{ duration: 0.85, ease: DASH_EASE }}
              style={{ background: 'linear-gradient(90deg, #16A34A, #0EA5A0)' }}
            />
          </div>
          <span className={`${styles.fivePct} tabular-nums`}>{Math.round(proteinPct)}%</span>
        </div>
      </div>

      {/* 4. Hydration */}
      <div className={styles.fiveKpiCard}>
        <div className={styles.fiveKpiHeadBetween}>
          <div className={styles.fiveKpiHead}>
            <span className={`${styles.fiveIcon} ${styles.fiveIconSky}`}>
              <Droplets size={14} />
            </span>
            <span className={styles.fiveTitle}>Hydration</span>
          </div>
          <button
            type="button"
            disabled={waterSaving}
            onClick={onAddWater}
            className={styles.fiveWaterAddBtn}
            aria-label="Add 250 ml water"
          >
            <Plus size={11} />
            <span>250</span>
          </button>
        </div>
        <div className={`${styles.fiveValue} tabular-nums`}>
          <AnimatedStatNumber value={waterConsumedMl} />
          <span className={styles.fiveUnit}> / {waterTargetMl.toLocaleString()} ml</span>
        </div>
        <div className={styles.fiveBarRow}>
          <div className={styles.fiveBarTrack}>
            <motion.div
              className={styles.fiveBarFill}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.round(waterPct))}%` }}
              transition={{ duration: 0.85, ease: DASH_EASE }}
              style={{ background: 'linear-gradient(90deg, #0EA5E9, #0EA5A0)' }}
            />
          </div>
          <span className={`${styles.fivePct} tabular-nums`}>{Math.round(waterPct)}%</span>
        </div>
      </div>

      {/* 5. Sleep & Recovery */}
      <div
        className={styles.fiveKpiCard}
        onClick={onOpenCheckIn}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && onOpenCheckIn()}
      >
        <div className={styles.fiveKpiHead}>
          <span className={`${styles.fiveIcon} ${styles.fiveIconViolet}`}>
            <Moon size={14} />
          </span>
          <span className={styles.fiveTitle}>Sleep</span>
        </div>
        <div className={`${styles.fiveValue} tabular-nums`}>{formatSleep(sleepHours)}</div>
        <span className={sleepTone}>{sleepLabel}</span>
      </div>
    </section>
  );
};
