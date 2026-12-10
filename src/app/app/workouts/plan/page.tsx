'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  Dumbbell,
  Flag,
  History,
  Layers,
  LayoutGrid,
  List,
  Moon,
  Pencil,
  Play,
  Repeat2,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import { localDateKey } from '@/lib/date';
import { useDomainEvent } from '@/lib/events';
import { PlanSelectorModal } from '@/components/PlanSelectorModal';
import { ExerciseModal } from '@/components/ExerciseModal';
import { EditDayModal, EditableExercise } from '@/components/EditDayModal';
import { Badge } from '@/components/ui/Badge';
import {
  Exercise,
  ProgressionRecommendation,
  RoutineExerciseSwap,
  ProgramDay,
  WorkoutPlanResponse,
} from '@/lib/types';
import styles from './plan.module.css';

type PlanExercise = {
  id: string;
  exercise: string;
  exercise_name: string;
  primary_muscle: string;
  focus?: string;
  target_sets: number;
  target_reps: string;
  rest_seconds: number;
  target_rpe?: number;
  suggested_weight_kg?: number;
  progression?: ProgressionRecommendation | null;
  notes?: string;
  swap?: RoutineExerciseSwap | null;
};

type DayFilter = 'all' | 'completed' | 'upcoming' | 'missed';

function formatSeconds(seconds?: number | null) {
  if (!seconds || seconds <= 0) return null;
  const mins = Math.floor(seconds / 60);
  const hrs = Math.floor(mins / 60);
  const remainingMins = mins % 60;
  if (hrs > 0) return `${hrs}h ${remainingMins}m`;
  return `${mins}m`;
}

function formatVolume(kg?: number | null) {
  if (!kg || kg <= 0) return null;
  return `${Math.round(kg).toLocaleString()} kg`;
}

