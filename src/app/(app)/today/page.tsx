'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RotateCcw } from 'lucide-react';
import { api, type TodayWorkoutResponse } from '@/lib/api';
import { localDateKey } from '@/lib/date';
import { useDomainEvent } from '@/lib/events';
import { createIdempotencyKey } from '@/lib/id';
import { useAuth } from '@/lib/authContext';
import type {
  JourneyPacingData,
  NutritionDayResponse,
  ProgramDay,
  RecentFood,
  WorkoutPlanResponse,
} from '@/lib/types';
import { LogFoodModal } from '@/components/nutrition/LogFoodModal';
import { QuickCheckInModal } from '@/components/QuickCheckInModal';
import { TodayHero } from '@/components/today/TodayHero';
import { TodayWeekStrip } from '@/components/today/TodayWeekStrip';
import { TodayStatsRow } from '@/components/today/TodayStatsRow';
import { TodayWorkoutCard, type TodayExerciseItem } from '@/components/today/TodayWorkoutCard';
import { TodayNutritionCard } from '@/components/today/TodayNutritionCard';
import { TodayRecoveryCard } from '@/components/today/TodayRecoveryCard';
import { TodayChecklistCard, type ChecklistKey } from '@/components/today/TodayChecklistCard';
import { TodayModals } from '@/components/today/TodayModals';
import styles from './today.module.css';

interface RoutineExerciseRaw {
  id?: string;
  target_sets?: number;
  suggested_weight_kg?: number | null;
  target_reps?: string;
  exercise_name?: string;
  notes?: string;
  primary_muscle?: string;
  progression?: {
    note?: string;
    action?: string;
    recommended_weight_kg?: number | null;
  } | null;
  exercise?:
    | string
    | {
        id?: string;
        name?: string;
        primary_muscle?: { name?: string };
        instructions?: string;
      };
}

interface CompletedExerciseRaw {
  id?: string;
  exercise_name?: string;
  primary_muscle?: string;
  notes?: string;
  exercise?:
    | string
    | {
        id?: string;
        name?: string;
        primary_muscle?: { name?: string };
        instructions?: string;
      };
  sets?: Array<{
    id?: string;
    set_number: number;
    weight_kg: number | string;
    reps: number;
    completed?: boolean;
    is_completed?: boolean;
  }>;
}

interface WorkoutPayloadRaw {
  id?: string;
  sets?: number;
  target_sets?: number;
  suggested_weight_kg?: number | null;
  reps?: string;
  target_reps?: string;
  primary_muscle?: string;
  exercise_name?: string;
  name?: string;
  notes?: string;
  progression_rule?: string;
}

