'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  AlertTriangle,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Sparkles,
  Target,
  Utensils,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { useDomainEvent } from '@/lib/events';
import {
  BodyMeasurement,
  DashboardStats,
  JourneyPacingData,
  WeightEntry,
} from '@/lib/types';
import { PlanSelectorModal } from '@/components/PlanSelectorModal';
import { QuickCheckInModal } from '@/components/QuickCheckInModal';
import { DashboardCommandPalette } from '@/components/dashboard/DashboardCommandPalette';
import { CommandStage } from '@/components/dashboard/v2/CommandStage';
import { VitalsRail } from '@/components/dashboard/v2/VitalsRail';
import { AnalyticsStudio } from '@/components/dashboard/v2/AnalyticsStudio';
import { StrengthRadar } from '@/components/dashboard/v2/StrengthRadar';
import { InsightBento } from '@/components/dashboard/v2/InsightBento';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { KpiTile, KpiUnit, KpiProgressBar, kpiTileClasses } from '@/components/ui/KpiTile';
import styles from './dashboard.module.css';

function toLocalDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    document.title = 'Dashboard | FitLog Pro';
  }, []);

  // Database-driven state
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pacingData, setPacingData] = useState<JourneyPacingData | null>(null);
  const [todayPayload, setTodayPayload] = useState<any | null>(null);
  const [weightsList, setWeightsList] = useState<WeightEntry[]>([]);
  const [measurementsList, setMeasurementsList] = useState<BodyMeasurement[]>([]);
  const [sessionsList, setSessionsList] = useState<any[]>([]);
  const [prsList, setPrsList] = useState<any[]>([]);
  const [cardioList, setCardioList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [waterSaving, setWaterSaving] = useState(false);

  // Banners & Modals
  const [showCoachInsight, setShowCoachInsight] = useState(true);
  const [showAssignedBanner, setShowAssignedBanner] = useState(true);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isQuickCheckInOpen, setIsQuickCheckInOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const loadData = useCallback(async () => {
    setLoadError(null);
    try {
      const [
        dashboard,
        todaysWorkout,
        weightsRes,
        measurementsRes,
        sessionsRes,
        prsRes,
        cardioRes,
      ] = await Promise.all([
        api.getDashboardStats().catch(() => null),
        api.getTodaysWorkout().catch(() => null),
        api.getWeights().catch(() => []),
        api.getMeasurements().catch(() => []),
        api.getWorkouts().catch(() => []),
        api.getPersonalRecords().catch(() => []),
        api.getCardio().catch(() => []),
      ]);

      if (dashboard) {
        setStats(dashboard);
        setPacingData(dashboard.journey_pacing ?? null);
      }
      if (todaysWorkout) {
        setTodayPayload(todaysWorkout);
      }

      setWeightsList(Array.isArray(weightsRes) ? weightsRes : (weightsRes as any)?.results || []);
      setMeasurementsList(Array.isArray(measurementsRes) ? measurementsRes : (measurementsRes as any)?.results || []);
      setSessionsList(Array.isArray(sessionsRes) ? sessionsRes : (sessionsRes as any)?.results || []);
      setPrsList(Array.isArray(prsRes) ? prsRes : (prsRes as any)?.results || []);
      setCardioList(Array.isArray(cardioRes) ? cardioRes : (cardioRes as any)?.results || []);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
      setLoadError('We could not load your dashboard. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadData());
  }, [loadData]);

  useDomainEvent('nutrition-updated', () => loadData());
  useDomainEvent('plan-updated', () => loadData());
  useDomainEvent('workout-completed', () => loadData());
  useDomainEvent('workout-deleted', () => loadData());
  useDomainEvent('measurement-updated', () => loadData());
  useDomainEvent('daily-log-updated', () => loadData());

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await loadData();
    setIsRefreshing(false);
  }, [loadData]);

  const handleWaterDelta = useCallback(async (deltaMl: number) => {
    if (waterSaving) return;
    const currentMl = stats?.nutrition?.water_consumed_ml ?? 0;
    const nextMl = Math.max(0, currentMl + deltaMl);
    setWaterSaving(true);
    try {
      await api.updateWater('today', nextMl);
      await loadData();
    } catch (err) {
      console.error('Failed to update water', err);
    } finally {
      setWaterSaving(false);
    }
  }, [stats?.nutrition?.water_consumed_ml, waterSaving, loadData]);

  const handleUpdateDayStatus = useCallback(async (
    date: string,
    status: 'COMPLETED' | 'REST' | 'SKIPPED' | 'CLEAR'
  ) => {
    try {
      await api.updateCalendarDayStatus({ date, status });
      await loadData();
    } catch (err) {
      console.error('Failed to update calendar status', err);
    }
  }, [loadData]);

  // Derived display values
  const userName = user?.first_name || (user?.full_name ? user.full_name.split(' ')[0] : user?.username || 'Athlete');
  const greeting = useMemo(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    if (hr < 22) return 'Good evening';
    return 'Good night';
  }, []);

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, []);

  const programName = pacingData?.program_name || stats?.journey?.mode_label || todayPayload?.program?.name || null;
  const planState = stats?.journey?.plan_state;
  const programDay = planState
    ? Math.min(planState.effective_duration_days, planState.elapsed_calendar_days)
    : (pacingData?.current_day || todayPayload?.today?.day_number || stats?.journey?.program_day || null);
  const programDuration = planState?.effective_duration_days
    || pacingData?.duration_days || todayPayload?.program?.duration_days || stats?.journey?.program_length || null;
  const daysRemaining = planState
    ? planState.remaining_calendar_days
    : (programDuration && programDay ? Math.max(0, programDuration - programDay) : null);
  const programPct = stats?.journey?.program_completion_percent != null
    ? Math.min(100, Math.round(stats.journey.program_completion_percent))
    : (programDuration && programDay ? Math.min(100, Math.round((programDay / programDuration) * 100)) : 0);

  const streakDays = stats?.streak_days ?? 0;

  const currentWeight = useMemo(() => {
    if (weightsList.length > 0) {
      const sorted = [...weightsList].sort((a, b) => b.date.localeCompare(a.date));
      return Number(sorted[0].weight_kg);
    }
    const statW = stats?.daily_log?.weight_kg ?? stats?.journey?.current_weight;
    return statW != null ? Number(statW) : null;
  }, [weightsList, stats]);

  const targetWeight = Number(
    pacingData?.target_weight ||
    pacingData?.velocity?.expected_final_weight ||
    stats?.journey?.target_weight ||
    0
  );

  const weightDelta = useMemo(() => {
    if (stats?.journey?.weekly_weight_change != null) {
      const val = Number(stats.journey.weekly_weight_change);
      return { text: `${val <= 0 ? '↓' : '↑'} ${Math.abs(val).toFixed(2)} kg`, sub: 'vs last week' };
    }
    if (stats?.journey?.weight_change != null) {
      const val = Number(stats.journey.weight_change);
      return { text: `${val <= 0 ? '↓' : '↑'} ${Math.abs(val).toFixed(2)} kg`, sub: 'net change' };
    }
    if (weightsList.length >= 2) {
      const sorted = [...weightsList].sort((a, b) => a.date.localeCompare(b.date));
      const diff = Number((Number(sorted[sorted.length - 1].weight_kg) - Number(sorted[0].weight_kg)).toFixed(2));
      return { text: `${diff <= 0 ? '↓' : '↑'} ${Math.abs(diff).toFixed(2)} kg`, sub: 'total change' };
    }
    return null;
  }, [stats, weightsList]);

  const weightSparkline = useMemo(() => {
    let source: number[] = [];
    if (weightsList.length >= 2) {
      const sorted = [...weightsList].sort((a, b) => a.date.localeCompare(b.date));
      source = sorted.slice(-10).map((w) => Number(w.weight_kg));
    } else if (stats?.trends?.weight && stats.trends.weight.length >= 2) {
      source = stats.trends.weight.slice(-10).map((w) => Number(w.weight_kg));
    }
    if (source.length < 2) return null;
    const min = Math.min(...source);
    const max = Math.max(...source);
    const span = max - min || 1;
    const w = 84;
    const h = 26;
    return source
      .map((val, idx) => {
        const x = 2 + (idx / (source.length - 1)) * w;
        const y = 3 + (1 - (val - min) / span) * h;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }, [weightsList, stats]);

  const caloriesConsumed = stats?.nutrition?.calories_consumed ?? 0;
  const caloriesTarget = stats?.nutrition?.calories_target ?? 2000;
  const proteinConsumed = stats?.nutrition?.protein_consumed ?? 0;
  const proteinTarget = stats?.nutrition?.protein_target ?? 150;
  const carbsConsumed = stats?.nutrition?.carbs_consumed ?? 0;
  const carbsTarget = stats?.nutrition?.carbs_target ?? 230;
  const fatConsumed = stats?.nutrition?.fat_consumed ?? 0;
  const fatTarget = stats?.nutrition?.fat_target ?? 67;
  const waterConsumedMl = stats?.nutrition?.water_consumed_ml ?? 0;
  const waterTargetMl = stats?.nutrition?.water_target_ml ?? 3000;

  const workoutsActual = stats?.adherence?.weekly_workouts?.actual ?? stats?.adherence?.workout?.actual ?? stats?.workouts_this_week ?? 0;
  const workoutsTarget = stats?.adherence?.weekly_workouts?.target ?? stats?.adherence?.workout?.target ?? stats?.weekly_workouts_target ?? 4;
  const weeklyVolumeKg = Math.round(stats?.total_volume_kg_week ?? 0);
  const cardioActual = stats?.adherence?.cardio?.actual ?? 0;
  const cardioTarget = stats?.adherence?.cardio?.target ?? 120;
  const dailySteps = stats?.daily_log?.steps ?? null;
  const stepsTarget = stats?.adherence?.steps?.target ?? 10000;
  const sleepHours = stats?.daily_log?.sleep_hours ?? null;
  const sleepTarget = stats?.adherence?.sleep?.target ?? 7.5;

  const coachInsightText = pacingData?.copilot_insight || stats?.journey?.copilot_insight || null;
  const pendingAssigned = stats?.pending_assigned_workout;

  const plannedExercises = useMemo(() => {
    const arr = todayPayload?.today?.routine_details?.exercises;
    if (!Array.isArray(arr)) return [];
    return arr.map((ex: any, idx: number) => ({
      num: idx + 1,
      name: ex.exercise_name || ex.exercise?.name || 'Exercise',
      muscle: ex.primary_muscle || ex.exercise?.primary_muscle_name || undefined,
      sets: `${ex.target_sets || 3}×${ex.target_reps || 10}`,
      weight: ex.last_weight_kg != null ? `${ex.last_weight_kg} kg` : '—',
    }));
  }, [todayPayload]);

  const todayDateStr = useMemo(() => toLocalDateStr(new Date()), []);
  const todaySession = useMemo(
    () => sessionsList.find((s: any) => s.started_at && s.started_at.startsWith(todayDateStr)) || null,
    [sessionsList, todayDateStr]
  );
  const todayCalendarDay = stats?.calendar_days?.[todayDateStr];
  const isWorkoutDone = Boolean(
    todayPayload?.today?.status === 'COMPLETED' ||
    todayCalendarDay?.has_workout ||
    todayCalendarDay?.status === 'COMPLETED' ||
    todaySession
  );

  const completedWorkout = useMemo(() => {
    if (!isWorkoutDone) return null;
    return {
      title:
        todaySession?.title ||
        todayPayload?.today?.completed_session_title ||
        todayCalendarDay?.workout_title ||
        todayPayload?.today?.routine_details?.name ||
        todayPayload?.today?.label ||
        'Workout Session',
      volumeKg:
        todayPayload?.today?.completed_volume_kg ??
        todayCalendarDay?.volume_kg ??
        (todaySession?.total_volume_kg != null ? Math.round(todaySession.total_volume_kg) : 0),
      durationMin:
        todayPayload?.today?.completed_duration_seconds != null
          ? Math.round(todayPayload.today.completed_duration_seconds / 60)
          : (todayCalendarDay?.duration_min ?? (todaySession?.duration_seconds ? Math.round(todaySession.duration_seconds / 60) : 0)),
      exercisesCount:
        todayPayload?.today?.completed_exercise_count ??
        todayCalendarDay?.exercises_count ??
        (todaySession?.exercises?.length || plannedExercises.length || 0),
      sessionId: todaySession?.id || todayPayload?.today?.completed_session_id || null,
    };
  }, [isWorkoutDone, todaySession, todayPayload, todayCalendarDay, plannedExercises]);

  const routineName = todayPayload?.today?.label || todayPayload?.today?.routine_details?.name || undefined;

  const activities = useMemo(() => {
    const list: Array<{
      id: string;
      sessionId?: string | null;
      date: string;
      title: string;
      sub: string;
      volume: string;
      icon: 'dumbbell' | 'heart';
      rawTime: number;
    }> = [];

    sessionsList.forEach((s: any) => {
      const sDate = new Date(s.started_at);
      const count = s.exercises?.length || 0;
      const mins = s.duration_seconds ? Math.round(s.duration_seconds / 60) : 0;
      const parts = [];
      if (count > 0) parts.push(`${count} ex`);
      if (mins > 0) parts.push(`${mins}m`);
      list.push({
        id: `s-${s.id}`,
        sessionId: String(s.id),
        date: sDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        title: s.title || s.routine?.name || 'Workout Session',
        sub: parts.join(' · ') || 'Logged session',
        volume: s.total_volume_kg ? `${Math.round(s.total_volume_kg).toLocaleString()} kg` : (s.total_calories ? `~${s.total_calories} kcal` : 'Done'),
        icon: 'dumbbell',
        rawTime: sDate.getTime(),
      });
    });

    cardioList.forEach((c: any) => {
      const parts = c.date.split('-');
      const cDate = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : new Date(c.date);
      const mod = c.modality ? c.modality.charAt(0).toUpperCase() + c.modality.slice(1).toLowerCase() : 'Cardio';
      list.push({
        id: `c-${c.id}`,
        sessionId: null,
        date: cDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        title: `Cardio · ${mod}`,
        sub: `${c.duration_minutes} min`,
        volume: c.calories_burned ? `~${c.calories_burned} kcal` : (c.distance_km ? `${c.distance_km} km` : `${c.duration_minutes}m`),
        icon: 'heart',
        rawTime: cDate.getTime(),
      });
    });

    return list.sort((a, b) => b.rawTime - a.rawTime).slice(0, 10);
  }, [sessionsList, cardioList]);

  const fallbackScoreRows = useMemo(() => [
    { label: 'Workouts', actualText: `${workoutsActual}/${workoutsTarget}`, pct: Math.round((workoutsActual / Math.max(1, workoutsTarget)) * 100) },
    { label: 'Protein', actualText: `${proteinConsumed}/${proteinTarget}g`, pct: Math.round((proteinConsumed / Math.max(1, proteinTarget)) * 100) },
    { label: 'Calories', actualText: `${caloriesConsumed.toLocaleString()}/${caloriesTarget.toLocaleString()}`, pct: Math.round((caloriesConsumed / Math.max(1, caloriesTarget)) * 100) },
    { label: 'Water', actualText: `${(waterConsumedMl / 1000).toFixed(1)}/${(waterTargetMl / 1000).toFixed(1)}L`, pct: Math.round((waterConsumedMl / Math.max(1, waterTargetMl)) * 100) },
    { label: 'Steps', actualText: dailySteps != null ? dailySteps.toLocaleString() : '—', pct: Math.round(((dailySteps ?? 0) / Math.max(1, stepsTarget)) * 100) },
    { label: 'Sleep', actualText: sleepHours != null ? `${sleepHours}/${sleepTarget}h` : '—', pct: Math.round(((sleepHours ?? 0) / Math.max(1, sleepTarget)) * 100) },
    { label: 'Cardio', actualText: `${cardioActual}/${cardioTarget}m`, pct: Math.round((cardioActual / Math.max(1, cardioTarget)) * 100) },
  ], [workoutsActual, workoutsTarget, proteinConsumed, proteinTarget, caloriesConsumed, caloriesTarget, waterConsumedMl, waterTargetMl, dailySteps, stepsTarget, sleepHours, sleepTarget, cardioActual, cardioTarget]);

  if (loading) {
    return (
      <div className={styles.page} role="status" aria-label="Loading dashboard">
        <div className={styles.skeletonGrid}>
          <div className="skeleton" style={{ width: '38%', height: 42 }} />
          <div className={styles.skeletonCockpit}>
            <div className="skeleton" style={{ height: 320, borderRadius: 22 }} />
            <div className="skeleton" style={{ height: 320, borderRadius: 20 }} />
          </div>
          <div className={styles.kpiStrip}>
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="skeleton" style={{ height: 112, borderRadius: 18 }} />
            ))}
          </div>
          <div className="skeleton" style={{ height: 300, borderRadius: 20 }} />
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.page} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4rem 1rem' }}>
        <Card elevated style={{ maxWidth: 440, textAlign: 'center', padding: '2.5rem' }} role="alert">
          <AlertTriangle size={32} style={{ color: 'var(--color-rose)', marginBottom: 12 }} />
          <h3 style={{ marginBottom: 8 }}>Could not load dashboard</h3>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>{loadError}</p>
          <Button variant="primary" onClick={() => { setLoading(true); loadData(); }}>
            <RefreshCw size={16} />
            <span>Try again</span>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.srOnly}>Dashboard</h1>

      {/* 1. Crisp Top Command Bar */}
      <header className={styles.commandBar}>
        <div className={styles.commandLeft}>
          <div className={styles.eyebrowRow}>
            <span className={styles.eyebrowDate}>{formattedDate}</span>
            {streakDays > 0 && (
              <span className={styles.streakPill}>
                <Flame size={11} aria-hidden="true" />
                <span className="tabular-nums">{streakDays}d streak</span>
              </span>
            )}
            {programName && (
              <span className={styles.programPill}>
                <Target size={11} aria-hidden="true" />
                <span>{programName}</span>
              </span>
            )}
          </div>
          <h2 className={styles.greetingHeading}>
            {greeting}, <span className={styles.greetingAccent}>{userName}</span>
          </h2>
        </div>

        <div className={styles.commandRight}>
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            className={styles.searchTrigger}
            aria-label="Open quick search"
          >
            <Search size={14} aria-hidden="true" />
            <span>Jump to...</span>
            <kbd className={styles.kbdHint}>⌘K</kbd>
          </button>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className={styles.iconActionBtn}
            title="Refresh dashboard"
            aria-label="Refresh dashboard"
          >
            <RefreshCw size={15} className={isRefreshing ? styles.spin : undefined} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setIsQuickCheckInOpen(true)}
            className={styles.primaryCta}
          >
            <Plus size={15} aria-hidden="true" />
            <span>Check-in</span>
          </button>
        </div>
      </header>

      {/* 2. Contextual Alerts (only when active) */}
      {coachInsightText && showCoachInsight && (
        <section className={styles.contextBanner} aria-label="Coach insight">
          <div className={styles.contextBannerLeft}>
            <span className={styles.contextIcon} aria-hidden="true">
              <Sparkles size={14} />
            </span>
            <span className={styles.contextBadge}>Coach Note</span>
            <span className={styles.contextText}>{coachInsightText}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowCoachInsight(false)}
            className={styles.dismissBtn}
            aria-label="Dismiss coach insight"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </section>
      )}

      {pendingAssigned && showAssignedBanner && (
        <section className={`${styles.contextBanner} ${styles.contextBannerAmber}`} aria-label="Assigned trainer workout">
          <div className={styles.contextBannerLeft}>
            <span className={`${styles.contextIcon} ${styles.contextIconAmber}`} aria-hidden="true">
              <Dumbbell size={14} />
            </span>
            <span className={`${styles.contextBadge} ${styles.contextBadgeAmber}`}>Trainer Assigned</span>
            <span className={styles.contextText}>
              <strong>{pendingAssigned.routine_name}</strong> by {pendingAssigned.trainer_name} · {pendingAssigned.scheduled_date}
            </span>
          </div>
          <div className={styles.contextActions}>
            <Link href="/workouts/active" className={styles.secondaryCta}>
              Start Routine
            </Link>
            <button
              type="button"
              onClick={() => setShowAssignedBanner(false)}
              className={styles.dismissBtn}
              aria-label="Dismiss trainer workout"
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </section>
      )}

      {/* 3. Signature Asymmetric Cockpit Stage */}
      <section className={styles.cockpitRow}>
        <CommandStage
          programName={programName}
          programDay={programDay}
          programDuration={programDuration}
          daysRemaining={daysRemaining}
          programPct={programPct}
          workoutsActual={workoutsActual}
          workoutsTarget={workoutsTarget}
          routineName={routineName}
          exercises={plannedExercises}
          isWorkoutDone={isWorkoutDone}
          completedWorkout={completedWorkout}
          calendarDays={stats?.calendar_days}
          onOpenPlanModal={() => setIsPlanModalOpen(true)}
          onStartWorkout={() => router.push('/workouts/active')}
          onUpdateDayStatus={handleUpdateDayStatus}
        />

        <VitalsRail
          sleepHours={sleepHours}
          sleepTarget={sleepTarget}
          sleepQuality={stats?.daily_log?.sleep_quality ?? null}
          energyLevel={stats?.daily_log?.energy_level ?? null}
          workoutsActual={workoutsActual}
          workoutsTarget={workoutsTarget}
          caloriesConsumed={caloriesConsumed}
          caloriesTarget={caloriesTarget}
          proteinConsumed={proteinConsumed}
          proteinTarget={proteinTarget}
          carbsConsumed={carbsConsumed}
          carbsTarget={carbsTarget}
          fatConsumed={fatConsumed}
          fatTarget={fatTarget}
          waterConsumedMl={waterConsumedMl}
          waterTargetMl={waterTargetMl}
          waterSaving={waterSaving}
          dailySteps={dailySteps}
          onWaterDelta={handleWaterDelta}
          onOpenCheckIn={() => setIsQuickCheckInOpen(true)}
        />
      </section>

      {/* 4. Quick-Action Launchpad Bar
          Only actions with no other entry point on this page live here — "Start
          Workout" (hero CTA) and "Manage Plan" (hero's Switch/Choose Plan button)
          were removed as duplicates so this bar doesn't compete with the hero. */}
      <nav className={styles.quickHub} aria-label="Quick actions">
        <button type="button" className={styles.quickPill} onClick={() => router.push('/nutrition')}>
          <span className={styles.quickIconBadge} style={{ background: 'rgba(249, 115, 22, 0.16)', color: '#EA580C' }} aria-hidden="true">
            <Utensils size={14} />
          </span>
          <span>Log Meal</span>
        </button>
        <button type="button" className={styles.quickPill} onClick={() => setIsQuickCheckInOpen(true)}>
          <span className={styles.quickIconBadge} style={{ background: 'rgba(139, 92, 246, 0.16)', color: '#7C3AED' }} aria-hidden="true">
            <Scale size={14} />
          </span>
          <span>Weigh In</span>
        </button>
        <button type="button" className={styles.quickPill} disabled={waterSaving} onClick={() => handleWaterDelta(250)}>
          <span className={styles.quickIconBadge} style={{ background: 'rgba(14, 165, 233, 0.16)', color: '#0284C7' }} aria-hidden="true">
            <Droplets size={14} />
          </span>
          <span>+250ml Water</span>
        </button>
      </nav>

      {/* 5. Vibrant Soft-Tinted 4-Column Metric Strip
          Tile markup/styling lives in one shared component (KpiTile) so this strip
          and the Workouts page's monthly strip can never visually drift apart. */}
      <section className={styles.kpiStrip} aria-label="Key performance metrics">
        <KpiTile
          label="Body Weight"
          icon={<Scale size={15} />}
          accent="emerald"
          onClick={() => router.push('/measurements')}
          value={
            <>
              {currentWeight != null ? currentWeight.toFixed(1) : '—'}
              <KpiUnit>kg</KpiUnit>
            </>
          }
          valueExtra={
            weightSparkline && (
              <svg width="88" height="32" viewBox="0 0 88 32" aria-hidden="true">
                <path
                  d={weightSparkline}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )
          }
          footer={
            <>
              <span className={weightDelta ? kpiTileClasses.deltaGood : kpiTileClasses.deltaNeutral}>
                {weightDelta ? `${weightDelta.text} ${weightDelta.sub}` : 'Log weigh-ins'}
              </span>
              {stats?.journey?.seven_day_average != null && (
                <span className="tabular-nums">7d: {Number(stats.journey.seven_day_average).toFixed(1)}</span>
              )}
            </>
          }
        />

        <KpiTile
          label="Cardio Minutes"
          icon={<Activity size={15} />}
          accent="coral"
          onClick={() => router.push('/progress')}
          value={
            <>
              {cardioActual}
              <KpiUnit>/ {cardioTarget}m</KpiUnit>
            </>
          }
          footer={<KpiProgressBar accent="coral" pct={Math.round((cardioActual / Math.max(1, cardioTarget)) * 100)} />}
        />

        <KpiTile
          label="Daily Steps"
          icon={<Footprints size={15} />}
          accent="sky"
          onClick={() => setIsQuickCheckInOpen(true)}
          value={
            <>
              {dailySteps != null ? dailySteps.toLocaleString() : '—'}
              <KpiUnit>steps</KpiUnit>
            </>
          }
          footer={<KpiProgressBar accent="sky" pct={Math.round(((dailySteps ?? 0) / Math.max(1, stepsTarget)) * 100)} />}
        />

        <KpiTile
          label="Weekly Volume"
          icon={<Dumbbell size={15} />}
          accent="violet"
          onClick={() => router.push('/workouts')}
          value={
            <>
              {weeklyVolumeKg > 0 ? weeklyVolumeKg.toLocaleString() : '0'}
              <KpiUnit>kg</KpiUnit>
            </>
          }
          footer={
            <>
              <span className={kpiTileClasses.deltaNeutral}>{workoutsActual}/{workoutsTarget} sessions</span>
              <div className={styles.weekDots} aria-hidden="true">
                {Array.from({ length: Math.min(7, Math.max(1, workoutsTarget)) }).map((_, i) => (
                  <span key={i} className={`${styles.weekDot} ${i < workoutsActual ? styles.weekDotOn : ''}`} />
                ))}
              </div>
            </>
          }
        />
      </section>

      {/* 6. Interactive Analytics Studio + Strength Radar */}
      <section className={styles.analyticsRow}>
        <AnalyticsStudio
          stats={stats}
          pacingData={pacingData}
          weightsList={weightsList}
          measurementsList={measurementsList}
          targetWeight={targetWeight}
          proteinTarget={proteinTarget}
        />

        <StrengthRadar
          progression={stats?.strength_progression}
          fallbackPrs={stats?.recent_prs || prsList || []}
        />
      </section>

      {/* 7. Triple Insight Bento */}
      <InsightBento
        muscleBreakdown={stats?.muscle_breakdown_30d || []}
        recentPrs={stats?.recent_prs || prsList || []}
        weeklySnapshots={stats?.weekly_snapshots}
        fallbackScoreRows={fallbackScoreRows}
        activities={activities}
        onOpenWorkouts={() => router.push('/workouts')}
      />

      {/* Quick Command Palette */}
      <DashboardCommandPalette
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={(path) => router.push(path)}
        onQuickCheckIn={() => setIsQuickCheckInOpen(true)}
        onAddWater={() => handleWaterDelta(250)}
        onOpenPlanModal={() => setIsPlanModalOpen(true)}
      />

      {/* Modals */}
      <PlanSelectorModal
        isOpen={isPlanModalOpen}
        dismissible={true}
        onClose={() => setIsPlanModalOpen(false)}
        onSuccess={() => {
          loadData();
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('fitlog:journey-updated'));
          }
        }}
        initialWeight={currentWeight || undefined}
      />

      <QuickCheckInModal
        isOpen={isQuickCheckInOpen}
        onClose={() => setIsQuickCheckInOpen(false)}
        onSuccess={() => loadData()}
        initialWeight={currentWeight || undefined}
        initialWaterMl={waterConsumedMl}
        initialSteps={dailySteps ?? undefined}
        initialSleepHours={sleepHours ?? undefined}
        initialSleepQuality={stats?.daily_log?.sleep_quality}
        initialEnergy={stats?.daily_log?.energy_level}
      />
    </div>
  );
}
