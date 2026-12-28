'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { BarChart3, Plus, ArrowRight } from 'lucide-react';
import { DASH_EASE } from './DashboardMotion';
import styles from '@/app/(app)/page.module.css';

interface NutritionOverviewCardProps {
  caloriesConsumed: number;
  caloriesTarget: number;
  proteinConsumed: number;
  proteinTarget: number;
  carbsConsumed: number;
  carbsTarget: number;
  fatConsumed: number;
  fatTarget: number;
}

export const NutritionOverviewCard: React.FC<NutritionOverviewCardProps> = ({
  caloriesConsumed,
  caloriesTarget,
  proteinConsumed,
  proteinTarget,
  carbsConsumed,
  carbsTarget,
  fatConsumed,
  fatTarget,
}) => {
  const calPct = caloriesTarget > 0 ? Math.min(100, Math.round((caloriesConsumed / caloriesTarget) * 100)) : 0;
  const r = 46;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - calPct / 100);

  const macros = [
    {
      label: 'Protein',
      val: Math.round(proteinConsumed),
      target: Math.round(proteinTarget),
      color: '#16A34A',
      dot: '#16A34A',
    },
    {
      label: 'Carbs',
      val: Math.round(carbsConsumed),
      target: Math.round(carbsTarget),
      color: '#0EA5E9',
      dot: '#0EA5E9',
    },
    {
      label: 'Fat',
      val: Math.round(fatConsumed),
      target: Math.round(fatTarget),
      color: '#F59E0B',
      dot: '#F59E0B',
    },
  ];

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader} style={{ marginBottom: '1rem' }}>
        <span className={styles.cardTitle}>
          <BarChart3 size={18} className={styles.cardIcon} />
          Nutrition Overview
        </span>
        <span className={styles.summaryPill}>Today</span>
      </div>

      <div className={styles.nutriBody}>
        <div className={styles.nutriRingWrap}>
          <svg width="114" height="114" viewBox="0 0 114 114" aria-hidden="true">
            <circle cx="57" cy="57" r={r} fill="none" stroke="#E2E8F0" strokeWidth="9" />
            <motion.circle
              cx="57"
              cy="57"
              r={r}
              fill="none"
              stroke="#16A34A"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.9, ease: DASH_EASE }}
              transform="rotate(-90 57 57)"
            />
          </svg>
          <div className={styles.nutriRingCenter}>
            <span className={`${styles.nutriRingVal} tabular-nums`}>
              {caloriesConsumed.toLocaleString()}
            </span>
            <span className={styles.nutriRingSub}>
              of {caloriesTarget.toLocaleString()} kcal
            </span>
          </div>
        </div>

        <div className={styles.nutriMacros}>
          {macros.map((m) => {
            const pct = m.target > 0 ? Math.min(100, Math.round((m.val / m.target) * 100)) : 0;
            return (
              <div key={m.label} className={styles.nutriMacroRow}>
                <div className={styles.nutriMacroTop}>
                  <span className={styles.nutriMacroName}>
                    <span className={styles.nutriDot} style={{ background: m.dot }} />
                    {m.label}
                  </span>
                  <span className={`${styles.nutriMacroVal} tabular-nums`}>
                    <strong>{m.val}</strong> / {m.target || 0} g{' '}
                    <span className={styles.nutriMacroPct}>{pct}%</span>
                  </span>
                </div>
                <div className={styles.fiveBarTrack}>
                  <motion.div
                    className={styles.fiveBarFill}
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.85, ease: DASH_EASE }}
                    style={{ background: m.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.nutriActions}>
        <Link href="/nutrition" className={styles.nutriBtnPrimary}>
          <Plus size={14} />
          <span>Log Meal</span>
        </Link>
        <Link href="/nutrition" className={styles.nutriBtnSecondary}>
          <span>View Details</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
};