function parseLocalNoon(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

function formatHumanDate(dateStr: string): string {
  try {
    return parseLocalNoon(dateStr).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function TodayContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const urlDate = searchParams.get('date');
  const userName = user?.first_name || (user?.full_name ? user.full_name.split(' ')[0] : user?.username || 'Athlete');

  const todayStr = useMemo(() => localDateKey(), []);
  const targetDateStr = urlDate || todayStr;
  const isPastDate = targetDateStr < todayStr;
  const isViewingDifferentDate = targetDateStr !== todayStr;

  const [journeyData, setJourneyData] = useState<JourneyPacingData | null>(null);
  const [todaysWorkout, setTodaysWorkout] = useState<TodayWorkoutResponse | null>(null);
  const [nutritionData, setNutritionData] = useState<NutritionDayResponse | null>(null);
  const [recentFoods, setRecentFoods] = useState<RecentFood[]>([]);
  const [planData, setPlanData] = useState<WorkoutPlanResponse | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedForDate, setLoadedForDate] = useState<string | null>(null);
  const isDataFresh = loadedForDate === targetDateStr;

  useDomainEvent('workout-completed', () => setReloadKey((k) => k + 1));
  useDomainEvent('workout-deleted', () => setReloadKey((k) => k + 1));
  useDomainEvent('nutrition-updated', () => setReloadKey((k) => k + 1));
  useDomainEvent('measurement-updated', () => setReloadKey((k) => k + 1));
  useDomainEvent('plan-updated', () => setReloadKey((k) => k + 1));
  useDomainEvent('daily-log-updated', () => setReloadKey((k) => k + 1));

  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<TodayExerciseItem | null>(null);
  const [isLogFoodOpen, setIsLogFoodOpen] = useState(false);
  const [selectedMealType, setSelectedMealType] = useState<'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK'>('DINNER');
  const [isLogWaterOpen, setIsLogWaterOpen] = useState(false);
  const [isAddNoteOpen, setIsAddNoteOpen] = useState(false);
  const [waterCustomMl, setWaterCustomMl] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [steps, setSteps] = useState<number | null>(null);
  const [sleepHours, setSleepHours] = useState<number | null>(null);
  const [sleepQuality, setSleepQuality] = useState<number | null>(null);
  const [energyLevel, setEnergyLevel] = useState<number | null>(null);

  const [checklistOverrides, setChecklistOverrides] = useState<Record<string, Record<string, boolean>>>({});
  const dateOverrides = useMemo(
    () => checklistOverrides[targetDateStr] || {},
    [checklistOverrides, targetDateStr],
  );

  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        const [journeyRes, workoutRes, nutritionRes, dailyRes, planRes, recentRes] = await Promise.all([
          api.getJourneyPacingStatus().catch(() => null),
          api.getTodaysWorkout(isViewingDifferentDate ? targetDateStr : undefined).catch(() => null),
          api.getNutrition(targetDateStr).catch(() => null),
          api.getDailyLogForDate(targetDateStr).catch(() => null),
          api.getWorkoutPlan().catch(() => null),
          api.getRecentFoods().catch(() => []),
        ]);

        if (!isMounted) return;
        if (journeyRes) setJourneyData(journeyRes);
        if (workoutRes) setTodaysWorkout(workoutRes);
        if (nutritionRes) setNutritionData(nutritionRes);
        if (planRes) setPlanData(planRes);
        setRecentFoods(recentRes);
        setNoteContent(dailyRes?.recovery_notes ?? '');
        setSteps(dailyRes?.steps ?? null);
        setSleepHours(dailyRes?.sleep_hours ?? null);
        setSleepQuality(dailyRes?.sleep_quality ?? null);
        setEnergyLevel(dailyRes?.energy_level ?? null);
        setLoadedForDate(targetDateStr);
      } catch (err) {
        console.error('Failed to load day data:', err);
      }
    }

    fetchData();
    return () => {
      isMounted = false;
    };
  }, [targetDateStr, isViewingDifferentDate, reloadKey]);

  const todayRaw = todaysWorkout?.today || null;
  const programMeta = todaysWorkout?.program || null;

  const currentDay = todayRaw?.day_number || journeyData?.current_day || 1;
  const totalDays = programMeta?.duration_days || journeyData?.duration_days || 60;
  const progressPct = totalDays > 0 ? Math.min(100, Math.round((currentDay / totalDays) * 100)) : 0;

  const dayStatus = (todayRaw?.status || 'UPCOMING').toUpperCase();
  const completedSession = todayRaw?.completed_session || null;
  const hasCompletedSession = Boolean(todayRaw?.completed_session_id || completedSession);
  const isWorkoutCompleted = dayStatus === 'COMPLETED' || hasCompletedSession;

  const programStartDate = programMeta?.start_date;
  const isPreStart = Boolean(
    todaysWorkout?.is_pre_start ||
      (programStartDate && programStartDate > (targetDateStr || localDateKey())),
  );
  const daysUntilStart = todaysWorkout?.days_until_start ?? 0;

  const isRestDay = useMemo(() => {
    if (isPreStart) return false;
    if (dayStatus === 'REST') return true;
    const label = (todayRaw?.label || '').toLowerCase();
    if (label.includes('rest') || label.includes('recovery')) return true;
    return false;
  }, [isPreStart, dayStatus, todayRaw]);

  const workoutTitle = useMemo(() => {
    if (isPreStart) {
      return `Plan Starts in ${daysUntilStart} Day${daysUntilStart === 1 ? '' : 's'}`;
    }
    if (todayRaw?.completed_session_title) return todayRaw.completed_session_title;
    if (completedSession?.title) return completedSession.title;
    if (todayRaw?.label) return todayRaw.label;
    if (todayRaw?.routine_details?.name) return todayRaw.routine_details.name;
    if (isRestDay) return 'Rest & Active Recovery';
    return `Day ${currentDay} Workout`;
  }, [isPreStart, daysUntilStart, todayRaw, completedSession, isRestDay, currentDay]);

  const exercises: TodayExerciseItem[] = useMemo(() => {
    const csExercises = (completedSession?.exercises as unknown as CompletedExerciseRaw[] | undefined) || [];
    if (csExercises.length > 0) {
      return csExercises.map((ex, idx) => {
        const sets = ex.sets || [];
        const completedSets = sets.filter((s) => s.completed !== false && s.is_completed !== false);
        const weight = sets[0]?.weight_kg ? `${Number(sets[0].weight_kg)} kg` : null;
        const repsSummary = sets.map((s) => s.reps).filter(Boolean).join('/');

        let detailsStr = `${completedSets.length || sets.length} sets`;
        if (weight) detailsStr += ` • ${weight}`;
        if (repsSummary) detailsStr += ` • ${repsSummary} reps`;

        const exObj = typeof ex.exercise === 'object' ? ex.exercise : undefined;
        return {
          id: ex.id || String(idx),
          num: idx + 1,
          name: ex.exercise_name || exObj?.name || `Exercise ${idx + 1}`,
          details: detailsStr,
          completed: true,
          muscle: exObj?.primary_muscle?.name || ex.primary_muscle || 'Full Body',
          notes: ex.notes || exObj?.instructions || 'Performed as prescribed.',
          setsData: sets.map((s) => ({
            set_number: s.set_number,
            weight_kg: Number(s.weight_kg) || 0,
            reps: s.reps || 0,
            completed: s.completed !== false && s.is_completed !== false,
          })),
        };
      });
    }

    const routineExercises = todayRaw?.routine_details?.exercises as unknown as RoutineExerciseRaw[] | undefined;
    if (routineExercises && routineExercises.length > 0) {
      return routineExercises.map((item, idx) => {
        const exObj = typeof item.exercise === 'object' ? item.exercise : undefined;
        const targetSets = item.target_sets || 3;
        const weightStr = item.suggested_weight_kg ? `${item.suggested_weight_kg} kg • ` : '';
        const repsStr = item.target_reps || '10-12 reps';
        return {
          id: exObj?.id || item.id || String(idx),
          num: idx + 1,
          name: item.exercise_name || exObj?.name || `Exercise ${idx + 1}`,
          details: `${targetSets} sets • ${weightStr}${repsStr}`,
          completed: isWorkoutCompleted,
          muscle: item.primary_muscle || exObj?.primary_muscle?.name || 'Strength',
          notes:
            item.notes ||
            item.progression?.note ||
            exObj?.instructions ||
            'Focus on controlled tempo and clean execution.',
        };
      });
    }

    const wp = todayRaw?.workout_payload as
      | WorkoutPayloadRaw[]
      | { exercises?: WorkoutPayloadRaw[] }
      | null
      | undefined;
    const rawPayloadList = Array.isArray(wp) ? wp : wp?.exercises;
    if (Array.isArray(rawPayloadList) && rawPayloadList.length > 0) {
      return rawPayloadList.map((item, idx) => {
        const targetSets = item.sets || item.target_sets || 3;
        const weightStr = item.suggested_weight_kg ? `${item.suggested_weight_kg} kg • ` : '';
        const repsStr = item.reps || item.target_reps || '8-12 reps';
        return {
          id: item.id || String(idx),
          num: idx + 1,
          name: item.exercise_name || item.name || `Exercise ${idx + 1}`,
          details: `${targetSets} sets • ${weightStr}${repsStr}`,
          completed: isWorkoutCompleted,
          muscle: item.primary_muscle || 'Strength',
          notes: item.notes || item.progression_rule || 'Focus on controlled tempo and clean execution.',
        };
      });
    }

    return [];
  }, [completedSession, todayRaw, isWorkoutCompleted]);

  const durationSec = todayRaw?.completed_duration_seconds || completedSession?.duration_seconds || 0;
  const durationMin = durationSec > 0 ? Math.round(durationSec / 60) : 0;
  const totalVolumeKg = todayRaw?.completed_volume_kg || completedSession?.total_volume_kg || 0;

  const totalSetsCount = useMemo(() => {
    if (exercises.length === 0) return 0;
    return exercises.reduce((acc, ex) => {
      if (ex.setsData && ex.setsData.length > 0) return acc + ex.setsData.length;
      const match = ex.details.match(/^(\d+)\s+sets/i);
      return acc + (match ? parseInt(match[1], 10) : 3);
    }, 0);
  }, [exercises]);

  const estimatedCaloriesBurned = useMemo(() => {
    if (completedSession?.total_calories) return Number(completedSession.total_calories);
    if (durationMin > 0) return Math.round(durationMin * 6.5);
    return 0;
  }, [completedSession, durationMin]);

  const day = nutritionData?.day;
  const targets = nutritionData?.targets;

  const calConsumed = day?.total_calories != null ? Math.round(day.total_calories) : 0;
  const calTarget = targets?.daily_calories != null ? Math.round(targets.daily_calories) : 2160;
  const calLeft = Math.max(0, calTarget - calConsumed);
  const calPct = calTarget > 0 ? Math.min(100, Math.round((calConsumed / calTarget) * 100)) : 0;

  const proConsumed = day?.total_protein != null ? Math.round(day.total_protein) : 0;
  const proTarget = targets?.protein_g != null ? Math.round(targets.protein_g) : 165;
  const proPct = proTarget > 0 ? Math.min(100, Math.round((proConsumed / proTarget) * 100)) : 0;

  const carbConsumed = day?.total_carbs != null ? Math.round(day.total_carbs) : 0;
  const carbTarget = targets?.carbs_g != null ? Math.round(targets.carbs_g) : 264;
  const carbPct = carbTarget > 0 ? Math.min(100, Math.round((carbConsumed / carbTarget) * 100)) : 0;

  const fatConsumed = day?.total_fat != null ? Math.round(day.total_fat) : 0;
  const fatTarget = targets?.fat_g != null ? Math.round(targets.fat_g) : 43;
  const fatPct = fatTarget > 0 ? Math.min(100, Math.round((fatConsumed / fatTarget) * 100)) : 0;

  const mealsMap = useMemo(() => {
    const map: Record<string, { calories: number; logged: boolean; count: number }> = {
      BREAKFAST: { calories: 0, logged: false, count: 0 },
      LUNCH: { calories: 0, logged: false, count: 0 },
      DINNER: { calories: 0, logged: false, count: 0 },
      SNACK: { calories: 0, logged: false, count: 0 },
    };

    if (day?.meals && Array.isArray(day.meals)) {
      day.meals.forEach((m) => {
        const type = (m.meal_type || 'SNACK').toUpperCase();
        if (map[type]) {
          map[type].calories += Math.round(Number(m.calories) || 0);
          map[type].logged = true;
          map[type].count += 1;
        }
      });
    }
    return map;
  }, [day]);

  const checklist: Record<ChecklistKey, boolean> = useMemo(() => {
    const hasWaterGoal = (day?.water_consumed_ml ?? 0) >= (targets?.water_ml ?? 3500);
    return {
      breakfast: dateOverrides.breakfast ?? mealsMap.BREAKFAST.logged,
      lunch: dateOverrides.lunch ?? mealsMap.LUNCH.logged,
      dinner: dateOverrides.dinner ?? mealsMap.DINNER.logged,
      snacks: dateOverrides.snacks ?? mealsMap.SNACK.logged,
      water: dateOverrides.water ?? hasWaterGoal,
      workout: dateOverrides.workout ?? isWorkoutCompleted,
    };
  }, [dateOverrides, mealsMap, day, targets, isWorkoutCompleted]);

  const completedChecklistCount = useMemo(
    () => Object.values(checklist).filter(Boolean).length,
    [checklist],
  );
  const checklistPct = Math.round((completedChecklistCount / 6) * 100);

  const toggleChecklist = (key: ChecklistKey) => {
    setChecklistOverrides((prev) => ({
      ...prev,
      [targetDateStr]: {
        ...(prev[targetDateStr] || {}),
        [key]: !checklist[key],
      },
    }));
  };

  const planDaysMap = useMemo(() => {
    const map: Record<string, ProgramDay> = {};
    if (planData?.days) {
      planData.days.forEach((d) => {
        if (d.calendar_date) map[d.calendar_date] = d;
      });
    }
    return map;
  }, [planData]);

  const { weekDays, weekNumber, formattedWeekRange, currentMondayIso } = useMemo(() => {
    const targetD = parseLocalNoon(targetDateStr);
    const diffToMonday = (targetD.getDay() + 6) % 7;
    const monday = new Date(targetD);
    monday.setDate(targetD.getDate() - diffToMonday);

    const days = Array.from({ length: 7 }, (_, i) => {
      const cur = new Date(monday);
      cur.setDate(monday.getDate() + i);
      return {
        date: localDateKey(cur),
        dayOfMonth: cur.getDate(),
        dayName: cur.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      };
    });

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const startMonth = monday.toLocaleDateString('en-US', { month: 'short' });
    const endMonth = sunday.toLocaleDateString('en-US', { month: 'short' });
    const rangeStr =
      startMonth === endMonth
        ? `${startMonth} ${monday.getDate()} – ${sunday.getDate()}`
        : `${startMonth} ${monday.getDate()} – ${endMonth} ${sunday.getDate()}`;

    const pStart = parseLocalNoon(programMeta?.start_date || targetDateStr);
    const diffDays = Math.floor((monday.getTime() - pStart.getTime()) / (1000 * 60 * 60 * 24));
    const weekNum = Math.max(1, Math.floor(diffDays / 7) + 1);

    return {
      weekDays: days,
      weekNumber: weekNum,
      formattedWeekRange: rangeStr,
      currentMondayIso: localDateKey(monday),
    };
  }, [targetDateStr, programMeta]);

  const shiftWeek = (deltaDays: number) => {
    const mon = parseLocalNoon(currentMondayIso);
    mon.setDate(mon.getDate() + deltaDays);
    router.push(`/today?date=${localDateKey(mon)}`);
  };

  const handleAddWater = async (amountMl: number) => {
    try {
      const currentWater = day?.water_consumed_ml || 0;
      await api.updateWater(targetDateStr, currentWater + amountMl, createIdempotencyKey());
      setIsLogWaterOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      console.error('Failed to update water:', err);
    }
  };

  const handleSaveNote = async () => {
    try {
      await api.logDaily({ date: targetDateStr, recovery_notes: noteContent });
      setIsAddNoteOpen(false);
      setReloadKey((k) => k + 1);
    } catch (err) {
      console.error('Failed to save daily note:', err);
    }
  };

  return (
    <div className={styles.container}>
      {isViewingDifferentDate && (
        <aside className={styles.pastDayBanner} aria-label="Past Day Log Navigation">
          <div className={styles.pastDayBannerLeft}>
            <span className={styles.pastDayTag}>
              {isPastDate ? 'Historical Log' : 'Future Scheduled'}
            </span>
            <span>
              Viewing log for <strong>{formatHumanDate(targetDateStr)}</strong>
              {todayRaw?.label ? ` — ${todayRaw.label}` : ` (Day ${currentDay})`}
            </span>
          </div>
          <button type="button" onClick={() => router.push('/today')} className={styles.returnTodayBtn}>
            <span>Return to Today</span>
            <RotateCcw size={14} />
          </button>
        </aside>
      )}

      {!isDataFresh ? (
        <TodaySkeleton />
      ) : (
        <>
          <TodayHero
            userName={userName}
            isViewingDifferentDate={isViewingDifferentDate}
            formattedTargetDate={formatHumanDate(targetDateStr)}
            currentDay={currentDay}
            totalDays={totalDays}
            progressPct={progressPct}
            isPreStart={isPreStart}
            isRestDay={isRestDay}
            isWorkoutCompleted={isWorkoutCompleted}
            daysUntilStart={daysUntilStart}
            programStartDate={programStartDate}
            calLeft={calLeft}
            proConsumed={proConsumed}
            carbConsumed={carbConsumed}
            fatConsumed={fatConsumed}
          />

          <TodayWeekStrip
            weekNumber={weekNumber}
            formattedWeekRange={formattedWeekRange}
            weekDays={weekDays}
            planDaysMap={planDaysMap}
            targetDateStr={targetDateStr}
            todayStr={todayStr}
            isViewingDifferentDate={isViewingDifferentDate}
            onPrevWeek={() => shiftWeek(-7)}
            onNextWeek={() => shiftWeek(7)}
            onJumpToday={() => router.push('/today')}
            onSelectDate={(date) => router.push(`/today?date=${date}`)}
          />

          <TodayStatsRow
            proConsumed={proConsumed}
            proTarget={proTarget}
            proPct={proPct}
            carbConsumed={carbConsumed}
            carbTarget={carbTarget}
            carbPct={carbPct}
            fatConsumed={fatConsumed}
            fatTarget={fatTarget}
            fatPct={fatPct}
          />

          <section className={styles.mainGrid}>
            <TodayWorkoutCard
              heading={isViewingDifferentDate ? `${formatHumanDate(targetDateStr)} Workout` : "Today's Workout"}
              workoutTitle={workoutTitle}
              isPreStart={isPreStart}
              programStartDate={programStartDate}
              daysUntilStart={daysUntilStart}
              isWorkoutCompleted={isWorkoutCompleted}
              isRestDay={isRestDay}
              exercises={exercises}
              durationMin={durationMin}
              totalSetsCount={totalSetsCount}
              totalVolumeKg={totalVolumeKg}
              estimatedCaloriesBurned={estimatedCaloriesBurned}
              waterTargetMl={targets?.water_ml || 3500}
              onOpenSummary={() => setIsSummaryModalOpen(true)}
              onStartSession={() => router.push('/workouts/active')}
              onSelectExercise={setSelectedExercise}
            />

            <div className={styles.rightColumn}>
              <TodayNutritionCard
                calLeft={calLeft}
                calPct={calPct}
                proConsumed={proConsumed}
                proTarget={proTarget}
                proPct={proPct}
                carbConsumed={carbConsumed}
                carbTarget={carbTarget}
                carbPct={carbPct}
                fatConsumed={fatConsumed}
                fatTarget={fatTarget}
                fatPct={fatPct}
                mealsMap={mealsMap}
                isViewingDifferentDate={isViewingDifferentDate}
                onSelectMealType={(type) => {
                  setSelectedMealType(type);
                  setIsLogFoodOpen(true);
                }}
              />

              <TodayRecoveryCard
                steps={steps}
                sleepHours={sleepHours}
                sleepQuality={sleepQuality}
                energyLevel={energyLevel}
                waterConsumedMl={day?.water_consumed_ml || 0}
                isReadOnly={isViewingDifferentDate}
                onLogCheckIn={() => setIsCheckInOpen(true)}
              />

              <TodayChecklistCard
                checklist={checklist}
                completedCount={completedChecklistCount}
                checklistPct={checklistPct}
                waterTargetMl={targets?.water_ml || 3500}
                onToggleItem={toggleChecklist}
                onLogFood={() => {
                  setSelectedMealType('LUNCH');
                  setIsLogFoodOpen(true);
                }}
                onLogWorkout={() => router.push('/workouts/active')}
                onLogWater={() => setIsLogWaterOpen(true)}
                onAddNote={() => setIsAddNoteOpen(true)}
              />
            </div>
          </section>
        </>
      )}

      <LogFoodModal
        isOpen={isLogFoodOpen}
        onClose={() => setIsLogFoodOpen(false)}
        mealType={selectedMealType}
        setMealType={setSelectedMealType}
        recentFoods={recentFoods}
        targetDate={targetDateStr}
        onMealAdded={() => setReloadKey((k) => k + 1)}
      />

      <TodayModals
        workoutTitle={workoutTitle}
        durationMin={durationMin}
        totalSetsCount={totalSetsCount}
        totalVolumeKg={totalVolumeKg}
        estimatedCaloriesBurned={estimatedCaloriesBurned}
        exercises={exercises}
        isSummaryModalOpen={isSummaryModalOpen}
        onCloseSummary={() => setIsSummaryModalOpen(false)}
        onStartNewWorkout={() => {
          setIsSummaryModalOpen(false);
          router.push('/workouts/active');
        }}
        selectedExercise={selectedExercise}
        onCloseExercise={() => setSelectedExercise(null)}
        isLogWaterOpen={isLogWaterOpen}
        onCloseWater={() => setIsLogWaterOpen(false)}
        waterConsumedMl={day?.water_consumed_ml || 0}
        waterTargetMl={targets?.water_ml || 3500}
        waterCustomMl={waterCustomMl}
        setWaterCustomMl={setWaterCustomMl}
        onAddWater={handleAddWater}
        isAddNoteOpen={isAddNoteOpen}
        onCloseNote={() => setIsAddNoteOpen(false)}
        formattedDate={formatHumanDate(targetDateStr)}
        noteContent={noteContent}
        setNoteContent={setNoteContent}
        onSaveNote={handleSaveNote}
      />

      <QuickCheckInModal
        isOpen={isCheckInOpen && !isViewingDifferentDate}
        onClose={() => setIsCheckInOpen(false)}
        onSuccess={() => setReloadKey((k) => k + 1)}
        initialWaterMl={day?.water_consumed_ml || 0}
        initialSteps={steps ?? undefined}
        initialSleepHours={sleepHours ?? undefined}
        initialSleepQuality={sleepQuality ?? undefined}
        initialEnergy={energyLevel ?? undefined}
      />
    </div>
  );
}

function TodaySkeleton() {
  return (
    <div className={styles.todaySkeletonWrap} role="status" aria-label="Loading Today">
      <div className={`skeleton ${styles.todaySkeletonHero}`} />
      <div className={`skeleton ${styles.todaySkeletonCard}`} />
      <div className={`skeleton ${styles.todaySkeletonCard}`} />
    </div>
  );
}

export default function TodayPage() {
  return (
    <Suspense fallback={<TodaySkeleton />}>
      <TodayContent />
    </Suspense>
  );
}
