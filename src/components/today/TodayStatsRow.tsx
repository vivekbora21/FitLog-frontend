'use client';

import React from 'react';
import { Droplets, Dumbbell, Wheat } from 'lucide-react';
import styles from '@/app/(app)/today/today.module.css';

interface TodayStatsRowProps {
  proConsumed: number;
  proTarget: number;
  proPct: number;
  carbConsumed: number;
  carbTarget: number;
  carbPct: number;
  fatConsumed: number;
  fatTarget: number;
  fatPct: number;
}

export function TodayStatsRow({
  proConsumed,
  proTarget,
  proPct,
  carbConsumed,
  carbTarget,
  carbPct,
  fatConsumed,
  fatTarget,
  fatPct,
}: TodayStatsRowProps) {
  return (
    <section className={styles.statsRow} aria-label="Daily Overview Metrics">
      <div className={styles.statCard}>
        <div className={styles.macroHeader}>
          <div className={`${styles.iconCircle} ${styles.iconProtein}`}>
            <Dumbbell size={18} strokeWidth={2.4} />
          </div>
          <div className={styles.macroMeta}>
            <div className={styles.macroValues}>
              <span className={styles.macroCurrent}>{proConsumed}</span>
              <span className={styles.macroTarget}>/ {proTarget} g</span>
            </div>
            <span className={styles.macroLabel}>Protein</span>
          </div>
        </div>
        <div className={styles.progressBarTrack}>
          <div className={styles.macroBarFillProtein} style={{ width: `${proPct}%` }} />
        </div>
      </div>

      <div className={styles.statCard}>
        <div className={styles.macroHeader}>
          <div className={`${styles.iconCircle} ${styles.iconCarbs}`}>
            <Wheat size={18} strokeWidth={2.4} />
          </div>
          <div className={styles.macroMeta}>
            <div className={styles.macroValues}>
              <span className={styles.macroCurrent}>{carbConsumed}</span>
              <span className={styles.macroTarget}>/ {carbTarget} g</span>
            </div>
            <span className={styles.macroLabel}>Carbs</span>
          </div>
        </div>
        <div className={styles.progressBarTrack}>
          <div className={styles.macroBarFillCarbs} style={{ width: `${carbPct}%` }} />
        </div>
      </div>

      <div className={styles.statCard}>
        <div className={styles.macroHeader}>
          <div className={`${styles.iconCircle} ${styles.iconFat}`}>
            <Droplets size={18} strokeWidth={2.4} />
          </div>
          <div className={styles.macroMeta}>
            <div className={styles.macroValues}>
              <span className={styles.macroCurrent}>{fatConsumed}</span>
              <span className={styles.macroTarget}>/ {fatTarget} g</span>
            </div>
            <span className={styles.macroLabel}>Fat</span>
          </div>
        </div>
        <div className={styles.progressBarTrack}>
          <div className={styles.macroBarFillFat} style={{ width: `${fatPct}%` }} />
        </div>
      </div>
    </section>
  );
}
