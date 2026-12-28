'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, Droplets, Minus, Plus } from 'lucide-react';
import styles from '@/app/(app)/dashboard/dashboard.module.css';

interface VitalsRailProps {
  sleepHours: number | null;
  sleepTarget: number;
  sleepQuality: number | null;
  energyLevel: number | null;
  workoutsActual: number;
  workoutsTarget: number;
  caloriesConsumed: number;
  caloriesTarget: number;
  proteinConsumed: number;
  proteinTarget: number;
  carbsConsumed: number;
  carbsTarget: number;
  fatConsumed: number;
  fatTarget: number;
  waterConsumedMl: number;
  waterTargetMl: number;
  waterSaving: boolean;
  dailySteps: number | null;
  onWaterDelta: (deltaMl: number) => void;
  onOpenCheckIn: () => void;
}

export const VitalsRail: React.FC<VitalsRailProps> = ({
  sleepHours,
  sleepTarget,
  sleepQuality,
  energyLevel,
  caloriesConsumed,
  caloriesTarget,
  proteinConsumed,
  proteinTarget,
  carbsConsumed,
  carbsTarget,
  fatConsumed,
  fatTarget,
  waterConsumedMl,
  waterTargetMl,
  waterSaving,
  dailySteps,
  onWaterDelta,
  onOpenCheckIn,
}) => {
  const calPct = Math.min(100, Math.round((caloriesConsumed / Math.max(1, caloriesTarget)) * 100));
  const proPct = Math.min(100, Math.round((proteinConsumed / Math.max(1, proteinTarget)) * 100));
  const waterPct = Math.min(100, Math.round((waterConsumedMl / Math.max(1, waterTargetMl)) * 100));
  const avgRingPct = Math.round((calPct + proPct + waterPct) / 3);

  const readinessScore = useMemo(() => {
    let score = 0;
    let weights = 0;
    if (sleepHours != null && sleepHours > 0) {
      score += Math.min(100, (sleepHours / Math.max(1, sleepTarget)) * 90) * 0.45;
      weights += 0.45;
    }
    if (sleepQuality != null && sleepQuality > 0) {
      score += (sleepQuality / 5) * 100 * 0.275;
      weights += 0.275;
    }
    if (energyLevel != null && energyLevel > 0) {
      score += (energyLevel / 5) * 100 * 0.275;
      weights += 0.275;
    }
    return weights > 0 ? Math.round(score / weights) : null;
  }, [sleepHours, sleepTarget, sleepQuality, energyLevel]);

  // 3 concentric Apple Fitness+-style SVG rings
  const rings = [
    { r: 66, stroke: '#F97316', track: 'rgba(249, 115, 22, 0.16)', pct: calPct },   // Outer: Calories
    { r: 50, stroke: '#0EA5E9', track: 'rgba(14, 165, 233, 0.16)', pct: proPct },   // Middle: Protein
    { r: 34, stroke: '#10B981', track: 'rgba(16, 185, 129, 0.18)', pct: waterPct }, // Inner: Hydration
  ];

  const waterL = (waterConsumedMl / 1000).toFixed(2).replace(/\.00$/, '');
  const waterTargetL = (waterTargetMl / 1000).toFixed(1).replace(/\.0$/, '');

  return (
    <motion.aside
      className={`${styles.surfaceCard} ${styles.ringsCard}`}
      aria-label="Daily activity rings and fuel"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.cardHead}>
        <div className={styles.cardTitleGroup}>
          <h2 className={styles.cardTitle}>Daily Rings</h2>
          <p className={styles.cardSub}>Fuel, protein & hydration balance</p>
        </div>
        <Link href="/nutrition" className={styles.cardLink}>
          <span>Nutrition</span>
          <ChevronRight size={13} aria-hidden="true" />
        </Link>
      </div>

      {/* Concentric Activity Rings + Bold Numeric Legend */}
      <div className={styles.ringsHeroRow}>
        <div className={styles.ringsSvgWrap}>
          <svg viewBox="0 0 160 160" width="158" height="158" role="img" aria-label={`Daily average completion ${avgRingPct}%`}>
            {rings.map((ring) => {
              const circ = 2 * Math.PI * ring.r;
              const offset = circ - (Math.max(0, Math.min(100, ring.pct)) / 100) * circ;
              return (
                <g key={ring.r}>
                  <circle
                    cx="80"
                    cy="80"
                    r={ring.r}
                    fill="none"
                    stroke={ring.track}
                    strokeWidth="12"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r={ring.r}
                    fill="none"
                    stroke={ring.stroke}
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    strokeDashoffset={offset}
                    transform="rotate(-90 80 80)"
                    style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)' }}
                  />
                </g>
              );
            })}
          </svg>
          <div className={styles.ringsCenterLabel}>
            <span className={`${styles.ringsCenterVal} tabular-nums`}>{avgRingPct}%</span>
            <span className={styles.ringsCenterSub}>Today</span>
          </div>
        </div>

        <div className={styles.ringsLegend}>
          <div className={styles.ringLegendRow}>
            <span className={styles.ringLegendTop}>
              <span className={styles.ringDot} style={{ background: '#F97316' }} aria-hidden="true" />
              Calories
            </span>
            <span className={`${styles.ringLegendVal} tabular-nums`}>
              {caloriesConsumed.toLocaleString()}<span> / {caloriesTarget.toLocaleString()}</span>
            </span>
          </div>

          <div className={styles.ringLegendRow}>
            <span className={styles.ringLegendTop}>
              <span className={styles.ringDot} style={{ background: '#0EA5E9' }} aria-hidden="true" />
              Protein
            </span>
            <span className={`${styles.ringLegendVal} tabular-nums`}>
              {proteinConsumed}g<span> / {proteinTarget}g</span>
            </span>
          </div>

          <div className={styles.ringLegendRow}>
            <span className={styles.ringLegendTop}>
              <span className={styles.ringDot} style={{ background: '#10B981' }} aria-hidden="true" />
              Water
            </span>
            <span className={`${styles.ringLegendVal} tabular-nums`}>
              {waterL}L<span> / {waterTargetL}L</span>
            </span>
          </div>
        </div>
      </div>

      {/* Macro Mini Row */}
      <div className={styles.macroMiniRow}>
        <div className={styles.macroPillTile}>
          <span className={styles.macroLabel}>Carbs</span>
          <span className={`${styles.macroVal} tabular-nums`}>
            {carbsConsumed}<span>/{carbsTarget}g</span>
          </span>
        </div>
        <div className={styles.macroPillTile}>
          <span className={styles.macroLabel}>Fat</span>
          <span className={`${styles.macroVal} tabular-nums`}>
            {fatConsumed}<span>/{fatTarget}g</span>
          </span>
        </div>
        <div className={styles.macroPillTile}>
          <span className={styles.macroLabel}>Ready</span>
          <span className={`${styles.macroVal} tabular-nums`}>
            {readinessScore != null ? `${readinessScore}` : '—'}<span>/100</span>
          </span>
        </div>
      </div>

      {/* Hydration Quick Stepper */}
      <div className={styles.hydrationRow}>
        <div className={styles.hydrationInfo}>
          <span className={styles.hydrationTitle}>
            <Droplets size={12} aria-hidden="true" />
            <span>Quick Hydrate</span>
          </span>
          <span className={`${styles.hydrationVal} tabular-nums`}>
            {waterL}L <span style={{ fontSize: '0.74rem', fontWeight: 600, color: 'var(--text-muted)' }}>({waterPct}%)</span>
          </span>
        </div>
        <div className={styles.stepperGroup}>
          <button
            type="button"
            disabled={waterSaving || waterConsumedMl <= 0}
            onClick={() => onWaterDelta(-250)}
            className={styles.stepperBtn}
            aria-label="Remove 250ml water"
          >
            <Minus size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            disabled={waterSaving}
            onClick={() => onWaterDelta(250)}
            className={styles.stepperBtn}
            aria-label="Add 250ml water"
          >
            <Plus size={12} aria-hidden="true" />
            <span>250ml</span>
          </button>
        </div>
      </div>

      {/* Mini Recovery Footer */}
      <div className={styles.vitalsFooter}>
        <button type="button" onClick={onOpenCheckIn} className={styles.miniVital}>
          <span className={styles.miniVitalLbl}>Sleep</span>
          <span className={`${styles.miniVitalVal} tabular-nums`}>
            {sleepHours != null ? `${sleepHours}h` : '—'}
          </span>
        </button>
        <button type="button" onClick={onOpenCheckIn} className={styles.miniVital}>
          <span className={styles.miniVitalLbl}>Energy</span>
          <span className={`${styles.miniVitalVal} tabular-nums`}>
            {energyLevel != null ? `${energyLevel}/5` : '—'}
          </span>
        </button>
        <button type="button" onClick={onOpenCheckIn} className={styles.miniVital}>
          <span className={styles.miniVitalLbl}>Steps</span>
          <span className={`${styles.miniVitalVal} tabular-nums`}>
            {dailySteps != null ? dailySteps.toLocaleString() : '—'}
          </span>
        </button>
      </div>
    </motion.aside>
  );
};