function formatShortDate(dateStr?: string | null) {
  if (!dateStr) return null;
  const d = new Date(`${dateStr}T12:00:00`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

type WorkoutPlanPayload = WorkoutPlanResponse;

function plannedLoad(exercise: {
  progression?: ProgressionRecommendation | null;
  suggested_weight_kg?: number | null;
}) {
  return exercise.progression?.recommended_weight_kg ?? exercise.suggested_weight_kg ?? null;
}

function statusTone(day: ProgramDay, currentDay: number) {
  if (day.status === 'COMPLETED') {
    return { icon: <CheckCircle2 size={14} />, color: 'var(--color-primary)', label: 'Completed' };
  }
  if (day.status === 'MISSED') {
    return { icon: <Flag size={14} />, color: 'var(--color-carbs)', label: 'Resume' };
  }
  if (day.is_optional || day.status === 'REST') {
    return { icon: <Moon size={14} />, color: 'var(--color-fat)', label: 'Recovery / Optional' };
  }
  if (day.day_number === currentDay) {
    return { icon: <Play size={14} />, color: 'var(--color-protein)', label: 'Today' };
  }
  return { icon: <Circle size={14} />, color: 'var(--text-muted)', label: 'Upcoming' };
}

export default function WorkoutPlanPage() {
  const [payload, setPayload] = useState<WorkoutPlanPayload | null>(null);
  const [selectedDay, setSelectedDay] = useState(1);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [dayFilter, setDayFilter] = useState<DayFilter>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [swapTarget, setSwapTarget] = useState<{ dayNumber: number; routineExerciseId: string } | null>(null);
  const [swappingId, setSwappingId] = useState<string | null>(null);
  const [isSwapModalOpen, setIsSwapModalOpen] = useState(false);
  const [extensionBusy, setExtensionBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isEditDayModalOpen, setIsEditDayModalOpen] = useState(false);

  const loadPlan = () => {
    api
      .getWorkoutPlan()
      .then((plan) => {
        setPayload(plan);
        const todayStr = localDateKey();
        const completedToday = plan.days?.find(
          (d: ProgramDay) =>
            d.status === 'COMPLETED' &&
            (d.completed_session?.started_at?.startsWith(todayStr) ||
              d.completed_session?.completed_at?.startsWith(todayStr) ||
              d.calendar_date === todayStr)
        );
        const targetDay = completedToday ? completedToday.day_number : plan.program?.current_day || 1;
        setSelectedDay(targetDay);
        setSelectedWeek(Math.max(1, Math.ceil(targetDay / 7)));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPlan();
  }, []);

  useDomainEvent('workout-completed', () => loadPlan());
  useDomainEvent('workout-deleted', () => loadPlan());
  useDomainEvent('plan-updated', () => loadPlan());

  const applyUpdatedDay = (updatedDay: ProgramDay) => {
    setPayload((prev) =>
      prev
        ? {
            ...prev,
            days: prev.days.map((d) => (d.day_number === updatedDay.day_number ? updatedDay : d)),
          }
        : prev
    );
  };

  const runSwap = async (routineExerciseId: string, dayNumber: number, exerciseId: string) => {
    setSwappingId(routineExerciseId);
    setActionError(null);
    try {
      const updatedDay = await api.swapExercise({
        day_number: dayNumber,
        routine_exercise_id: routineExerciseId,
        exercise_id: exerciseId,
      });
      applyUpdatedDay(updatedDay);
    } catch (err) {
      console.error('Failed to swap exercise:', err);
      setActionError('Failed to swap exercise. Please try again.');
    } finally {
      setSwappingId(null);
      setSwapTarget(null);
    }
  };

  const handlePickReplacement = (ex: Exercise) => {
    if (!swapTarget) return;
    runSwap(swapTarget.routineExerciseId, swapTarget.dayNumber, ex.id);
  };

  const handleRevertSwap = (exercise: { id: string; exercise: string }, dayNumber: number) => {
    runSwap(exercise.id, dayNumber, exercise.exercise);
  };

  const handleSelectDay = (dayNum: number) => {
    const clamped = Math.min(Math.max(1, dayNum), Math.max(duration, 1));
    setSelectedDay(clamped);
    setSelectedWeek(Math.max(1, Math.ceil(clamped / 7)));
  };

  const days = useMemo(() => payload?.days || [], [payload]);
  const program = payload?.program;
  const planState = payload?.plan_state;
  const duration = planState?.effective_duration_days || program?.duration_days || 60;
  const currentDay = program?.current_day || 1;
  const day = useMemo(() => days.find((item) => item.day_number === selectedDay), [days, selectedDay]);
  const routine = day?.routine_details;

  const displayExercises = useMemo(() => {
    if (routine?.exercises && routine.exercises.length > 0) {
      return routine.exercises;
    }
    const wp = day?.workout_payload;
    const rawList = Array.isArray(wp) ? wp : (wp as any)?.exercises;
    if (Array.isArray(rawList) && rawList.length > 0) {
      return rawList.map((item: any, idx: number) => ({
        id: item.id || `payload-ex-${idx}`,
        exercise: item.exercise || '',
        exercise_name: item.exercise_name || item.name || `Exercise ${idx + 1}`,
        primary_muscle: item.primary_muscle || '',
        order: idx,
        target_sets: Number(item.sets || item.target_sets || 3),
        target_reps: String(item.reps || item.target_reps || '8-12'),
        rest_seconds: Number(item.rest_seconds || 90),
        target_rpe: item.rpe,
        suggested_weight_kg: item.suggested_weight_kg,
        focus: item.focus || '',
        notes: item.notes || item.progression_rule || '',
        progression: null,
        swap: null,
      })) as PlanExercise[];
    }
    return [];
  }, [routine, day]);

  const completedExercises = useMemo(() => day?.completed_session?.exercises || [], [day]);

  const editableExercises: EditableExercise[] = useMemo(
    () =>
      (displayExercises || []).map((exercise) => ({
        exercise_id: exercise.swap ? exercise.swap.exercise : exercise.exercise,
        exercise_name: exercise.swap ? exercise.swap.exercise_name : exercise.exercise_name,
        primary_muscle: exercise.swap
          ? exercise.swap.primary_muscle ?? undefined
          : exercise.primary_muscle,
        target_sets: exercise.target_sets,
        target_reps: exercise.target_reps,
        rest_seconds: exercise.rest_seconds,
        target_rpe: exercise.target_rpe ?? null,
        suggested_weight_kg: exercise.suggested_weight_kg ?? null,
        focus: exercise.focus || '',
        notes: exercise.notes || '',
      })),
    [displayExercises]
  );

  const completed = days.filter((item) => item.status === 'COMPLETED').length;
  const completedWorkouts = planState?.completed_workout_count ?? completed;
  const progressPercent = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        planState?.calendar_progress_percent ?? (completedWorkouts / Math.max(duration, 1)) * 100
      )
    )
  );
  const selectedTone = day ? statusTone(day, currentDay) : null;

  const completedTodayDay = useMemo(() => {
    const todayStr = localDateKey();
    return days.find(
      (item) =>
        item.status === 'COMPLETED' &&
        (item.completed_session?.started_at?.startsWith(todayStr) ||
          item.completed_session?.completed_at?.startsWith(todayStr) ||
          item.calendar_date === todayStr)
    );
  }, [days]);

  const totalWeeks = Math.max(1, Math.ceil(duration / 7));

  const visibleDays = useMemo(() => {
    let list = days;
    if (dayFilter === 'all') {
      const start = (selectedWeek - 1) * 7 + 1;
      const end = selectedWeek * 7;
      list = days.filter((d) => d.day_number >= start && d.day_number <= end);
    } else if (dayFilter === 'completed') {
      list = days.filter((d) => d.status === 'COMPLETED');
    } else if (dayFilter === 'upcoming') {
      list = days.filter((d) => d.status !== 'COMPLETED' && d.status !== 'MISSED');
    } else if (dayFilter === 'missed') {
      list = days.filter((d) => d.status === 'MISSED');
    }
    return list;
  }, [days, dayFilter, selectedWeek]);

  const milestones = useMemo(() => {
    const arr = [
      1,
      Math.round(duration * 0.25),
      Math.round(duration * 0.5),
      Math.round(duration * 0.75),
      duration,
    ];
    return Array.from(new Set(arr)).sort((a, b) => a - b);
  }, [duration]);

  if (loading) {
    return (
      <div className={styles.container} role="status" aria-label="Loading workout plan">
        <div className="skeleton" style={{ width: '100%', height: 185, borderRadius: 20 }} />
        <div className="skeleton" style={{ width: '100%', height: 140, borderRadius: 16 }} />
        <div className="skeleton" style={{ width: '100%', height: 300, borderRadius: 16 }} />
      </div>
    );
  }

  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - progressPercent / 100);

  return (
    <div className={styles.container}>
      {actionError && (
        <div role="alert" className={styles.errorAlert}>
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className={styles.dismissErrorBtn}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ================= OBSIDIAN PROGRAM COMMAND HERO ================= */}
      <section className={styles.heroBanner}>
        <Image
          src="/images/workout-command-banner.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroBg}
        />
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroInner}>
          <div className={styles.heroLeft}>
            <div className={styles.heroEyebrowRow}>
              <span className={styles.heroModeBadge}>
                {program ? `${program.mode_label || 'Training Plan'} · ${duration} Days` : 'Training Plan'}
              </span>
              {program?.start_weight_kg && program?.target_weight_kg && (
                <span className={styles.heroWeightChip}>
                  Goal: {program.start_weight_kg}kg → {program.target_weight_kg}kg
                </span>
              )}
              <span className={styles.heroDayChip}>
                Viewing Day {selectedDay} of {duration}
              </span>
            </div>

            <h1 className={styles.heroTitle}>{program ? program.name : 'Workout Program Plan'}</h1>
            <p className={styles.heroDesc}>
              {program
                ? 'Program pacing advances smoothly on each completed session—missed calendar days never skip your scheduled overload.'
                : 'Select a goal-based training journey (Cut, Recomp, Lean Bulk, or Strength) to generate your structured schedule.'}
            </p>
          </div>

          <div className={styles.heroRight}>
            {program && (
              <div className={styles.heroRingBox} title={`${progressPercent}% journey complete`}>
                <svg width="82" height="82" viewBox="0 0 82 82" aria-hidden="true">
                  <circle
                    cx="41"
                    cy="41"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="6"
                  />
                  <circle
                    cx="41"
                    cy="41"
                    r={ringRadius}
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${ringCircumference} ${ringCircumference}`}
                    strokeDashoffset={ringOffset}
                    transform="rotate(-90 41 41)"
                  />
                </svg>
                <div className={styles.heroRingText}>
                  <span className={`${styles.heroRingPct} tabular-nums`}>{progressPercent}%</span>
                  <span className={styles.heroRingLbl}>DONE</span>
                </div>
              </div>
            )}

            <div className={styles.heroActions}>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                className={styles.heroSecondaryBtn}
              >
                <SlidersHorizontal size={15} />
                <span>Mode &amp; Plan</span>
              </button>
              <Link href="/app/workouts/plan/history" className={styles.heroSecondaryBtn}>
                <History size={15} />
                <span>History</span>
              </Link>
              {program && day?.status !== 'COMPLETED' && (
                <Link href="/app/workouts/active" className={styles.heroPrimaryBtn}>
                  <Play size={14} fill="#022C22" />
                  <span>{day?.day_number === currentDay ? `Log Day ${day.day_number}` : 'Active Session'}</span>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {!program ? (
        <section className={styles.emptyProgramCard}>
          <Dumbbell size={36} color="var(--color-primary)" />
          <h2 className={styles.emptyTitle}>No Enrolled Training Journey</h2>
          <p className={styles.emptyDesc}>
            Start a structured journey by choosing a goal mode (Cut, Lean Bulk, Focus, Recomp) to
            populate your multi-week training schedule.
          </p>
          <button type="button" onClick={() => setIsModalOpen(true)} className={styles.selectPlanBtn}>
            <SlidersHorizontal size={15} /> Select a Plan Now
          </button>
        </section>
      ) : (
        <>
          {/* ================= WEEK-GROUPED TIMELINE EXPLORER ================= */}
          <section className={styles.timelineCard}>
            <div className={styles.timelineTop}>
              <div>
                <h2 className={styles.timelineHeading}>
                  <CalendarDays size={18} className={styles.timelineIcon} />
                  <span>Program Schedule Timeline</span>
                </h2>
                <p className={styles.timelineSub}>
                  <strong className="tabular-nums">{completedWorkouts}</strong> completed ·{' '}
                  <strong className="tabular-nums">{planState?.missed_workout_count ?? 0}</strong> missed ·{' '}
                  Starts {program.start_date} · Ends {planState?.effective_end_date || program.effective_end_date || '—'}
                </p>
              </div>

              <div className={styles.filterPills}>
                {(
                  [
                    { key: 'all', label: `Week ${selectedWeek}` },
                    { key: 'completed', label: `Completed (${completed})` },
                    { key: 'upcoming', label: 'Upcoming' },
                    { key: 'missed', label: `Missed (${planState?.missed_workout_count ?? 0})` },
                  ] as Array<{ key: DayFilter; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setDayFilter(tab.key)}
                    className={`${styles.filterPill} ${
                      dayFilter === tab.key ? styles.filterPillActive : ''
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Week Tabs (when viewing Week mode) */}
            {dayFilter === 'all' && (
              <div className={styles.weekTabsRow} role="tablist" aria-label="Select program week">
                {Array.from({ length: totalWeeks }).map((_, idx) => {
                  const wk = idx + 1;
                  const startD = idx * 7 + 1;
                  const endD = Math.min(duration, wk * 7);
                  const isCurrentWk = Math.ceil(currentDay / 7) === wk;
                  return (
                    <button
                      key={wk}
                      type="button"
                      role="tab"
                      aria-selected={selectedWeek === wk}
                      onClick={() => setSelectedWeek(wk)}
                      className={`${styles.weekTab} ${
                        selectedWeek === wk ? styles.weekTabActive : ''
                      }`}
                    >
                      <span>Wk {wk}</span>
                      <small className="tabular-nums">
                        D{startD}–{endD}
                      </small>
                      {isCurrentWk && <span className={styles.currentWkDot} title="Current week" />}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Day Tiles Grid */}
            <div className={styles.dayCardsStrip}>
              {visibleDays.length > 0 ? (
                visibleDays.map((item) => {
                  const isSelected = item.day_number === selectedDay;
                  const isToday = item.day_number === currentDay;
                  const isMilestone = milestones.includes(item.day_number);
                  const tone = statusTone(item, currentDay);
                  const dateShort = formatShortDate(item.calendar_date);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedDay(item.day_number)}
                      className={[
                        styles.dayTile,
                        item.status === 'COMPLETED' ? styles.dayTileCompleted : '',
                        item.status === 'MISSED' ? styles.dayTileMissed : '',
                        isToday && item.status !== 'COMPLETED' ? styles.dayTileToday : '',
                        isSelected ? styles.dayTileSelected : '',
                      ].join(' ')}
                    >
                      <div className={styles.dayTileTop}>
                        <span className={`${styles.dayTileNum} tabular-nums`}>
                          Day {item.day_number}
                        </span>
                        <span style={{ color: tone.color, display: 'inline-flex' }}>{tone.icon}</span>
                      </div>
                      <div className={styles.dayTileLabel} title={item.label || ''}>
                        {item.label?.replace(/^Day\s+\d+(?:\s*\(Optional\))?\s*:\s*/i, '') ||
                          (item.is_optional ? 'Optional / Rest' : 'Training Day')}
                      </div>
                      <div className={styles.dayTileFoot}>
                        <span>{dateShort || (isToday ? 'Active' : tone.label)}</span>
                        {isMilestone && <Flag size={11} color="var(--color-carbs)" />}
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className={styles.emptyFilterNote}>
                  No days match the selected filter yet.
                </div>
              )}
            </div>

            {/* Milestones + Extension Row */}
            <div className={styles.timelineFooter}>
              <div className={styles.milestonesWrap}>
                <span className={styles.milestonesLabel}>
                  <Flag size={13} color="var(--color-carbs)" /> Milestones:
                </span>
                {milestones.map((mDay) => (
                  <button
                    key={mDay}
                    type="button"
                    onClick={() => handleSelectDay(mDay)}
                    className={`${styles.milestoneBtn} ${
                      selectedDay === mDay ? styles.milestoneBtnActive : ''
                    } tabular-nums`}
                  >
                    D{mDay}
                  </button>
                ))}
              </div>

              {planState?.near_completion && (
                <span className={styles.nearCompletionPill}>
                  Near cycle completion — review any missed workouts!
                </span>
              )}

              {planState?.extension_eligible && (
                <div className={styles.extensionActions}>
                  <button
                    type="button"
                    className={styles.selectPlanBtn}
                    disabled={extensionBusy}
                    onClick={async () => {
                      setExtensionBusy(true);
                      setActionError(null);
                      try {
                        await api.extendPlan();
                        await loadPlan();
                      } catch (error) {
                        console.error(error);
                        setActionError('Could not extend the plan. Please try again.');
                      } finally {
                        setExtensionBusy(false);
                      }
                    }}
                  >
                    Add {planState.missed_workout_count} make-up day
                    {planState.missed_workout_count === 1 ? '' : 's'}
                  </button>
                  <button
                    type="button"
                    className={styles.dayNavBtn}
                    disabled={extensionBusy}
                    onClick={async () => {
                      setExtensionBusy(true);
                      try {
                        await api.declinePlanExtension();
                        await loadPlan();
                      } catch (error) {
                        console.error(error);
                      } finally {
                        setExtensionBusy(false);
                      }
                    }}
                  >
                    Decline
                  </button>
                </div>
              )}
            </div>
          </section>

          {completedTodayDay && selectedDay !== completedTodayDay.day_number && (
            <div className={styles.completedNoticeBanner}>
              <div className={styles.completedNoticeText}>
                <CheckCircle2 size={18} color="var(--color-primary)" />
                <span>
                  You completed today&apos;s workout (
                  {completedTodayDay.completed_session_title ||
                    completedTodayDay.label ||
                    completedTodayDay.routine_details?.name}
                  )!
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleSelectDay(completedTodayDay.day_number)}
                className={styles.completedNoticeBtn}
              >
                View Today&apos;s Completed Workout (Day {completedTodayDay.day_number})
              </button>
            </div>
          )}

          {/* ================= SELECTED DAY WORKSPACE CARD ================= */}
          <section className={styles.dayCard}>
            <div className={styles.dayNavHeader}>
              <div className={styles.navButtonsRow}>
                <button
                  type="button"
                  onClick={() => handleSelectDay(selectedDay - 1)}
                  disabled={selectedDay <= 1}
                  className={styles.dayNavBtn}
                >
                  <ChevronLeft size={15} /> Prev Day
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectDay(currentDay)}
                  className={`${styles.dayNavBtn} ${
                    selectedDay === currentDay ? styles.dayNavBtnHighlight : ''
                  }`}
                >
                  Today (Day {currentDay})
                </button>
                {completedTodayDay && selectedDay !== completedTodayDay.day_number && (
                  <button
                    type="button"
                    onClick={() => handleSelectDay(completedTodayDay.day_number)}
                    className={styles.dayNavBtn}
                    style={{ borderColor: 'var(--color-primary)', color: 'var(--color-primary)' }}
                  >
                    ✓ Completed Today (D{completedTodayDay.day_number})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleSelectDay(selectedDay + 1)}
                  disabled={selectedDay >= duration}
                  className={styles.dayNavBtn}
                >
                  Next Day <ChevronRight size={15} />
                </button>
              </div>

              {day?.status !== 'COMPLETED' && displayExercises.length > 0 && (
                <div className={styles.viewModeToggle} role="group" aria-label="View layout">
                  <button
                    type="button"
                    onClick={() => setViewMode('cards')}
                    className={`${styles.viewModeBtn} ${
                      viewMode === 'cards' ? styles.viewModeBtnActive : ''
                    }`}
                  >
                    <LayoutGrid size={13} /> Cards
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('table')}
                    className={`${styles.viewModeBtn} ${
                      viewMode === 'table' ? styles.viewModeBtnActive : ''
                    }`}
                  >
                    <List size={13} /> Table
                  </button>
                </div>
              )}
            </div>

            <div className={styles.dayCardHeader}>
              <div>
                <div className={styles.dayMetaPills}>
                  <span
                    className={styles.dayStatusPill}
                    style={{ color: selectedTone?.color || 'var(--text-muted)' }}
                  >
                    {selectedTone?.icon} {selectedTone?.label || 'Unavailable'}
                    {day?.is_optional ? ' · Optional' : ''}
                  </span>
                  {day?.calendar_date && (
                    <span className={styles.dayDateChip}>
                      {formatShortDate(day.calendar_date)}
                    </span>
                  )}
                </div>

                <h2 className={styles.dayTitle}>
                  {day?.status === 'COMPLETED'
                    ? day.completed_session_title ||
                      day.completed_session?.title ||
                      day.label ||
                      routine?.name ||
                      'Workout Session'
                    : day?.label || routine?.name || 'Plan day unavailable'}
                </h2>

                <p className={styles.dayDesc}>
                  {day?.status === 'COMPLETED'
                    ? day.completed_session?.completed_at
                      ? `Session completed on ${new Date(
                          day.completed_session.completed_at
                        ).toLocaleDateString(undefined, {
                          weekday: 'long',
                          month: 'short',
                          day: 'numeric',
                        })}`
                      : routine?.description || 'Training session completed.'
                    : routine?.description || 'This day does not have a routine attached yet.'}
                </p>
              </div>

              <div className={styles.dayCardHeaderActions}>
                {day && day.status !== 'COMPLETED' && (
                  <button
                    type="button"
                    className={styles.editDayBtn}
                    onClick={() => setIsEditDayModalOpen(true)}
                  >
                    <Pencil size={14} /> Edit Day
                  </button>
                )}
                {day?.day_number === currentDay && day?.status !== 'COMPLETED' && (
                  <Link href="/app/workouts/active" className={styles.logWorkoutCta}>
                    <Play size={14} fill="#022C22" />
                    <span>{completedTodayDay ? `Log Day ${day.day_number} Early` : 'Log this workout'}</span>
                  </Link>
                )}
              </div>
            </div>

            {day?.status === 'COMPLETED' ? (
              <>
                <div className={styles.completedHeroCard}>
                  <div className={styles.completedHeroTop}>
                    <div className={styles.completedHeroIcon}>
                      <Check size={20} strokeWidth={3} />
                    </div>
                    <div className={styles.completedHeroTitleCol}>
                      <div className={styles.completedHeroEyebrow}>Workout Completed</div>
                      <h3 className={styles.completedHeroTitle}>
                        {day.completed_session_title ||
                          day.completed_session?.title ||
                          day.label ||
                          routine?.name ||
                          'Workout Session'}
                      </h3>
                    </div>
                    {(day.completed_session_id || day.completed_session?.id) && (
                      <Link href="/app/workouts/plan/history" className={styles.viewSessionLink}>
                        View History →
                      </Link>
                    )}
                  </div>

                  <div className={styles.completedHeroStatsRow}>
                    {(day.completed_duration_seconds || day.completed_session?.duration_seconds) ? (
                      <div className={styles.completedStatPill}>
                        <Clock size={13} />
                        <span className="tabular-nums">
                          {formatSeconds(
                            day.completed_duration_seconds || day.completed_session?.duration_seconds
                          )}
                        </span>
                      </div>
                    ) : null}
                    {(day.completed_volume_kg || day.completed_session?.total_volume_kg) ? (
                      <div className={styles.completedStatPill}>
                        <Layers size={13} />
                        <span className="tabular-nums">
                          {formatVolume(
                            day.completed_volume_kg || day.completed_session?.total_volume_kg
                          )}
                        </span>
                      </div>
                    ) : null}
                    <div className={styles.completedStatPill}>
                      <Dumbbell size={13} />
                      <span className="tabular-nums">
                        {completedExercises.length || day.completed_exercise_count || 0} exercises
                      </span>
                    </div>
                  </div>
                </div>

                {completedExercises.length > 0 ? (
                  <div className={styles.completedExercisesList}>
                    {completedExercises.map((ex, i) => {
                      const sets = ex.sets || [];
                      const maxWeight = Math.max(...sets.map((s) => s.weight_kg || 0), 0);

                      return (
                        <div key={ex.id || i} className={styles.completedExerciseCard}>
                          <div className={styles.completedExerciseHeader}>
                            <div className={styles.completedExerciseTitleCol}>
                              <div className={styles.completedExerciseBadge}>
                                <Check size={12} strokeWidth={3} />
                              </div>
                              <div>
                                <div className={styles.completedExerciseName}>{ex.exercise_name}</div>
                                {ex.primary_muscle && (
                                  <div className={styles.completedExerciseMuscle}>{ex.primary_muscle}</div>
                                )}
                              </div>
                            </div>
                            <div className={`${styles.completedSummaryBadge} tabular-nums`}>
                              {sets.length} {sets.length === 1 ? 'set' : 'sets'}
                              {maxWeight > 0 ? ` · ${maxWeight} kg top` : ''}
                            </div>
                          </div>

                          {sets.length > 0 && (
                            <div className={styles.completedSetsWrap}>
                              {sets.map((s, sIdx) => {
                                const loadText =
                                  s.weight_kg > 0
                                    ? `${s.weight_kg} kg`
                                    : s.duration_seconds
                                    ? formatSeconds(s.duration_seconds)
                                    : 'BW';
                                const repsText =
                                  s.reps > 0
                                    ? `${s.reps}`
                                    : s.distance_km
                                    ? `${s.distance_km} km`
                                    : '✓';

                                return (
                                  <div key={s.id || sIdx} className={`${styles.setChip} tabular-nums`}>
                                    <span className={styles.setChipNum}>#{s.set_number || sIdx + 1}</span>
                                    <strong>{loadText}</strong> × {repsText}
                                    {s.rpe != null ? (
                                      <span className={styles.setChipRpe}>@{s.rpe}</span>
                                    ) : null}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className={styles.noExercisesTd}>
                    No exercises were recorded for this completed session.
                  </div>
                )}
              </>
            ) : displayExercises.length === 0 ? (
              <div className={styles.restEmptyState}>
                <Moon size={30} color="var(--color-protein)" />
                <h3>Rest &amp; Recovery Day</h3>
                <p>
                  No structured lifting movements prescribed for Day {selectedDay}. Stay hydrated,
                  hit your protein target, or use <strong>Edit Day</strong> to customize movements.
                </p>
              </div>
            ) : viewMode === 'cards' ? (
              <div className={styles.exerciseCardsGrid}>
                {displayExercises.map((exercise, idx) => {
                  const load = plannedLoad(exercise);
                  const displayName = exercise.swap ? exercise.swap.exercise_name : exercise.exercise_name;
                  const displayMuscle = exercise.swap
                    ? exercise.swap.primary_muscle
                    : exercise.focus || exercise.primary_muscle;

                  return (
                    <div key={exercise.id} className={styles.rxCard}>
                      <div className={styles.rxCardTop}>
                        <div className={styles.rxTitleRow}>
                          <span className={styles.rxIndex}>{idx + 1}</span>
                          <div>
                            <div className={styles.rxNameRow}>
                              <h3 className={styles.rxTitle}>{displayName}</h3>
                              {exercise.swap && <Badge variant="amber" size="sm">Swapped</Badge>}
                            </div>
                            <span className={styles.rxMuscle}>
                              {displayMuscle}
                              {exercise.swap ? ` · recommended: ${exercise.exercise_name}` : ''}
                            </span>
                          </div>
                        </div>

                        <div className={styles.swapActions}>
                          <button
                            type="button"
                            className={styles.swapBtn}
                            disabled={swappingId === exercise.id}
                            onClick={() => {
                              setSwapTarget({ dayNumber: selectedDay, routineExerciseId: exercise.id });
                              setIsSwapModalOpen(true);
                            }}
                          >
                            <Repeat2 size={13} /> Swap
                          </button>
                          {exercise.swap && (
                            <button
                              type="button"
                              className={styles.swapBtn}
                              disabled={swappingId === exercise.id}
                              onClick={() => handleRevertSwap(exercise, selectedDay)}
                            >
                              <RotateCcw size={13} /> Revert
                            </button>
                          )}
                        </div>
                      </div>

                      <div className={styles.rxStatsGrid}>
                        <div className={styles.rxStatBox}>
                          <span className={styles.rxStatLbl}>SETS</span>
                          <strong className="tabular-nums">{exercise.target_sets}</strong>
                        </div>
                        <div className={styles.rxStatBox}>
                          <span className={styles.rxStatLbl}>REPS</span>
                          <strong className="tabular-nums">{exercise.target_reps}</strong>
                        </div>
                        <div className={styles.rxStatBox}>
                          <span className={styles.rxStatLbl}>REST</span>
                          <strong className="tabular-nums">{exercise.rest_seconds}s</strong>
                        </div>
                        <div className={styles.rxStatBox}>
                          <span className={styles.rxStatLbl}>RPE</span>
                          <strong className="tabular-nums">{exercise.target_rpe || 8}</strong>
                        </div>
                        <div className={`${styles.rxStatBox} ${styles.rxStatBoxHighlight}`}>
                          <span className={styles.rxStatLbl}>LOAD</span>
                          <strong className="tabular-nums">{load ? `${load} kg` : '—'}</strong>
                        </div>
                      </div>

                      {(exercise.notes || exercise.progression?.note) && (
                        <p className={styles.rxNotes}>
                          {exercise.progression?.note || exercise.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.exerciseTable}>
                  <thead>
                    <tr>
                      <th className={styles.exerciseTh}>Exercise / focus</th>
                      <th className={styles.exerciseTh}>Sets</th>
                      <th className={styles.exerciseTh}>Target reps</th>
                      <th className={styles.exerciseTh}>Rest</th>
                      <th className={styles.exerciseTh}>RPE</th>
                      <th className={styles.exerciseTh}>Suggested load</th>
                      <th className={styles.exerciseTh}>Coaching note</th>
                      <th className={styles.exerciseTh}>Swap</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayExercises.map((exercise) => (
                      <tr key={exercise.id} className={styles.exerciseTr}>
                        <td className={styles.exerciseTd}>
                          <div className={styles.exerciseNameRow}>
                            <strong>{exercise.swap ? exercise.swap.exercise_name : exercise.exercise_name}</strong>
                            {exercise.swap && <Badge variant="amber" size="sm">Swapped</Badge>}
                          </div>
                          <small className={styles.exerciseTdSecondary}>
                            {exercise.swap ? exercise.swap.primary_muscle : exercise.focus || exercise.primary_muscle}
                            {exercise.swap && <> &middot; recommended: {exercise.exercise_name}</>}
                          </small>
                        </td>
                        <td className={`${styles.exerciseTd} tabular-nums`}>{exercise.target_sets}</td>
                        <td className={`${styles.exerciseTd} tabular-nums`}>{exercise.target_reps}</td>
                        <td className={`${styles.exerciseTd} tabular-nums`}>{exercise.rest_seconds}s</td>
                        <td className={`${styles.exerciseTd} tabular-nums`}>{exercise.target_rpe || 8}</td>
                        <td className={`${styles.exerciseTd} tabular-nums`} title={exercise.progression?.note}>
                          {plannedLoad(exercise) ? `${plannedLoad(exercise)} kg` : '--'}
                        </td>
                        <td className={`${styles.exerciseTd} ${styles.exerciseTdSecondary}`}>
                          {exercise.notes || '--'}
                        </td>
                        <td className={styles.exerciseTd}>
                          <div className={styles.swapActions}>
                            <button
                              type="button"
                              className={styles.swapBtn}
                              disabled={swappingId === exercise.id}
                              onClick={() => {
                                setSwapTarget({ dayNumber: selectedDay, routineExerciseId: exercise.id });
                                setIsSwapModalOpen(true);
                              }}
                            >
                              <Repeat2 size={13} /> Swap
                            </button>
                            {exercise.swap && (
                              <button
                                type="button"
                                className={styles.swapBtn}
                                disabled={swappingId === exercise.id}
                                onClick={() => handleRevertSwap(exercise, selectedDay)}
                              >
                                <RotateCcw size={13} /> Revert
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <PlanSelectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => loadPlan()}
        initialWeight={program?.start_weight_kg || 75.0}
      />

      <ExerciseModal
        isOpen={isSwapModalOpen}
        onClose={() => {
          setIsSwapModalOpen(false);
          setSwapTarget(null);
        }}
        onSelectExercise={handlePickReplacement}
      />

      {day && (
        <EditDayModal
          isOpen={isEditDayModalOpen}
          onClose={() => setIsEditDayModalOpen(false)}
          dayNumber={day.day_number}
          dayLabel={day.label}
          initialExercises={editableExercises}
          onSaved={loadPlan}
        />
      )}
    </div>
  );
}
