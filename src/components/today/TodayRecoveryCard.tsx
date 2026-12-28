'use client';

import React from 'react';
import { Droplets, Footprints, Moon, Zap } from 'lucide-react';
import styles from '@/app/(app)/today/today.module.css';

export interface TodayRecoveryCardProps {
  steps: number | null;
  sleepHours: number | null;
  sleepQuality: number | null;
  energyLevel: number | null;
  waterConsumedMl: number;
  isReadOnly: boolean;
  onLogCheckIn: () => void;
}

export function TodayRecoveryCard({
  steps,
  sleepHours,
  sleepQuality,
  energyLevel,
  waterConsumedMl,
  isReadOnly,
  onLogCheckIn,
}: TodayRecoveryCardProps) {
  const hasAnyData = steps !== null || sleepHours !== null || energyLevel !== null;

  return (
    <div className={styles.panelCard}>
      <div className={styles.panelCardHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={`${styles.panelIconWrap} ${styles.panelIconChecklist}`}>
            <Zap size={16} strokeWidth={2.4} />
          </div>
          <h4 className={styles.panelTitle}>Recovery</h4>
        </div>
      </div>

      {!hasAnyData ? (
        <div className={styles.recoveryEmptyState}>
          {isReadOnly ? (
            <p>No check-in logged for this day.</p>
          ) : (
            <>
              <p>Log today&apos;s steps, sleep, and energy to track recovery.</p>
              <button type="button" className={styles.recoveryLogBtn} onClick={onLogCheckIn}>
                Log Check-in
              </button>
            </>
          )}
        </div>
      ) : (
        <>
          <div className={styles.recoveryGrid}>
            <div className={styles.recoveryItem}>
              <div className={`${styles.recoveryIconWrap} ${styles.recoveryIconSteps}`}>
                <Footprints size={16} strokeWidth={2.4} />
              </div>
              <span className={styles.recoveryValue}>{steps?.toLocaleString() ?? '—'}</span>
              <span className={styles.recoveryLabel}>Steps</span>
            </div>

            <div className={styles.recoveryItem}>
              <div className={`${styles.recoveryIconWrap} ${styles.recoveryIconSleep}`}>
                <Moon size={16} strokeWidth={2.4} />
              </div>
              <span className={styles.recoveryValue}>
                {sleepHours ?? '—'} hrs
                {sleepQuality != null && <span> · {sleepQuality}/5</span>}
              </span>
              <span className={styles.recoveryLabel}>Sleep</span>
            </div>

            <div className={styles.recoveryItem}>
              <div className={`${styles.recoveryIconWrap} ${styles.recoveryIconEnergy}`}>
                <Zap size={16} strokeWidth={2.4} />
              </div>
              <span className={styles.recoveryValue}>{energyLevel ?? '—'}/5</span>
              <span className={styles.recoveryLabel}>Energy</span>
            </div>

            <div className={styles.recoveryItem}>
              <div className={`${styles.recoveryIconWrap} ${styles.recoveryIconWater}`}>
                <Droplets size={16} strokeWidth={2.4} />
              </div>
              <span className={styles.recoveryValue}>{waterConsumedMl} ml</span>
              <span className={styles.recoveryLabel}>Water</span>
            </div>
          </div>

          {!isReadOnly && (
            <button type="button" className={styles.recoveryLogBtn} onClick={onLogCheckIn}>
              Log Check-in
            </button>
          )}
        </>
      )}
    </div>
  );
}
