import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TodayWorkoutCard } from './TodayWorkoutCard';
import styles from '@/app/(app)/today/today.module.css';

const noop = () => {};
const baseProps = {
  heading: "Today's Workout",
  workoutTitle: 'Push Day',
  isPreStart: false,
  daysUntilStart: 0,
  isWorkoutCompleted: false,
  isRestDay: false,
  exercises: [],
  durationMin: 0,
  totalSetsCount: 0,
  totalVolumeKg: 0,
  estimatedCaloriesBurned: 0,
  waterTargetMl: 3500,
  onOpenSummary: noop,
  onStartSession: noop,
  onSelectExercise: noop,
};

describe('TodayWorkoutCard accent', () => {
  it('shows the rest accent on a rest day, not the pending accent', () => {
    const { container } = render(<TodayWorkoutCard {...baseProps} isRestDay={true} />);
    expect(container.querySelector(`.${styles.workoutCardAccentRest}`)).toBeTruthy();
    expect(container.querySelector(`.${styles.workoutCardAccentPending}`)).toBeFalsy();
  });

  it('shows the completed accent once the workout is done', () => {
    const { container } = render(<TodayWorkoutCard {...baseProps} isWorkoutCompleted={true} />);
    expect(container.querySelector(`.${styles.workoutCardAccentCompleted}`)).toBeTruthy();
  });

  it('shows the pre-start accent before the program begins, even with zero exercises', () => {
    const { container } = render(<TodayWorkoutCard {...baseProps} isPreStart={true} daysUntilStart={3} />);
    expect(container.querySelector(`.${styles.workoutCardAccentPreStart}`)).toBeTruthy();
  });

  it('shows the pending accent for a scheduled day with zero exercises, distinct from rest', () => {
    const { container } = render(<TodayWorkoutCard {...baseProps} exercises={[]} />);
    expect(container.querySelector(`.${styles.workoutCardAccentPending}`)).toBeTruthy();
    expect(container.querySelector(`.${styles.workoutCardAccentRest}`)).toBeFalsy();
  });
});
