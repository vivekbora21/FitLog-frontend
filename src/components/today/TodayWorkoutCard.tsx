'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Calendar, Check, ChevronRight, Dumbbell, Sparkles } from 'lucide-react';
import styles from '@/app/(app)/today/today.module.css';

export interface TodayExerciseItem {
  id?: string;
  num: number;
  name: string;
  details: string;
  completed: boolean;
  muscle?: string;
  notes?: string;
  setsData?: Array<{ set_number: number; weight_kg: number; reps: number; completed: boolean }>;
}

interface TodayWorkoutCardProps {
  heading: string;
  workoutTitle: string;
  isPreStart: boolean;
  programStartDate?: string;
  daysUntilStart: number;
  isWorkoutCompleted: boolean;
  isRestDay: boolean;
  exercises: TodayExerciseItem[];
  durationMin: number;
  totalSetsCount: number;
  totalVolumeKg: number;
  estimatedCaloriesBurned: number;
  waterTargetMl: number;
  onOpenSummary: () => void;
  onStartSession: () => void;
  onSelectExercise: (ex: TodayExerciseItem) => void;
}

export function TodayWorkoutCard({
  heading,
  workoutTitle,
  isPreStart,
  programStartDate,
  daysUntilStart,
  isWorkoutCompleted,
  isRestDay,
  exercises,
  durationMin,
  totalSetsCount,
  totalVolumeKg,
  estimatedCaloriesBurned,
  waterTargetMl,
  onOpenSummary,
  onStartSession,
  onSelectExercise,
}: TodayWorkoutCardProps) {
  const accentClass = isPreStart
    ? styles.workoutCardAccentPreStart
    : isWorkoutCompleted
      ? styles.workoutCardAccentCompleted
      : isRestDay
        ? styles.workoutCardAccentRest
        : styles.workoutCardAccentPending;

  return (
    <div className={styles.leftColumn}>
      <div className={styles.sectionHeaderRow}>
        <div className={styles.sectionTitleGroup}>
          <div className={styles.dumbbellIconWrap}>
            <Dumbbell size={16} strokeWidth={2.5} />
          </div>
          <h3 className={styles.sectionTitle}>{heading}</h3>
          {isPreStart ? (
            <span
              className={styles.statusTagUpcoming}
              style={{
                background: 'var(--chip-cyan)',
                color: 'var(--color-cyan)',
                borderColor: 'rgba(2, 132, 199, 0.3)',
              }}
            >
              Starts {programStartDate}
            </span>
          ) : isWorkoutCompleted ? (
            <span className={styles.statusTagCompleted}>Completed</span>
          ) : isRestDay ? (
            <span className={styles.statusTagRest}>Rest Day</span>
          ) : (
            <span className={styles.statusTagUpcoming}>Scheduled</span>
          )}
        </div>

        {exercises.length > 0 && (
          <button type="button" onClick={onOpenSummary} className={styles.viewDetailsLink}>
            <span>View Details</span>
            <ChevronRight size={14} />
          </button>
        )}
      </div>

      <div className={`${styles.workoutCard} ${accentClass}`}>
        <div className={styles.workoutCardTop}>
          <div className={styles.workoutHeroLeft}>
            {isWorkoutCompleted ? (
              <div className={styles.heroCheckCircle}>
                <Check size={20} strokeWidth={3} />
              </div>
            ) : isRestDay ? (
              <div className={styles.heroRestCircle}>
                <Sparkles size={20} strokeWidth={2.5} />
              </div>
            ) : (
              <div className={styles.heroRestCircle} style={{ background: 'var(--color-primary)' }}>
                <Dumbbell size={20} strokeWidth={2.5} />
              </div>
            )}
            <div className={styles.workoutHeroInfo}>
              <h4 className={styles.workoutHeroTitle}>{workoutTitle}</h4>
              <div className={styles.workoutHeroMeta}>
                {isPreStart ? (
                  <span>
                    Plan begins in {daysUntilStart} day{daysUntilStart === 1 ? '' : 's'} • Rest &amp; prepare
                  </span>
                ) : isWorkoutCompleted ? (
                  <>
                    {durationMin > 0 && (
                      <>
                        <span>⏱ {durationMin} min</span>
                        <span>•</span>
                      </>
                    )}
                    <span>☵ {totalSetsCount} sets</span>
                    {totalVolumeKg > 0 && (
                      <>
                        <span>•</span>
                        <span>⚡ {totalVolumeKg.toLocaleString()} kg volume</span>
                      </>
                    )}
                    {estimatedCaloriesBurned > 0 && (
                      <>
                        <span>•</span>
                        <span>🔥 {estimatedCaloriesBurned} kcal</span>
                      </>
                    )}
                  </>
                ) : isRestDay ? (
                  <span>Active recovery • Muscle protein synthesis &amp; hydration focus</span>
                ) : (
                  <>
                    <span>☵ {totalSetsCount} planned sets</span>
                    <span>•</span>
                    <span>⏱ Est. ~45-50 min</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {isPreStart ? (
            <Link href="/workouts/plan" className={styles.viewSummaryBtn}>
              <span>View Roadmap</span>
              <ChevronRight size={15} />
            </Link>
          ) : isWorkoutCompleted ? (
            <button type="button" onClick={onOpenSummary} className={styles.viewSummaryBtn}>
              <span>View Summary</span>
              <ArrowRight size={15} strokeWidth={2.5} />
            </button>
          ) : isRestDay ? (
            <Link href="/workouts" className={styles.viewSummaryBtn} style={{ background: '#7C3AED' }}>
              <span>Workout Hub</span>
              <ChevronRight size={15} />
            </Link>
          ) : exercises.length === 0 ? (
            <button
              type="button"
              disabled
              className={styles.viewSummaryBtn}
              style={{
                background: 'var(--bg-surface-elevated)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'none',
                cursor: 'not-allowed',
              }}
              title="No exercises scheduled for this day"
            >
              <span>Start Session</span>
              <ArrowRight size={15} strokeWidth={2.5} />
            </button>
          ) : (
            <button type="button" onClick={onStartSession} className={styles.viewSummaryBtn}>
              <span>Start Session</span>
              <ArrowRight size={15} strokeWidth={2.5} />
            </button>
          )}
        </div>

        {isPreStart && exercises.length === 0 ? (
          <div
            className={styles.restDayBox}
            style={{
              borderColor: 'rgba(2, 132, 199, 0.3)',
              background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.08), rgba(2, 132, 199, 0.02))',
            }}
          >
            <div
              className={styles.restDayIconCircle}
              style={{ background: 'rgba(2, 132, 199, 0.15)', color: '#38BDF8' }}
            >
              <Calendar size={24} />
            </div>
            <h5 className={styles.restDayTitle}>Training Plan Starts Soon</h5>
            <p className={styles.restDayText}>
              Your program starts in <strong>{daysUntilStart} day{daysUntilStart === 1 ? '' : 's'}</strong> on{' '}
              <strong>{programStartDate}</strong>. Preview your upcoming workouts or explore the exercise library while
              you prepare for Day 1.
            </p>
          </div>
        ) : isRestDay && exercises.length === 0 ? (
          <div className={styles.restDayBox}>
            <div className={styles.restDayIconCircle}>
              <Sparkles size={24} />
            </div>
            <h5 className={styles.restDayTitle}>Scheduled Rest &amp; Growth Day</h5>
            <p className={styles.restDayText}>
              Rest days are when muscle fibers adapt, repair, and grow stronger. Focus on reaching your{' '}
              <strong>{waterTargetMl} ml</strong> water intake, hitting protein targets, and getting 7-8 hours of restful
              sleep.
            </p>
          </div>
        ) : exercises.length === 0 ? (
          <div className={styles.restDayBox}>
            <div className={styles.restDayIconCircle}>
              <Dumbbell size={24} />
            </div>
            <h5 className={styles.restDayTitle}>No Exercises Scheduled</h5>
            <p className={styles.restDayText}>
              This day doesn&apos;t have any exercises attached yet. Check the Workout Hub for your full plan, or reach
              out if this looks wrong.
            </p>
          </div>
        ) : (
          <div className={styles.exerciseList}>
            {exercises.map((item) => (
              <div
                key={item.num}
                className={styles.exerciseRow}
                onClick={() => onSelectExercise(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onSelectExercise(item);
                }}
                title="Click to view logged sets and cues"
              >
                <div className={styles.exerciseRowLeft}>
                  <div className={styles.exerciseIndexBadge}>{item.num}</div>
                  <div className={styles.exerciseDetails}>
                    <h5 className={styles.exerciseName}>{item.name}</h5>
                    <p className={styles.exerciseMeta}>{item.details}</p>
                  </div>
                </div>

                <div className={styles.exerciseRowRight}>
                  {item.completed ? (
                    <div className={styles.checkCircleIcon}>
                      <Check size={14} strokeWidth={3} />
                    </div>
                  ) : (
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        borderRadius: '50%',
                        border: '2px solid #CBD5E1',
                      }}
                    />
                  )}
                  <ChevronRight size={16} className={styles.chevronRightIcon} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
