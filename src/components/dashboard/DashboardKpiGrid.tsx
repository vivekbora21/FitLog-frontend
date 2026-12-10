'use client';

import React, { useId } from 'react';
import { Scale, ArrowRight, Flame, Beef, Dumbbell } from 'lucide-react';
import styles from '@/app/app/page.module.css';

interface DashboardKpiGridProps {
  currentWeight: number | null;
  weightChangeInfo: { text: string; sub: string; isNegative: boolean } | null;
  weightSparklineD: string | null;
  caloriesConsumed: number;
  caloriesTarget: number;
  caloriesPct: number;
  proteinConsumed: number;
  proteinTarget: number;
  proteinPct: number;
  workoutsThisWeekActual: number;
  workoutsThisWeekTarget: number;
  workoutsThisWeekPct: number;
  onNavigate: (path: string) => void;
}

function MiniRadialGauge({
  pct,
  color,
  trackColor = 'var(--track-subtle)',
}: {
  pct: number;
  color: string;
  trackColor?: string;
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(pct)));
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);

  return (
    <div className={styles.kpiRingWrap} aria-hidden="true">
      <svg width="46" height="46" viewBox="0 0 46 46">
        <circle cx="23" cy="23" r={r} fill="none" stroke={trackColor} strokeWidth="4.5" />
        <circle
          cx="23"
          cy="23"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={offset}
          transform="rotate(-90 23 23)"
        />
      </svg>
      <span className={`${styles.kpiRingLabel} tabular-nums`}>{clamped}%</span>
    </div>
  );
}

