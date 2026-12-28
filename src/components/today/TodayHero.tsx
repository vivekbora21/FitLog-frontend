'use client';

import React, { useMemo } from 'react';
import styles from '@/app/(app)/today/today.module.css';

export interface TodayHeroProps {
  userName: string;
  isViewingDifferentDate: boolean;
  formattedTargetDate: string;
  currentDay: number;
  totalDays: number;
  progressPct: number;
  isPreStart: boolean;
  isRestDay: boolean;
  isWorkoutCompleted: boolean;
  daysUntilStart: number;
  programStartDate?: string;
  calLeft: number;
  proConsumed: number;
  carbConsumed: number;
  fatConsumed: number;
}

export function TodayHero({
  userName,
  isViewingDifferentDate,
  formattedTargetDate,
  currentDay,
  totalDays,
  progressPct,
  isPreStart,
  isRestDay,
  isWorkoutCompleted,
  daysUntilStart,
  calLeft,
  proConsumed,
  carbConsumed,
  fatConsumed,
}: TodayHeroProps) {
  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    if (hr < 22) return 'Good evening';
    return 'Good night';
  }, []);

  const clampedProgressPct = Math.min(100, Math.max(0, progressPct));

  return (
    <section className={styles.heroBand} aria-label="Today Overview">
      <div className={styles.heroLeft}>
        {isViewingDifferentDate ? (
          <h2 className={styles.heroDateNeutral}>{formattedTargetDate}</h2>
        ) : (
          <>
            <h2 className={styles.heroGreeting}>
              {greeting}, {userName}
            </h2>
            <p className={styles.heroDateSub}>{formattedTargetDate}</p>
          </>
        )}
        <div className={styles.heroProgressRow}>
          <span>
            Day {currentDay} of {totalDays}
          </span>
          <div className={styles.heroProgressTrack}>
            <div className={styles.heroProgressFill} style={{ width: `${clampedProgressPct}%` }} />
          </div>
          <span className={styles.heroPct}>{clampedProgressPct}%</span>
        </div>
      </div>

      <div className={styles.heroRight}>
        {isPreStart ? (
          <span className={`${styles.heroPill} ${styles.heroPillPreStart}`}>
            Plan Starts in {daysUntilStart} Day{daysUntilStart === 1 ? '' : 's'}
          </span>
        ) : isWorkoutCompleted ? (
          <span className={`${styles.heroPill} ${styles.heroPillCompleted}`}>Completed</span>
        ) : isRestDay ? (
          <span className={`${styles.heroPill} ${styles.heroPillRest}`}>Rest Day</span>
        ) : (
          <span className={`${styles.heroPill} ${styles.heroPillPending}`}>Scheduled</span>
        )}

        <div>
          <span className={styles.heroCalNumber}>{calLeft.toLocaleString()}</span>
          <span className={styles.heroCalLabel}>{isViewingDifferentDate ? 'kcal left' : 'kcal left today'}</span>
        </div>
        <p className={styles.heroMacroCaption}>
          {proConsumed}g protein · {carbConsumed}g carbs · {fatConsumed}g fat
        </p>
      </div>
    </section>
  );
}
