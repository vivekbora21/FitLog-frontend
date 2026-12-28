'use client';

import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Clock,
  Dumbbell,
  Flame,
  Moon,
  Plus,
  Trophy,
} from 'lucide-react';
import { PersonalRecord, WorkoutSession } from '@/lib/types';
import { Badge } from '@/components/ui/Badge';
import styles from '@/app/(app)/workouts/workouts-calendar.module.css';

interface DayWorkoutDetailProps {
  selectedDate: string;
  sessions: WorkoutSession[];
  dayPrs: PersonalRecord[];
  nearestActiveDate: string | null;
  onJumpToDate: (dateStr: string) => void;
  onStartNewWorkout: () => void;
}

function formatFullDate(dateStr: string): string {
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export const DayWorkoutDetail: React.FC<DayWorkoutDetailProps> = ({
  selectedDate,
  sessions,
  dayPrs,
  nearestActiveDate,
  onJumpToDate,
  onStartNewWorkout,
}) => {
  const totalDayVolume = sessions.reduce((s, w) => s + (Number(w.total_volume_kg) || 0), 0);
  const totalDayMins = Math.round(sessions.reduce((s, w) => s + (w.duration_seconds || 0) / 60, 0));
  const totalExercises = sessions.reduce((s, w) => s + (w.exercises?.length || 0), 0);

  return (
    <aside className={styles.detailPanel} aria-label="Selected day workout history">
      <AnimatePresence mode="wait">
        <motion.div
          key={selectedDate}
          initial={{ opacity: 0, y: 14, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.985 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}
        >
          {/* Header */}
          <div className={styles.detailHeader}>
            <div>
              <span className={styles.detailDateKicker}>
                <Calendar size={12} aria-hidden="true" />
                <span>{sessions.length > 0 ? 'Active Training Day' : 'Rest / Inactive Day'}</span>
              </span>
              <h2 className={styles.detailDateTitle}>{formatFullDate(selectedDate)}</h2>
            </div>
            {dayPrs.length > 0 && (
              <Badge variant="amber">
                <Trophy size={11} aria-hidden="true" /> {dayPrs.length} PR{dayPrs.length > 1 ? 's' : ''}
              </Badge>
            )}
          </div>

          {sessions.length > 0 ? (
            <>
              {/* Day Summary Strip */}
              <div className={styles.daySummaryStrip}>
                <div className={styles.summaryPill}>
                  <span className={styles.summaryPillLbl}>Total Volume</span>
                  <span className={`${styles.summaryPillVal} tabular-nums`}>
                    {totalDayVolume >= 10000
                      ? `${(totalDayVolume / 1000).toFixed(1)}t`
                      : `${Math.round(totalDayVolume).toLocaleString()} kg`}
                  </span>
                </div>
                <div className={styles.summaryPill}>
                  <span className={styles.summaryPillLbl}>Duration</span>
                  <span className={`${styles.summaryPillVal} tabular-nums`}>
                    {totalDayMins > 0 ? `${totalDayMins}m` : '—'}
                  </span>
                </div>
                <div className={styles.summaryPill}>
                  <span className={styles.summaryPillLbl}>Exercises</span>
                  <span className={`${styles.summaryPillVal} tabular-nums`}>
                    {totalExercises}
                  </span>
                </div>
              </div>

              {/* Sessions */}
              {sessions.map((session, sIdx) => (
                <motion.div
                  key={session.id}
                  className={styles.sessionBlock}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: sIdx * 0.06, duration: 0.28 }}
                >
                  <div className={styles.sessionBlockHead}>
                    <div>
                      <h3 className={styles.sessionBlockTitle}>{session.title}</h3>
                      <div className={styles.sessionMetaRow}>
                        <span>
                          <Clock size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} aria-hidden="true" />
                          {Math.round((session.duration_seconds || 0) / 60)} min
                        </span>
                        {session.overall_rpe && (
                          <span>
                            <Flame size={12} style={{ verticalAlign: '-1px', marginRight: 2, color: '#EA580C' }} aria-hidden="true" />
                            RPE {session.overall_rpe}/10
                          </span>
                        )}
                        {session.gym_name && <Badge variant="cyan" size="sm">{session.gym_name}</Badge>}
                        {session.assigned_workout && <Badge variant="amber" size="sm">Assigned</Badge>}
                      </div>
                    </div>
                    <strong className="tabular-nums" style={{ fontSize: '0.92rem', color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                      {Math.round(session.total_volume_kg).toLocaleString()} kg
                    </strong>
                  </div>

                  {session.notes && (
                    <p className={styles.notesQuote}>&ldquo;{session.notes}&rdquo;</p>
                  )}

                  {session.exercises && session.exercises.length > 0 && (
                    <div className={styles.exerciseList}>
                      {session.exercises.map((ex, eIdx) => {
                        const exVol = ex.sets.reduce(
                          (acc, st) => acc + (Number(st.weight_kg) || 0) * (Number(st.reps) || 0),
                          0
                        );
                        const isCardio =
                          (ex.primary_muscle || '').toLowerCase() === 'cardio' ||
                          ex.sets.some((st) => Boolean(st.duration_seconds));

                        return (
                          <motion.div
                            key={`${ex.order}-${eIdx}`}
                            className={styles.exerciseCard}
                            initial={{ opacity: 0, x: 8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.05 + eIdx * 0.035, duration: 0.24 }}
                          >
                            <div className={styles.exHead}>
                              <div className={styles.exNameGroup}>
                                <span className={styles.exOrderBadge}>{ex.order}</span>
                                <span className={styles.exName}>{ex.exercise_name}</span>
                              </div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                {ex.primary_muscle && (
                                  <Badge variant="emerald" size="sm">{ex.primary_muscle}</Badge>
                                )}
                                {!isCardio && exVol > 0 && (
                                  <span className="tabular-nums" style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                                    {Math.round(exVol).toLocaleString()} kg
                                  </span>
                                )}
                              </div>
                            </div>

                            <table className={styles.setTable}>
                              <thead>
                                <tr>
                                  <th>Set</th>
                                  <th>{isCardio ? 'Duration' : 'Load × Reps'}</th>
                                  <th>{isCardio ? 'Details' : 'Volume'}</th>
                                  <th>Type</th>
                                </tr>
                              </thead>
                              <tbody>
                                {ex.sets.map((st, stIdx) => {
                                  const vol = Math.round((Number(st.weight_kg) || 0) * (Number(st.reps) || 0));
                                  const typeClass =
                                    st.set_type === 'WARMUP'
                                      ? `${styles.setTypePill} ${styles.setTypeWarmup}`
                                      : st.set_type === 'DROP' || st.set_type === 'FAILURE'
                                        ? `${styles.setTypePill} ${styles.setTypeDrop}`
                                        : styles.setTypePill;
                                  return (
                                    <tr key={stIdx}>
                                      <td className="tabular-nums">#{st.set_number}</td>
                                      <td className="tabular-nums">
                                        {isCardio
                                          ? st.duration_seconds
                                            ? `${Math.round(st.duration_seconds / 60)} min`
                                            : `${st.reps} min`
                                          : `${st.weight_kg} kg × ${st.reps}`}
                                      </td>
                                      <td className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                                        {isCardio
                                          ? [
                                              st.incline_percent != null ? `${st.incline_percent}% inc` : null,
                                              st.speed_kmh ? `${st.speed_kmh} km/h` : null,
                                            ]
                                              .filter(Boolean)
                                              .join(' · ') || '—'
                                          : vol > 0
                                            ? `${vol.toLocaleString()} kg`
                                            : '—'}
                                      </td>
                                      <td>
                                        <span className={typeClass}>
                                          {st.set_type === 'NORMAL' ? 'Work' : st.set_type}
                                        </span>
                                      </td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <button type="button" onClick={onStartNewWorkout} className={styles.calNavBtn}>
                  <Plus size={14} style={{ marginRight: 4 }} aria-hidden="true" />
                  <span>Log Another Session</span>
                </button>
                <Link href="/today" style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  <span>Open Today View</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : (
            <div className={styles.restState}>
              <span className={styles.restIconCircle} aria-hidden="true">
                <Moon size={26} />
              </span>
              <h3 className={styles.restTitle}>Rest &amp; Recovery Day</h3>
              <p className={styles.restSub}>
                No workout logged for this date. Recovery builds strength — or log a session if you trained.
              </p>
              <div className={styles.restActions}>
                <button type="button" onClick={onStartNewWorkout} className={styles.heroPrimaryBtn} style={{ padding: '0.62rem 1.1rem', fontSize: '0.8rem' }}>
                  <Dumbbell size={14} aria-hidden="true" />
                  <span>Log Workout</span>
                </button>
                {nearestActiveDate && (
                  <button type="button" onClick={() => onJumpToDate(nearestActiveDate)} className={styles.calNavBtn}>
                    Jump to {nearestActiveDate}
                  </button>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </aside>
  );
};
