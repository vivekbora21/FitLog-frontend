import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { WeeklyTargetsCard } from './WeeklyTargetsCard';
import { TrainingProgressCard } from './TrainingProgressCard';
import { WeeklyCalendarStrip } from './WeeklyCalendarStrip';
import { DashboardKpiGrid } from './DashboardKpiGrid';
import { RecentActivityCard } from './RecentActivityCard';
import { MuscleAndPrCard } from './MuscleAndPrCard';

describe('Dashboard components', () => {
  it('WeeklyTargetsCard navigates between weekly snapshots', () => {
    const snapshots = [
      {
        week_offset: 0,
        label: 'This Week · Dec 7 – Dec 13',
        start: '2026-12-07',
        end: '2026-12-13',
        is_current: true,
        workouts: { actual: 3, target: 4, percent: 75 },
        cardio: { actual: 90, target: 120, percent: 75 },
        calories_burned: { actual: 1400, target: 1800, percent: 77.8 },
        calories: { actual: 2000, target: 2100, percent: 95.2, is_daily_avg: true },
        protein: { actual: 155, target: 160, percent: 96.9, is_daily_avg: true },
        water: { actual: 2500, target: 3000, percent: 83.3, is_daily_avg: true },
        steps: { actual: 9000, target: 10000, percent: 90, is_daily_avg: true },
        sleep: { actual: 7.5, target: 7.5, percent: 100, is_daily_avg: true },
      },
      {
        week_offset: -1,
        label: 'Last Week · Nov 30 – Dec 6',
        start: '2026-11-30',
        end: '2026-12-06',
        is_current: false,
        workouts: { actual: 4, target: 4, percent: 100 },
        cardio: { actual: 120, target: 120, percent: 100 },
        calories_burned: { actual: 1900, target: 1800, percent: 100 },
        calories: { actual: 2080, target: 2100, percent: 99, is_daily_avg: true },
        protein: { actual: 162, target: 160, percent: 100, is_daily_avg: true },
        water: { actual: 3000, target: 3000, percent: 100, is_daily_avg: true },
        steps: { actual: 10200, target: 10000, percent: 100, is_daily_avg: true },
        sleep: { actual: 7.8, target: 7.5, percent: 100, is_daily_avg: true },
      },
    ];

    render(
      <WeeklyTargetsCard
        currentWeekLabel="This Week · Dec 7 – Dec 13"
        weeklySnapshots={snapshots}
        workoutsThisWeekActual={3}
        workoutsThisWeekTarget={4}
        workoutsThisWeekPct={75}
        proteinConsumed={150}
        proteinTarget={160}
        proteinPct={94}
        caloriesConsumed={1900}
        caloriesTarget={2100}
        caloriesPct={90}
        cardioActual={90}
        cardioTarget={120}
        cardioPct={75}
        waterConsumedMl={2500}
        waterTargetMl={3000}
        waterPct={83}
        dailySteps={8500}
        stepsPct={85}
      />
    );

    expect(screen.getByText('This Week · Dec 7 – Dec 13')).toBeInTheDocument();
    const prevBtn = screen.getByRole('button', { name: 'Previous week' });
    const nextBtn = screen.getByRole('button', { name: 'Next week' });
    expect(nextBtn).toBeDisabled();

    fireEvent.click(prevBtn);
    expect(screen.getByText('Last Week · Nov 30 – Dec 6')).toBeInTheDocument();
    expect(screen.getByText('8/8 met')).toBeInTheDocument();
    expect(nextBtn).not.toBeDisabled();
  });

  it('TrainingProgressCard switches between Top Wt, Est. 1RM, and Volume', () => {
    const onRangeChange = vi.fn();
    const onToggle = vi.fn();
    render(
      <TrainingProgressCard
        trainingProgressExercises={[
          {
            exercise: 'Bench Press',
            curr: 95,
            prev: 90,
            currE1rm: 108,
            prevE1rm: 101,
            currVolume: 3200,
            prevVolume: 2800,
            isPr: true,
          },
        ]}
        trainingRange="Last 4 Weeks"
        onTrainingRangeChange={onRangeChange}
        isDropdownOpen={false}
        onToggleDropdown={onToggle}
      />
    );

    expect(screen.getByText('95')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Est. 1RM' }));
    expect(screen.getByText('108')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Volume' }));
    expect(screen.getByText('3.2k')).toBeInTheDocument();
  });

  it('WeeklyCalendarStrip expands heatmap and updates day status', async () => {
    const onUpdate = vi.fn().mockResolvedValue(undefined);
    render(
      <WeeklyCalendarStrip
        workoutsThisWeekActual={2}
        workoutsThisWeekTarget={4}
        onUpdateDayStatus={onUpdate}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /90-Day Heatmap/i }));
    expect(screen.getByText(/Last 90 Days Activity Density/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Rest$/i }));
    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalledWith(expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/), 'REST');
    });
  });

  it('DashboardKpiGrid renders 7d average, macros, and triggers water stepper', () => {
    const onWaterDelta = vi.fn();
    render(
      <DashboardKpiGrid
        currentWeight={76.4}
        sevenDayAvgWeight={76.7}
        weightChangeInfo={{ text: '↓ 0.45 kg', sub: 'vs last week', isNegative: true }}
        weightSparklineD="M 2 10 L 78 18"
        caloriesConsumed={1700}
        caloriesTarget={2100}
        caloriesPct={81}
        proteinConsumed={140}
        proteinTarget={160}
        proteinPct={88}
        carbsConsumed={180}
        carbsTarget={220}
        fatConsumed={50}
        fatTarget={65}
        workoutsThisWeekActual={3}
        workoutsThisWeekTarget={4}
        workoutsThisWeekPct={75}
        weeklyVolumeKg={12500}
        waterConsumedMl={2000}
        waterTargetMl={3000}
        waterPct={67}
        onWaterDelta={onWaterDelta}
        dailySteps={8450}
        stepsTarget={10000}
        stepsPct={85}
        sleepHours={7.8}
        sleepTarget={7.5}
        sleepQuality={4}
        energyLevel={4}
        onNavigate={vi.fn()}
      />
    );

    expect(screen.getByText('76.7 kg')).toBeInTheDocument();
    expect(screen.getByText('180/220g')).toBeInTheDocument();
    expect(screen.getByText('12,500 kg')).toBeInTheDocument();
    expect(screen.getByText('Ready')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Add 250ml water' }));
    expect(onWaterDelta).toHaveBeenCalledWith(250);
  });

  it('RecentActivityCard filters strength vs cardio and MuscleAndPrCard renders breakdown', () => {
    render(
      <>
        <RecentActivityCard
          recentActivities={[
            {
              id: 's1',
              sessionId: 'abc',
              date: 'Dec 10, 2026',
              title: 'Upper Strength',
              sub: '5 exercises',
              volume: '5,000 kg volume',
              notes: 'Good session',
              status: 'Completed',
              icon: 'dumbbell',
            },
            {
              id: 'c1',
              sessionId: null,
              date: 'Dec 9, 2026',
              title: 'Cardio (Treadmill)',
              sub: '30 min',
              volume: '~280 kcal',
              notes: 'Zone 2',
              status: 'Completed',
              icon: 'heart',
            },
          ]}
          onNavigateToWorkouts={vi.fn()}
        />
        <MuscleAndPrCard
          muscleBreakdown={[{ muscle: 'Chest', sets: 20, volume_kg: 6500, percent: 45 }]}
          recentPrs={[
            {
              exercise: 'Bench Press',
              max_weight_kg: 95,
              reps: 5,
              estimated_1rm: 111,
              achieved_at: '2026-12-10',
            },
          ]}
        />
      </>
    );

    fireEvent.click(screen.getByRole('button', { name: 'Cardio' }));
    expect(screen.queryByText('Upper Strength')).not.toBeInTheDocument();
    expect(screen.getByText('Cardio (Treadmill)')).toBeInTheDocument();

    expect(screen.getByText('Chest')).toBeInTheDocument();
    expect(screen.getByText('e1RM 111 kg')).toBeInTheDocument();
  });
});
