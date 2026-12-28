'use client';

import React, { useMemo } from 'react';
import { Award, Flame, Trophy, Dumbbell, Lock, Target } from 'lucide-react';
import { motion } from 'framer-motion';
import { DASH_EASE } from './DashboardMotion';
import styles from '@/app/(app)/page.module.css';

interface AchievementsCardProps {
  totalSessions: number;
  streakDays: number;
  prCount: number;
  weeklyWorkoutsActual: number;
  weeklyWorkoutsTarget: number;
  currentWeight?: number | null;
  targetWeight?: number | null;
}

interface MilestoneBadge {
  id: string;
  title: string;
  icon: typeof Award;
  earned: boolean;
  tone: 'emerald' | 'teal' | 'amber' | 'sky';
}

export const AchievementsCard: React.FC<AchievementsCardProps> = ({
  totalSessions,
  streakDays,
  prCount,
  weeklyWorkoutsActual,
  weeklyWorkoutsTarget,
  currentWeight,
  targetWeight,
}) => {
  const badges = useMemo<MilestoneBadge[]>(() => {
    const weightGoalReached =
      currentWeight != null &&
      targetWeight != null &&
      targetWeight > 0 &&
      Math.abs(currentWeight - targetWeight) <= 0.5;

    return [
      {
        id: 'first-workout',
        title: 'First Workout Completed',
        icon: Dumbbell,
        earned: totalSessions >= 1,
        tone: 'emerald',
      },
      {
        id: 'ten-workouts',
        title: '10 Workouts Completed',
        icon: Trophy,
        earned: totalSessions >= 10,
        tone: 'sky',
      },
      {
        id: 'seven-day-streak',
        title: '7-Day Streak',
        icon: Flame,
        earned: streakDays >= 7,
        tone: 'amber',
      },
      {
        id: 'weight-goal',
        title: targetWeight && targetWeight > 0 ? `Weight Goal (${targetWeight} kg)` : 'Weight Goal Achieved',
        icon: Target,
        earned: weightGoalReached,
        tone: 'teal',
      },
      {
        id: 'thirty-day-consistency',
        title: prCount > 0 ? `${prCount} PR${prCount === 1 ? '' : 's'} Achieved` : 'Weekly Goal Met',
        icon: Award,
        earned: prCount > 0 || (weeklyWorkoutsTarget > 0 && weeklyWorkoutsActual >= weeklyWorkoutsTarget),
        tone: 'emerald',
      },
    ];
  }, [totalSessions, streakDays, prCount, weeklyWorkoutsActual, weeklyWorkoutsTarget, currentWeight, targetWeight]);

  const earnedCount = badges.filter((b) => b.earned).length;

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader} style={{ marginBottom: '1rem' }}>
        <span className={styles.cardTitle}>
          <Trophy size={18} className={styles.cardIcon} />
          Achievements &amp; Milestones
        </span>
        <span className={`${styles.summaryPill} tabular-nums`}>{earnedCount} earned</span>
      </div>

      <div className={styles.hexBadgeRow}>
        {badges.map((badge, idx) => {
          const Icon = badge.earned ? badge.icon : Lock;
          return (
            <motion.div
              key={badge.id}
              initial={{ opacity: 0, scale: 0.9, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.38, delay: idx * 0.06, ease: DASH_EASE }}
              whileHover={{ y: -3 }}
              className={`${styles.hexBadgeItem} ${badge.earned ? styles.hexEarned : styles.hexLocked}`}
              title={badge.earned ? `${badge.title} — Earned` : `${badge.title} — Locked`}
            >
              <div
                className={`${styles.hexShape} ${
                  badge.earned ? styles[`hexTone_${badge.tone}`] : styles.hexTone_locked
                }`}
              >
                <Icon size={20} strokeWidth={2.2} />
              </div>
              <span className={styles.hexLabel}>{badge.title}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
