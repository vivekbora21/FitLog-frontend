'use client';

import React, { useMemo } from 'react';
import { Moon, Zap, Activity, CheckCircle2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { DASH_EASE } from './DashboardMotion';
import styles from '@/app/(app)/page.module.css';

export interface DailyReadinessCardProps {
  sleepHours: number | null;
  sleepTarget?: number;
  sleepQuality: number | null;
  energyLevel: number | null;
  workoutsActual: number;
  workoutsTarget: number;
  weeklyVolumeKg: number;
  onLogRecovery: () => void;
}

export const DailyReadinessCard: React.FC<DailyReadinessCardProps> = ({
  sleepHours,
  sleepTarget = 7.5,
  sleepQuality,
  energyLevel,
  workoutsActual,
  workoutsTarget,
  weeklyVolumeKg,
  onLogRecovery,
}) => {
  const result = useMemo(() => {
    const hasSleep = sleepHours != null && sleepHours > 0;
    const hasQuality = sleepQuality != null && sleepQuality > 0;
    const hasEnergy = energyLevel != null && energyLevel > 0;

    if (!hasSleep && !hasQuality && !hasEnergy) {
      return null;
    }

    // Transparent rule-based score strictly from actual logged user inputs
    const components: { label: string; score: number; detail: string; weight: number }[] = [];

    if (hasSleep) {
      const ratio = Math.min(1.1, sleepHours! / sleepTarget);
      const pts = Math.round(Math.min(100, ratio * 100));
      components.push({
        label: 'Sleep Duration',
        score: pts,
        detail: `${sleepHours}h / ${sleepTarget}h`,
        weight: 0.4,
      });
    }

    if (hasQuality) {
      const pts = Math.round((sleepQuality! / 5) * 100);
      components.push({
        label: 'Sleep Quality',
        score: pts,
        detail: `${sleepQuality}/5 rated`,
        weight: 0.25,
      });
    }

    if (hasEnergy) {
      const pts = Math.round((energyLevel! / 5) * 100);
      components.push({
        label: 'Energy Level',
        score: pts,
        detail: `${energyLevel}/5 rated`,
        weight: 0.25,
      });
    }

    const consistencyPct =
      workoutsTarget > 0 ? Math.min(100, Math.round((workoutsActual / workoutsTarget) * 100)) : 0;
    components.push({
      label: 'Consistency',
      score: consistencyPct,
      detail: `${workoutsActual}/${workoutsTarget} workouts`,
      weight: 0.1,
    });

    const totalWeight = components.reduce((acc, c) => acc + c.weight, 0);
    const weightedScore = Math.round(
      components.reduce((acc, c) => acc + c.score * c.weight, 0) / (totalWeight || 1)
    );

    const status =
      weightedScore >= 78
        ? { label: 'Ready to Push', color: '#16A34A', intensity: 'High / Strength PRs', tone: styles.readinessGood }
        : weightedScore >= 55
          ? { label: 'Moderate', color: '#F59E0B', intensity: 'Standard Planned Volume', tone: styles.readinessWarn }
          : { label: 'Recover', color: '#EF4444', intensity: 'Light Mobility / Deload', tone: styles.readinessLow };

    return { score: weightedScore, status, components };
  }, [sleepHours, sleepTarget, sleepQuality, energyLevel, workoutsActual, workoutsTarget]);

  if (!result) {
    return (
      <div className={styles.card}>
        <div className={styles.cardHeader} style={{ marginBottom: '0.75rem' }}>
          <span className={styles.cardTitle}>
            <Moon size={18} className={styles.cardIcon} />
            Daily Readiness
          </span>
          <span className={styles.readinessEmptyPill}>Needs Check-in</span>
        </div>

        <div className={styles.readinessEmptyBody}>
          <div className={styles.readinessEmptyIcon}>
            <Moon size={22} />
          </div>
          <div>
            <div className={styles.readinessEmptyTitle}>Log sleep &amp; energy to calculate readiness</div>
            <p className={styles.readinessEmptyDesc}>
              Scores are computed transparently from your logged sleep duration, quality, energy, and weekly workout consistency — no estimated sensor data.
            </p>
          </div>
          <button
            type="button"
            onClick={onLogRecovery}
            className={styles.readinessLogBtn}
          >
            <Plus size={14} />
            <span>Log Recovery</span>
          </button>
        </div>
      </div>
    );
  }

  const r = 34;
  const circumference = 2 * Math.PI * r;
  const dashOffset = circumference * (1 - result.score / 100);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader} style={{ marginBottom: '0.85rem' }}>
        <span className={styles.cardTitle}>
          <Zap size={18} className={styles.cardIcon} />
          Daily Readiness
        </span>
        <span className={result.status.tone}>{result.status.label}</span>
      </div>

      <div className={styles.readinessContent}>
        <div className={styles.readinessRingWrap}>
          <svg width="86" height="86" viewBox="0 0 86 86" aria-hidden="true">
            <circle cx="43" cy="43" r={r} fill="none" stroke="var(--track-subtle)" strokeWidth="7" />
            <motion.circle
              cx="43"
              cy="43"
              r={r}
              fill="none"
              stroke={result.status.color}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.9, ease: DASH_EASE }}
              transform="rotate(-90 43 43)"
            />
          </svg>
          <div className={styles.readinessRingCenter}>
            <span className={`${styles.readinessScoreVal} tabular-nums`}>{result.score}</span>
            <span className={styles.readinessScoreSub}>/ 100</span>
          </div>
        </div>

        <div className={styles.readinessRight}>
          <div className={styles.readinessSuggested}>
            <Activity size={13} />
            <span>Suggested: <strong>{result.status.intensity}</strong></span>
          </div>

          <div className={styles.readinessFactors}>
            {result.components.map((item) => (
              <div key={item.label} className={styles.readinessFactorRow}>
                <span className={styles.readinessFactorLbl}>{item.label}</span>
                <div className={styles.readinessFactorTrack}>
                  <motion.div
                    className={styles.readinessFactorFill}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, item.score)}%` }}
                    transition={{ duration: 0.7, ease: DASH_EASE }}
                    style={{ background: result.status.color }}
                  />
                </div>
                <span className={`${styles.readinessFactorVal} tabular-nums`}>{item.detail}</span>
              </div>
            ))}
          </div>

          <div className={styles.readinessFoot}>
            <span className={styles.readinessFootMeta}>
              <CheckCircle2 size={12} />
              <span>
                Weekly load: {weeklyVolumeKg > 0 ? `${Math.round(weeklyVolumeKg).toLocaleString()} kg` : 'No sessions yet'}
              </span>
            </span>
            <button type="button" onClick={onLogRecovery} className={styles.viewPlanLink}>
              Update Check-in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
