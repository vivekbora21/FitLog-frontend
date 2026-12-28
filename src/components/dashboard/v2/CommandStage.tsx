'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { CalendarDayInfo } from '@/lib/types';
import styles from '@/app/(app)/dashboard/dashboard.module.css';

interface PlannedExercise {
  num: number;
  name: string;
  muscle?: string;
  sets: string;
  weight: string;
}

interface CompletedWorkoutSummary {
  title: string;
  volumeKg: number;
  durationMin: number;
  exercisesCount: number;
  sessionId?: string | null;
}

interface CommandStageProps {
  programName: string | null;
  programDay: number | null;
  programDuration: number | null;
  daysRemaining: number | null;
  programPct: number;
  workoutsActual: number;
  workoutsTarget: number;
  routineName?: string;
  exercises: PlannedExercise[];
  isWorkoutDone: boolean;
  completedWorkout: CompletedWorkoutSummary | null;
  calendarDays?: Record<string, CalendarDayInfo>;
  onOpenPlanModal: () => void;
  onStartWorkout: () => void;
  onUpdateDayStatus: (
    date: string,
    status: 'COMPLETED' | 'REST' | 'SKIPPED' | 'CLEAR'
  ) => Promise<void>;
}

const DAY_LETTERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const CommandStage: React.FC<CommandStageProps> = ({
  programName,
  programDay,
  programDuration,
  daysRemaining,
  programPct,
  workoutsActual,
  workoutsTarget,
  routineName,
  exercises,
  isWorkoutDone,
  completedWorkout,
  calendarDays,
  onOpenPlanModal,
  onStartWorkout,
  onUpdateDayStatus,
}) => {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [updatingDate, setUpdatingDate] = useState(false);

  const weekDays = useMemo(() => {
    const now = new Date();
    const todayStr = toLocalDateStr(now);
    const dow = (now.getDay() + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - dow);

    return DAY_LETTERS.map((label, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const dateStr = toLocalDateStr(d);
      const info = calendarDays?.[dateStr];
      const status =
        info?.status || (info?.has_workout ? 'COMPLETED' : 'NONE');
      return {
        label,
        dayNum: d.getDate(),
        dateStr,
        isToday: dateStr === todayStr,
        status,
        title: info?.workout_title || null,
      };
    });
  }, [calendarDays]);

  const handleStatusChange = async (
    date: string,
    status: 'COMPLETED' | 'REST' | 'SKIPPED' | 'CLEAR'
  ) => {
    setUpdatingDate(true);
    try {
      await onUpdateDayStatus(date, status);
      setSelectedDate(null);
    } finally {
      setUpdatingDate(false);
    }
  };

  return (
    <motion.section
      className={styles.stageCard}
      aria-label="Today's workout poster"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* Full-bleed athletic laser-ray backdrop photography */}
      <Image
        src="/images/workout-command-banner.jpg"
        alt=""
        fill
        priority
        sizes="(max-width: 1024px) 100vw, 66vw"
        className={styles.stageBgImg}
      />
      <div className={styles.stageScrim} aria-hidden="true" />
      <div className={styles.stageGlowOrb} aria-hidden="true" />

      {/* Top Row: Program Progress Bar + Switch Plan */}
      <div className={styles.stageTop}>
        <div className={styles.stagePhase}>
          <span className={styles.stageLiveDot} aria-hidden="true" />
          <div className={styles.stagePhaseInfo}>
            <div className={styles.stagePhaseLabel}>
              <span>
                {programName
                  ? `${programName}${programDay && programDuration ? ` · Day ${programDay}/${programDuration}` : ''}`
                  : 'No active program'}
              </span>
              <span className="tabular-nums">
                {programName ? `${programPct}%` : '—'}
              </span>
            </div>
            <div className={styles.stagePhaseTrack}>
              <div
                className={styles.stagePhaseFill}
                style={{ width: `${programName ? Math.max(5, programPct) : 0}%` }}
              />
            </div>
          </div>
        </div>

        <button
          type="button"
          className={styles.stageTopBtn}
          onClick={onOpenPlanModal}
        >
          <SlidersHorizontal size={12} aria-hidden="true" />
          <span>{programName ? 'Switch Plan' : 'Choose Plan'}</span>
        </button>
      </div>

      {/* Main Focal Poster */}
      <div className={styles.stageMain}>
        <div className={styles.stageMainLeft}>
          <div className={styles.stageKicker}>
            {isWorkoutDone ? (
              <>
                <CheckCircle2 size={13} aria-hidden="true" />
                <span>Session Complete</span>
              </>
            ) : (
              <>
                <Dumbbell size={13} aria-hidden="true" />
                <span>Today&apos;s Mission</span>
              </>
            )}
          </div>

          {isWorkoutDone && completedWorkout ? (
            <>
              <h2 className={styles.stageTitle}>{completedWorkout.title}</h2>
              <p className={styles.stageSubtitle}>
                Session locked in. Review your lifts, check your PRs, or focus on recovery today.
              </p>
              <div className={styles.stageStatRow}>
                <div className={styles.stageInlineStat}>
                  <span className={`${styles.stageInlineVal} tabular-nums`}>
                    {completedWorkout.volumeKg > 0
                      ? `${completedWorkout.volumeKg.toLocaleString()} kg`
                      : '—'}
                  </span>
                  <span className={styles.stageInlineLbl}>Volume</span>
                </div>
                <div className={styles.stageInlineStat}>
                  <span className={`${styles.stageInlineVal} tabular-nums`}>
                    {completedWorkout.durationMin > 0
                      ? `${completedWorkout.durationMin} min`
                      : '—'}
                  </span>
                  <span className={styles.stageInlineLbl}>Duration</span>
                </div>
                <div className={styles.stageInlineStat}>
                  <span className={`${styles.stageInlineVal} tabular-nums`}>
                    {completedWorkout.exercisesCount || '—'}
                  </span>
                  <span className={styles.stageInlineLbl}>Exercises</span>
                </div>
                {daysRemaining != null && (
                  <div className={styles.stageInlineStat}>
                    <span className={`${styles.stageInlineVal} tabular-nums`}>
                      {daysRemaining}d
                    </span>
                    <span className={styles.stageInlineLbl}>Remaining</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <h2 className={styles.stageTitle}>
                {routineName || 'Make Today Count'}
              </h2>
              <p className={styles.stageSubtitle}>
                {exercises.length > 0
                  ? `${exercises.length} exercises queued. Hit your working sets with sharp form and own the session.`
                  : 'No routine assigned yet — launch a custom session, hit cardio, or pick a program.'}
              </p>

              {exercises.length > 0 && (
                <div className={styles.stageChips}>
                  {exercises.slice(0, 5).map((ex) => (
                    <span key={`${ex.num}-${ex.name}`} className={styles.stageChip}>
                      <span>{ex.name}</span>
                      <span className={styles.stageChipMuted}>{ex.sets}</span>
                    </span>
                  ))}
                  {exercises.length > 5 && (
                    <span className={styles.stageChip}>
                      <span className={styles.stageChipMuted}>
                        +{exercises.length - 5} more
                      </span>
                    </span>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        <div className={styles.stageCtaCol}>
          {isWorkoutDone ? (
            <Link href="/workouts" className={styles.stageLaunchBtn}>
              <Sparkles size={17} aria-hidden="true" />
              <span>View Session Log</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={onStartWorkout}
              className={styles.stageLaunchBtn}
            >
              <Play size={17} fill="currentColor" aria-hidden="true" />
              <span>Start Session</span>
            </button>
          )}
          <Link href="/today" className={styles.stageSecondaryLink}>
            <span>Open full daily plan</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Frosted Weekly Rhythm Dock */}
      <div className={styles.stageWeekDock}>
        <div className={styles.stageWeekHeader}>
          <span className={styles.stageWeekTitle}>Weekly Consistency</span>
          <span className={`${styles.stageWeekCount} tabular-nums`}>
            {workoutsActual}/{workoutsTarget} workouts hit
          </span>
        </div>

        <div className={styles.stageWeekGrid} role="group" aria-label="This week schedule">
          {weekDays.map((day) => {
            const isDone = day.status === 'COMPLETED';
            const isRest = day.status === 'REST';
            const isSkipped = day.status === 'SKIPPED';
            const isSelected = selectedDate === day.dateStr;

            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => setSelectedDate(isSelected ? null : day.dateStr)}
                className={[
                  styles.dayCell,
                  day.isToday ? styles.dayCellToday : '',
                  isDone ? styles.dayCellDone : '',
                  isRest ? styles.dayCellRest : '',
                  isSkipped ? styles.dayCellSkipped : '',
                ].join(' ')}
                title={`${day.label} ${day.dayNum}${day.title ? ` — ${day.title}` : ''}`}
                aria-pressed={isSelected}
              >
                <span className={styles.dayLabel}>{day.label}</span>
                <span className={`${styles.dayNum} tabular-nums`}>{day.dayNum}</span>
                <span
                  className={[
                    styles.dayDot,
                    isDone ? styles.dayDotDone : '',
                    isRest ? styles.dayDotRest : '',
                    isSkipped ? styles.dayDotSkipped : '',
                  ].join(' ')}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </div>

        {selectedDate && (
          <div className={styles.dayActionRow}>
            <span>Set status for <strong>{selectedDate}</strong>:</span>
            <button type="button" disabled={updatingDate} className={styles.dayActionBtn} onClick={() => handleStatusChange(selectedDate, 'COMPLETED')}>Done</button>
            <button type="button" disabled={updatingDate} className={styles.dayActionBtn} onClick={() => handleStatusChange(selectedDate, 'REST')}>Rest</button>
            <button type="button" disabled={updatingDate} className={styles.dayActionBtn} onClick={() => handleStatusChange(selectedDate, 'SKIPPED')}>Skip</button>
            <button type="button" disabled={updatingDate} className={styles.dayActionBtn} onClick={() => handleStatusChange(selectedDate, 'CLEAR')}>Clear</button>
          </div>
        )}
      </div>
    </motion.section>
  );
};
