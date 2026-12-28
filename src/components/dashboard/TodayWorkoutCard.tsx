'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ListChecks,
  Play,
  MoreVertical,
  Moon,
  Check,
  CheckCircle2,
  Dumbbell,
  Clock,
  Plus,
} from 'lucide-react';
import styles from '@/app/(app)/page.module.css';

export interface TodayExerciseRow {
  num: number;
  name: string;
  muscle?: string;
  sets: string;
  weight: string;
  status: string;
}

export interface CompletedWorkoutSummary {
  title: string;
  volumeKg?: number;
  durationMin?: number;
  exercisesCount?: number;
  sessionId?: string | null;
}

interface TodayWorkoutCardProps {
  todayWorkoutExercises: TodayExerciseRow[];
  onOpenPlanModal: () => void;
  isWorkoutDone?: boolean;
  completedWorkout?: CompletedWorkoutSummary | null;
  routineName?: string;
}

export const TodayWorkoutCard: React.FC<TodayWorkoutCardProps> = ({
  todayWorkoutExercises,
  onOpenPlanModal,
  isWorkoutDone = false,
  completedWorkout = null,
  routineName,
}) => {
  const [openMenuRow, setOpenMenuRow] = useState<number | null>(null);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.25rem' }}>
          <span className={styles.cardTitle}>
            {isWorkoutDone ? (
              <CheckCircle2 size={18} className={styles.cardIcon} style={{ color: 'var(--color-primary)' }} />
            ) : (
              <ListChecks size={18} className={styles.cardIcon} />
            )}
            Today&apos;s Workout
          </span>

          {isWorkoutDone ? (
            <span className={styles.completedBadge}>
              <Check size={11} strokeWidth={3} />
              Completed
            </span>
          ) : routineName ? (
            <span className={styles.routineBadge}>
              {routineName}
            </span>
          ) : null}
        </div>

        <div className={styles.cardHeaderActions}>
          {!isWorkoutDone && todayWorkoutExercises.length > 0 && (
            <Link href="/workouts/active" className={styles.startWorkoutBtnHeader}>
              <Play size={11} fill="#FFFFFF" />
              <span>Start Workout</span>
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenPlanModal}
            className={styles.viewPlanLink}
          >
            View Full Plan
          </button>
        </div>
      </div>

      {isWorkoutDone ? (
        <div className={styles.completedWorkoutContainer}>
          <div className={styles.completedHero}>
            <div className={styles.completedHeroIcon}>
              <Check size={22} strokeWidth={2.8} />
            </div>
            <div className={styles.completedHeroBody}>
              <h4 className={styles.completedHeroTitle}>
                {completedWorkout?.title || routineName || "Today's Session"}
              </h4>
              <p className={styles.completedHeroSub}>
                Completed today — great work staying consistent!
              </p>
            </div>
          </div>

          <div className={styles.completedMetricsGrid}>
            <div className={styles.completedMetricTile}>
              <Dumbbell size={15} color="var(--color-primary)" />
              <div className={`${styles.completedMetricVal} tabular-nums`}>
                {(completedWorkout?.volumeKg ?? 0) > 0
                  ? `${Math.round(completedWorkout!.volumeKg!).toLocaleString()} kg`
                  : '—'}
              </div>
              <div className={styles.completedMetricLbl}>Volume Lifted</div>
            </div>

            <div className={styles.completedMetricTile}>
              <Clock size={15} color="var(--color-cyan)" />
              <div className={`${styles.completedMetricVal} tabular-nums`}>
                {(completedWorkout?.durationMin ?? 0) > 0
                  ? `${completedWorkout!.durationMin} min`
                  : '—'}
              </div>
              <div className={styles.completedMetricLbl}>Duration</div>
            </div>

            <div className={styles.completedMetricTile}>
              <CheckCircle2 size={15} color="var(--color-primary)" />
              <div className={`${styles.completedMetricVal} tabular-nums`}>
                {(completedWorkout?.exercisesCount ?? 0) > 0
                  ? `${completedWorkout!.exercisesCount} exercises`
                  : 'Completed'}
              </div>
              <div className={styles.completedMetricLbl}>Exercises</div>
            </div>
          </div>

          <div className={styles.completedActionsRow}>
            <Link
              href={completedWorkout?.sessionId ? `/workouts/${completedWorkout.sessionId}` : '/workouts/plan/history'}
              className={styles.completedPrimaryBtn}
            >
              <CheckCircle2 size={14} />
              <span>{completedWorkout?.sessionId ? 'View Session Details' : 'View in Plan History'}</span>
            </Link>

            <Link href="/workouts/active" className={styles.completedSecondaryBtn}>
              <Plus size={14} />
              <span>Log Another Workout</span>
            </Link>
          </div>
        </div>
      ) : todayWorkoutExercises.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.customTable}>
            <thead>
              <tr>
                <th style={{ width: '32px', textAlign: 'center' }}>#</th>
                <th style={{ width: 'auto' }}>Exercise</th>
                <th style={{ width: '95px' }}>Sets × Reps</th>
                <th style={{ width: '90px' }}>Last Weight</th>
                <th style={{ width: '110px' }}>Status</th>
                <th style={{ width: '85px', textAlign: 'center' }}>Action</th>
                <th style={{ width: '32px', textAlign: 'center' }}></th>
              </tr>
            </thead>
            <tbody>
              {todayWorkoutExercises.map((row) => (
                <tr key={row.num}>
                  <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontWeight: 600 }} className="tabular-nums">
                    {row.num}
                  </td>
                  <td>
                    <div className={styles.exerciseName}>{row.name}</div>
                    {row.muscle && <div className={styles.activitySub}>{row.muscle}</div>}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }} className="tabular-nums">{row.sets}</td>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: 500 }} className="tabular-nums">{row.weight}</td>
                  <td>
                    <span className={styles.statusPillGray}>
                      <span className={styles.grayDot} />
                      {row.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    <Link href="/workouts/active" className={styles.startBtnOutline}>
                      <Play size={10} fill="currentColor" />
                      <span>Start</span>
                    </Link>
                  </td>
                  <td style={{ textAlign: 'center', position: 'relative' }}>
                    <button
                      type="button"
                      className={styles.moreDotsBtn}
                      aria-label={`More options for ${row.name}`}
                      aria-expanded={openMenuRow === row.num}
                      onClick={() => setOpenMenuRow((prev) => (prev === row.num ? null : row.num))}
                    >
                      <MoreVertical size={14} />
                    </button>
                    {openMenuRow === row.num && (
                      <div className={styles.dropdownMenu}>
                        <Link
                          href="/workouts/active"
                          className={styles.dropdownItem}
                          style={{ display: 'block' }}
                          onClick={() => setOpenMenuRow(null)}
                        >
                          Start Workout
                        </Link>
                        <Link
                          href={`/exercises?search=${encodeURIComponent(row.name)}`}
                          className={styles.dropdownItem}
                          style={{ display: 'block' }}
                          onClick={() => setOpenMenuRow(null)}
                        >
                          Exercise Guide
                        </Link>
                        <button
                          type="button"
                          className={styles.dropdownItem}
                          onClick={() => {
                            setOpenMenuRow(null);
                            onOpenPlanModal();
                          }}
                        >
                          View Plan
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.emptyCardMessage}>
          <Moon size={28} className={styles.emptyIcon} />
          <h4 className={styles.emptyCardTitle}>Rest &amp; Active Recovery Day</h4>
          <p className={styles.emptyCardSub}>
            No lifting scheduled for today. Focus on hydration, hitting your daily step target, and muscle recovery.
          </p>
          <Link
            href="/workouts/active"
            className={styles.completedSecondaryBtn}
            style={{ marginTop: '0.75rem' }}
          >
            <Plus size={14} />
            <span>Log Custom Workout</span>
          </Link>
        </div>
      )}
    </div>
  );
};
