'use client';

import React, { useId } from 'react';
import {
  Scale,
  ArrowRight,
  Flame,
  Beef,
  Dumbbell,
  Droplets,
  Footprints,
  Moon,
  Plus,
  Minus,
} from 'lucide-react';
import styles from '@/app/(app)/page.module.css';

interface DashboardKpiGridProps {
  currentWeight: number | null;
  sevenDayAvgWeight?: number | null;
  weightChangeInfo: { text: string; sub: string; isNegative: boolean } | null;
  weightSparklineD: string | null;
  caloriesConsumed: number;
  caloriesTarget: number;
  caloriesPct: number;
  proteinConsumed: number;
  proteinTarget: number;
  proteinPct: number;
  carbsConsumed?: number;
  carbsTarget?: number;
  fatConsumed?: number;
  fatTarget?: number;
  workoutsThisWeekActual: number;
  workoutsThisWeekTarget: number;
  workoutsThisWeekPct: number;
  weeklyVolumeKg?: number;
  waterConsumedMl?: number;
  waterTargetMl?: number;
  waterPct?: number;
  waterSaving?: boolean;
  onWaterDelta?: (deltaMl: number) => void;
  dailySteps?: number | null;
  stepsTarget?: number;
  stepsPct?: number;
  sleepHours?: number | null;
  sleepTarget?: number;
  sleepQuality?: number | null;
  energyLevel?: number | null;
  onOpenCheckIn?: () => void;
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
  sevenDayAvgWeight,
  weightChangeInfo,
  weightSparklineD,
  caloriesConsumed,
  caloriesTarget,
  caloriesPct,
  proteinConsumed,
  proteinTarget,
  proteinPct,
  carbsConsumed = 0,
  carbsTarget = 0,
  fatConsumed = 0,
  fatTarget = 0,
  workoutsThisWeekActual,
  workoutsThisWeekTarget,
  workoutsThisWeekPct,
  weeklyVolumeKg = 0,
  waterConsumedMl = 0,
  waterTargetMl = 3000,
  waterPct = 0,
  waterSaving = false,
  onWaterDelta,
  dailySteps = null,
  stepsTarget = 10000,
  stepsPct = 0,
  sleepHours = null,
  sleepTarget = 7.5,
  sleepQuality = null,
  energyLevel = null,
  onOpenCheckIn,
  onNavigate,
}) => {
  const sparkGradId = useId();
  const calRemaining = Math.max(0, caloriesTarget - caloriesConsumed);
  const calOver = caloriesConsumed > caloriesTarget ? caloriesConsumed - caloriesTarget : 0;
  const workoutsRemaining = Math.max(0, workoutsThisWeekTarget - workoutsThisWeekActual);
  const segmentCount = Math.min(7, Math.max(1, workoutsThisWeekTarget));

  const carbsPct = carbsTarget > 0 ? Math.min(100, Math.round((carbsConsumed / carbsTarget) * 100)) : 0;
  const fatPct = fatTarget > 0 ? Math.min(100, Math.round((fatConsumed / fatTarget) * 100)) : 0;
  const sparkAreaD = weightSparklineD ? `${weightSparklineD} L 78 26 L 2 26 Z` : null;

  const readinessLabel =
    sleepHours != null && sleepHours > 0
      ? sleepHours >= sleepTarget && (energyLevel ?? 3) >= 3
        ? 'Ready'
        : sleepHours >= sleepTarget - 1
          ? 'Moderate'
          : 'Fatigued'
      : 'Not logged';

  const readinessToneClass =
    readinessLabel === 'Ready'
      ? styles.kpiStatusPillEmerald
      : readinessLabel === 'Moderate'
        ? styles.kpiStatusPillOrange
        : styles.statusPillGray;

  return (
    <section className={styles.kpiSectionWrap}>
      <div className={styles.kpiGrid}>
        {/* Card 1: Current Weight + 7d Avg */}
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
              onClick={() => onNavigate('/measurements')}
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
              {sevenDayAvgWeight != null && (
                <span className={`${styles.kpiSubText} tabular-nums`}>
                  7d avg: <strong>{sevenDayAvgWeight} kg</strong>
                </span>
              )}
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
              <span className={styles.kpiTitle}>Calories Today</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/nutrition')}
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

        {/* Card 3: Full Macros (Protein / Carbs / Fat) */}
        <div className={styles.kpiCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiHeaderLeft}>
              <div className={`${styles.kpiIconCircle} ${styles.iconBlue}`}>
                <Beef size={16} />
              </div>
              <span className={styles.kpiTitle}>Macros (P / C / F)</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/nutrition')}
              className={styles.kpiArrowBtn}
              title="View nutrition macros"
              aria-label="View nutrition macros"
            >
              <ArrowRight size={13} />
            </button>
          </div>

          <div className={styles.macroCardBody}>
            <div className={styles.macroPrimaryRow}>
              <span className={styles.macroPrimaryLabel}>Protein</span>
              <span className={`${styles.macroPrimaryVal} tabular-nums`}>
                <strong>{Math.round(proteinConsumed)}g</strong> / {Math.round(proteinTarget)}g ({proteinPct}%)
              </span>
            </div>
            <div className={styles.kpiProgressTrack}>
              <div
                className={styles.kpiProgressFill}
                style={{ width: `${Math.min(100, proteinPct)}%`, background: 'var(--color-protein)' }}
              />
            </div>

            <div className={styles.macroSubGrid}>
              <div className={styles.macroSubItem}>
                <div className={styles.macroSubHeader}>
                  <span>Carbs</span>
                  <span className="tabular-nums">
                    {Math.round(carbsConsumed)}/{Math.round(carbsTarget || 0)}g
                  </span>
                </div>
                <div className={styles.kpiProgressTrack}>
                  <div
                    className={styles.kpiProgressFill}
                    style={{ width: `${carbsPct}%`, background: 'var(--color-carbs)' }}
                  />
                </div>
              </div>

              <div className={styles.macroSubItem}>
                <div className={styles.macroSubHeader}>
                  <span>Fat</span>
                  <span className="tabular-nums">
                    {Math.round(fatConsumed)}/{Math.round(fatTarget || 0)}g
                  </span>
                </div>
                <div className={styles.kpiProgressTrack}>
                  <div
                    className={styles.kpiProgressFill}
                    style={{ width: `${fatPct}%`, background: 'var(--color-fat)' }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 4: Workouts This Week + Weekly Volume */}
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
              onClick={() => onNavigate('/workouts')}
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
              <div className={styles.kpiSplitValRow}>
                <span className={styles.kpiSubText}>
                  {workoutsRemaining > 0
                    ? `${workoutsRemaining} ${workoutsRemaining === 1 ? 'session' : 'sessions'} left`
                    : 'Weekly target complete'}
                </span>
                {weeklyVolumeKg > 0 && (
                  <span className={`${styles.kpiSubText} tabular-nums`}>
                    Vol: <strong>{Math.round(weeklyVolumeKg).toLocaleString()} kg</strong>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compact Hydration, Steps & Recovery Strip */}
      <div className={styles.lifestyleStripGrid}>
        {/* Hydration Stepper */}
        <div className={styles.lifestyleTile}>
          <div className={styles.lifestyleTileLeft}>
            <div className={`${styles.kpiIconCircle} ${styles.iconBlue}`}>
              <Droplets size={15} />
            </div>
            <div className={styles.lifestyleInfo}>
              <span className={styles.lifestyleLabel}>Hydration</span>
              <span className={`${styles.lifestyleValue} tabular-nums`}>
                {waterConsumedMl.toLocaleString()} / {waterTargetMl.toLocaleString()} ml{' '}
                <span className={styles.lifestyleMuted}>({Math.round(waterPct)}%)</span>
              </span>
            </div>
          </div>
          {onWaterDelta && (
            <div className={styles.waterStepperBtns}>
              <button
                type="button"
                disabled={waterSaving || waterConsumedMl <= 0}
                onClick={() => onWaterDelta(-250)}
                className={styles.waterBtn}
                aria-label="Remove 250ml water"
              >
                <Minus size={12} />
                <span>250</span>
              </button>
              <button
                type="button"
                disabled={waterSaving}
                onClick={() => onWaterDelta(250)}
                className={styles.waterBtnPrimary}
                aria-label="Add 250ml water"
              >
                <Plus size={12} />
                <span>250ml</span>
              </button>
            </div>
          )}
        </div>

        {/* Daily Steps */}
        <button
          type="button"
          onClick={onOpenCheckIn || (() => onNavigate('/daily'))}
          className={styles.lifestyleTileBtn}
        >
          <div className={styles.lifestyleTileLeft} style={{ width: '100%' }}>
            <div className={`${styles.kpiIconCircle} ${styles.iconOrange}`}>
              <Footprints size={15} />
            </div>
            <div className={styles.lifestyleInfo} style={{ flex: 1 }}>
              <div className={styles.lifestyleTopRow}>
                <span className={styles.lifestyleLabel}>Daily Steps</span>
                <span className={`${styles.lifestylePct} tabular-nums`}>
                  {dailySteps ? `${Math.round(stepsPct)}%` : 'Log'}
                </span>
              </div>
              <span className={`${styles.lifestyleValue} tabular-nums`}>
                {dailySteps ? `${dailySteps.toLocaleString()} / ${stepsTarget.toLocaleString()}` : 'Not logged today'}
              </span>
              <div className={styles.kpiProgressTrack} style={{ marginTop: 4 }}>
                <div
                  className={styles.kpiProgressFill}
                  style={{ width: `${Math.min(100, Math.round(stepsPct))}%`, background: 'var(--color-carbs)' }}
                />
              </div>
            </div>
          </div>
        </button>

        {/* Sleep & Readiness */}
        <button
          type="button"
          onClick={onOpenCheckIn || (() => onNavigate('/daily'))}
          className={styles.lifestyleTileBtn}
        >
          <div className={styles.lifestyleTileLeft}>
            <div className={`${styles.kpiIconCircle} ${styles.iconMint}`}>
              <Moon size={15} />
            </div>
            <div className={styles.lifestyleInfo}>
              <span className={styles.lifestyleLabel}>Sleep &amp; Readiness</span>
              <span className={`${styles.lifestyleValue} tabular-nums`}>
                {sleepHours != null && sleepHours > 0
                  ? `${sleepHours}h / ${sleepTarget}h`
                  : 'Tap to log sleep'}
              </span>
              <span className={styles.lifestyleMuted}>
                {sleepQuality != null || energyLevel != null
                  ? `Quality: ${sleepQuality ?? '—'}/5 · Energy: ${energyLevel ?? '—'}/5`
                  : 'Sleep quality & energy'}
              </span>
            </div>
          </div>
          <span className={readinessToneClass}>{readinessLabel}</span>
        </button>
      </div>
    </section>
  );
};
