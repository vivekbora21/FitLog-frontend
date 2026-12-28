'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Calendar,
  Flame,
  Play,
  Target,
  Search,
  RefreshCw,
  SlidersHorizontal,
  Plus,
} from 'lucide-react';
import { DASH_EASE, AnimatedStatNumber } from './DashboardMotion';
import styles from '@/app/(app)/page.module.css';

interface DashboardHeroBannerProps {
  greeting: string;
  userName: string;
  programName: string | null;
  programDay: number | null;
  programDuration: number | null;
  programPct: number;
  workoutsActual: number;
  workoutsTarget: number;
  streakDays: number;
  nextWorkoutName?: string | null;
  nextWorkoutMeta?: string | null;
  onOpenSearch: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
  onToggleCustomize: () => void;
  onQuickCheckIn: () => void;
}

export const DashboardHeroBanner: React.FC<DashboardHeroBannerProps> = ({
  greeting,
  userName,
  programName,
  programDay,
  programDuration,
  programPct,
  workoutsActual,
  workoutsTarget,
  streakDays,
  nextWorkoutName,
  nextWorkoutMeta,
  onOpenSearch,
  onRefresh,
  isRefreshing,
  onToggleCustomize,
  onQuickCheckIn,
}) => {
  return (
    <section className={styles.heroBanner} aria-label="Fitness overview">
      <div className={styles.heroGlow} aria-hidden="true" />
      <div className={styles.heroAthleteWrap} aria-hidden="true">
        <Image
          src="/images/hero-athlete.jpg"
          alt=""
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 40vw"
          className={styles.heroAthleteImg}
        />
      </div>

      {/* Left Column: Greeting + 3 Stats */}
      <div className={styles.heroLeft}>
        <div className={styles.heroTitleRow}>
          <h2 className={styles.heroGreeting}>
            {greeting}, <span className={styles.heroNameAccent}>{userName}</span>
          </h2>
          <div className={styles.heroUtilityBtns}>
            <button
              type="button"
              onClick={onOpenSearch}
              className={styles.heroIconBtn}
              title="Quick Search (⌘K)"
              aria-label="Open quick search"
            >
              <Search size={14} />
            </button>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className={styles.heroIconBtn}
              title="Refresh dashboard"
              aria-label="Refresh dashboard"
            >
              <RefreshCw size={14} className={isRefreshing ? styles.spinIcon : undefined} />
            </button>
            <button
              type="button"
              onClick={onToggleCustomize}
              className={styles.heroIconBtn}
              title="Customize sections"
              aria-label="Customize dashboard"
            >
              <SlidersHorizontal size={14} />
            </button>
            <button
              type="button"
              onClick={onQuickCheckIn}
              className={styles.heroCheckInPill}
            >
              <Plus size={13} />
              <span>Check-in</span>
            </button>
          </div>
        </div>

        <p className={styles.heroSubtitle}>
          Stay consistent.{' '}
          {programPct > 0 ? (
            <>
              You&apos;re <strong>{programPct}%</strong> towards your fitness goal.
            </>
          ) : (
            <>Track your workouts, nutrition, and recovery in one place.</>
          )}
        </p>

        <div className={styles.heroStatsRow}>
          <div className={styles.heroStatItem}>
            <span className={styles.heroStatIconAmber}>
              <Flame size={15} />
            </span>
            <div>
              <div className={`${styles.heroStatVal} tabular-nums`}>
                <AnimatedStatNumber value={workoutsActual} />
                {workoutsTarget > 0 ? <span className={styles.heroStatMuted}> / {workoutsTarget}</span> : null}
              </div>
              <div className={styles.heroStatLbl}>Workouts This Week</div>
            </div>
          </div>

          <div className={styles.heroStatItem}>
            <span className={styles.heroStatIconTeal}>
              <Calendar size={15} />
            </span>
            <div>
              <div className={`${styles.heroStatVal} tabular-nums`}>
                <AnimatedStatNumber value={streakDays} />
              </div>
              <div className={styles.heroStatLbl}>Day Streak</div>
            </div>
          </div>

          <div className={styles.heroStatItem}>
            <span className={styles.heroStatIconEmerald}>
              <Target size={15} />
            </span>
            <div>
              <div className={`${styles.heroStatVal} tabular-nums`}>
                <AnimatedStatNumber value={programPct} suffix="%" />
              </div>
              <div className={styles.heroStatLbl}>Goal Progress</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Journey Progress + Next Workout */}
      <div className={styles.heroRight}>
        <div className={styles.heroJourneyCard}>
          <div className={styles.heroJourneyHead}>
            <span className={styles.heroJourneyIcon}>
              <Target size={17} />
            </span>
            <div className={styles.heroJourneyText}>
              <div className={styles.heroJourneyTitle}>
                {programName || 'Fitness Journey'}
              </div>
              <div className={styles.heroJourneySub}>
                {programDay && programDuration
                  ? `Day ${programDay} of ${programDuration} · ${programPct}%`
                  : 'Set your active program to track pacing'}
              </div>
            </div>
          </div>
          <div className={styles.heroJourneyTrack}>
            <motion.div
              className={styles.heroJourneyFill}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, Math.max(0, programPct))}%` }}
              transition={{ duration: 0.9, ease: DASH_EASE }}
            />
          </div>
        </div>

        <Link href="/workouts/active" className={styles.heroNextWorkoutCard}>
          <div className={styles.heroNextInfo}>
            <span className={styles.heroNextIcon}>
              <Calendar size={15} />
            </span>
            <div>
              <div className={styles.heroNextLabel}>Next Workout</div>
              <div className={styles.heroNextTitle}>
                {nextWorkoutName || 'Start Active Session'}
              </div>
              <div className={styles.heroNextMeta}>
                {nextWorkoutMeta || 'Log sets, reps & rest timer'}
              </div>
            </div>
          </div>
          <span className={styles.heroPlayBtn} aria-hidden="true">
            <Play size={14} fill="#042115" color="#042115" />
          </span>
        </Link>
      </div>
    </section>
  );
};