export const DashboardKpiGrid: React.FC<DashboardKpiGridProps> = ({
  currentWeight,
  weightChangeInfo,
  weightSparklineD,
  caloriesConsumed,
  caloriesTarget,
  caloriesPct,
  proteinConsumed,
  proteinTarget,
  proteinPct,
  workoutsThisWeekActual,
  workoutsThisWeekTarget,
  workoutsThisWeekPct,
  onNavigate,
}) => {
  const sparkGradId = useId();
  const calRemaining = Math.max(0, caloriesTarget - caloriesConsumed);
  const calOver = caloriesConsumed > caloriesTarget ? caloriesConsumed - caloriesTarget : 0;
  const protRemaining = Math.max(0, proteinTarget - proteinConsumed);
  const workoutsRemaining = Math.max(0, workoutsThisWeekTarget - workoutsThisWeekActual);
  const segmentCount = Math.min(7, Math.max(1, workoutsThisWeekTarget));

  const sparkAreaD = weightSparklineD ? `${weightSparklineD} L 78 26 L 2 26 Z` : null;

  return (
    <section className={styles.kpiGrid}>
      {/* Card 1: Current Weight */}
      <div className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <div className={styles.kpiHeaderLeft}>
            <div className={`${styles.kpiIconCircle} ${styles.iconMint}`}>
              <Scale size={16} />
            </div>
            <span className={styles.kpiTitle}>Current Weight</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/app/measurements')}
            className={styles.kpiArrowBtn}
            title="View measurements"
            aria-label="View measurements"
          >
            <ArrowRight size={13} />
          </button>
        </div>

        <div className={styles.kpiBody}>
          <div className={styles.kpiBodyLeft}>
            <div className={`${styles.kpiValue} tabular-nums`}>
              {currentWeight != null ? `${currentWeight} kg` : '—'}
            </div>
            {weightChangeInfo ? (
              <div className={styles.kpiStatusRow}>
                <span className={styles.kpiStatusPillEmerald}>{weightChangeInfo.text}</span>
                <span className={styles.kpiSubText}>{weightChangeInfo.sub}</span>
              </div>
            ) : (
              <span className={styles.kpiSubText}>Latest check-in</span>
            )}
          </div>

          {weightSparklineD ? (
            <svg viewBox="0 0 80 28" className={styles.kpiSparkline} aria-hidden="true">
              <defs>
                <linearGradient id={sparkGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {sparkAreaD && <path d={sparkAreaD} fill={`url(#${sparkGradId})`} />}
              <path
                d={weightSparklineD}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : null}
        </div>
      </div>

      {/* Card 2: Calories */}
      <div className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <div className={styles.kpiHeaderLeft}>
            <div className={`${styles.kpiIconCircle} ${styles.iconOrange}`}>
              <Flame size={16} />
            </div>
            <span className={styles.kpiTitle}>Calories</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/app/nutrition')}
            className={styles.kpiArrowBtn}
            title="View nutrition"
            aria-label="View nutrition"
          >
            <ArrowRight size={13} />
          </button>
        </div>

        <div className={styles.kpiBody}>
          <div className={styles.kpiBodyLeft}>
            <div className={`${styles.kpiValue} tabular-nums`}>
              {caloriesConsumed.toLocaleString()}
              <span className={styles.kpiTargetInline}> / {caloriesTarget.toLocaleString()} kcal</span>
            </div>
            <div className={styles.kpiStatusRow}>
              <span className={styles.kpiStatusPillOrange}>
                {calOver > 0
                  ? `+${calOver.toLocaleString()} kcal over`
                  : `${calRemaining.toLocaleString()} kcal left`}
              </span>
            </div>
          </div>
          <MiniRadialGauge pct={caloriesPct} color="var(--color-calories)" />
        </div>
      </div>

      {/* Card 3: Protein */}
      <div className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <div className={styles.kpiHeaderLeft}>
            <div className={`${styles.kpiIconCircle} ${styles.iconBlue}`}>
              <Beef size={16} />
            </div>
            <span className={styles.kpiTitle}>Protein</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/app/nutrition')}
            className={styles.kpiArrowBtn}
            title="View protein macros"
            aria-label="View protein macros"
          >
            <ArrowRight size={13} />
          </button>
        </div>

        <div className={styles.kpiBody}>
          <div className={styles.kpiBodyLeft}>
            <div className={`${styles.kpiValue} tabular-nums`}>
              {proteinConsumed}g
              <span className={styles.kpiTargetInline}> / {proteinTarget}g</span>
            </div>
            <div className={styles.kpiStatusRow}>
              <span className={styles.kpiStatusPillCyan}>
                {protRemaining > 0 ? `${protRemaining}g remaining` : 'Target reached'}
              </span>
            </div>
          </div>
          <MiniRadialGauge pct={proteinPct} color="var(--color-protein)" />
        </div>
      </div>

      {/* Card 4: Workouts This Week */}
      <div className={styles.kpiCard}>
        <div className={styles.kpiHeader}>
          <div className={styles.kpiHeaderLeft}>
            <div className={`${styles.kpiIconCircle} ${styles.iconMint}`}>
              <Dumbbell size={16} />
            </div>
            <span className={styles.kpiTitle}>Workouts This Week</span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/app/workouts')}
            className={styles.kpiArrowBtn}
            title="View workouts"
            aria-label="View workouts"
          >
            <ArrowRight size={13} />
          </button>
        </div>

        <div className={styles.kpiBody}>
          <div className={styles.kpiBodyLeft} style={{ width: '100%' }}>
            <div className={styles.kpiSplitValRow}>
              <div className={`${styles.kpiValue} tabular-nums`}>
                {workoutsThisWeekActual}
                <span className={styles.kpiTargetInline}> / {workoutsThisWeekTarget} sessions</span>
              </div>
              <span className={`${styles.kpiPctChip} tabular-nums`}>{workoutsThisWeekPct}%</span>
            </div>
            <div className={styles.kpiSegmentTrack} aria-hidden="true">
              {Array.from({ length: segmentCount }).map((_, idx) => (
                <span
                  key={idx}
                  className={`${styles.kpiSegmentPill} ${
                    idx < workoutsThisWeekActual ? styles.kpiSegmentDone : ''
                  }`}
                />
              ))}
            </div>
            <span className={styles.kpiSubText}>
              {workoutsRemaining > 0
                ? `${workoutsRemaining} ${workoutsRemaining === 1 ? 'session' : 'sessions'} left this week`
                : 'Weekly workout target complete'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
