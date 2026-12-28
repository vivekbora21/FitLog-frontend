import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => ({ get: () => null }),
}));

vi.mock('@/lib/authContext', () => ({
  useAuth: () => ({ user: { first_name: 'Sachin' } }),
}));

const getJourneyPacingStatus = vi.fn();
const getTodaysWorkout = vi.fn();
const getNutrition = vi.fn();
const getDailyLogForDate = vi.fn();
const getWorkoutPlan = vi.fn();
const getRecentFoods = vi.fn();

vi.mock('@/lib/api', () => ({
  api: {
    getJourneyPacingStatus: (...a: unknown[]) => getJourneyPacingStatus(...a),
    getTodaysWorkout: (...a: unknown[]) => getTodaysWorkout(...a),
    getNutrition: (...a: unknown[]) => getNutrition(...a),
    getDailyLogForDate: (...a: unknown[]) => getDailyLogForDate(...a),
    getWorkoutPlan: (...a: unknown[]) => getWorkoutPlan(...a),
    getRecentFoods: (...a: unknown[]) => getRecentFoods(...a),
    updateWater: vi.fn(),
    logDaily: vi.fn(),
  },
}));

import TodayPage from './page';

describe('Today page recovery card wiring', () => {
  afterEach(() => vi.clearAllMocks());

  it('shows logged steps/sleep/energy from the fetched DailyLog', async () => {
    getJourneyPacingStatus.mockResolvedValue(null);
    getTodaysWorkout.mockResolvedValue(null);
    getNutrition.mockResolvedValue(null);
    getWorkoutPlan.mockResolvedValue(null);
    getRecentFoods.mockResolvedValue([]);
    getDailyLogForDate.mockResolvedValue({
      steps: 8500, sleep_hours: 7.5, sleep_quality: 4, energy_level: 4, recovery_notes: '',
    });

    render(<TodayPage />);

    await waitFor(() => expect(screen.getByText(/8,?500/)).toBeInTheDocument());
  });

  it('opens QuickCheckInModal when "Log Check-in" is clicked while viewing today', async () => {
    getJourneyPacingStatus.mockResolvedValue(null);
    getTodaysWorkout.mockResolvedValue(null);
    getNutrition.mockResolvedValue(null);
    getWorkoutPlan.mockResolvedValue(null);
    getRecentFoods.mockResolvedValue([]);
    getDailyLogForDate.mockResolvedValue(null);

    render(<TodayPage />);

    await waitFor(() => screen.getByRole('button', { name: /log check-in/i }));
    fireEvent.click(screen.getByRole('button', { name: /log check-in/i }));
    expect(screen.getByText(/Daily Quick Check-in/i)).toBeInTheDocument();
  });
});
