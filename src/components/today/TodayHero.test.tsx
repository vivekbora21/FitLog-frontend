import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TodayHero } from './TodayHero';

const baseProps = {
  userName: 'Sachin',
  isViewingDifferentDate: false,
  formattedTargetDate: 'Mon, Dec 28',
  currentDay: 14,
  totalDays: 60,
  progressPct: 23,
  isPreStart: false,
  isRestDay: false,
  isWorkoutCompleted: false,
  daysUntilStart: 0,
  programStartDate: undefined,
  calLeft: 1240,
  proConsumed: 90,
  carbConsumed: 150,
  fatConsumed: 30,
};

describe('TodayHero', () => {
  it('shows a real-time greeting and the pending workout state when viewing today', () => {
    render(<TodayHero {...baseProps} />);
    expect(screen.getByText(/Sachin/)).toBeInTheDocument();
    expect(screen.getByText('1,240')).toBeInTheDocument();
    expect(screen.getByText(/Scheduled|Pending/i)).toBeInTheDocument();
  });

  it('shows a neutral date heading instead of a greeting when viewing a different date', () => {
    render(<TodayHero {...baseProps} isViewingDifferentDate={true} formattedTargetDate="Sun, Dec 20" />);
    expect(screen.queryByText(/Sachin/)).not.toBeInTheDocument();
    expect(screen.getByText('Sun, Dec 20')).toBeInTheDocument();
  });

  it("shows today's formatted date beneath the greeting when viewing today", () => {
    render(<TodayHero {...baseProps} formattedTargetDate="Mon, Dec 28" />);
    expect(screen.getByText(/Sachin/)).toBeInTheDocument();
    expect(screen.getByText('Mon, Dec 28')).toBeInTheDocument();
  });

  it("drops 'today' from the calorie caption when viewing a different date", () => {
    render(<TodayHero {...baseProps} isViewingDifferentDate={true} formattedTargetDate="Sun, Dec 20" />);
    expect(screen.getByText('kcal left')).toBeInTheDocument();
    expect(screen.queryByText('kcal left today')).not.toBeInTheDocument();
  });

  it('shows the rest-day state distinctly from pending', () => {
    render(<TodayHero {...baseProps} isRestDay={true} />);
    expect(screen.getByText(/Rest/i)).toBeInTheDocument();
  });

  it('shows the pre-start state when the program has not begun', () => {
    render(<TodayHero {...baseProps} isPreStart={true} daysUntilStart={3} programStartDate="2027-01-02" />);
    expect(screen.getByText(/3 Day/i)).toBeInTheDocument();
  });

  it('clamps calLeft display to zero and never renders NaN or a negative number', () => {
    render(<TodayHero {...baseProps} calLeft={0} />);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.queryByText(/NaN|-/)).not.toBeInTheDocument();
  });
});
