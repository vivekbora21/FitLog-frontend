import React from 'react';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const searchParamsGet = vi.fn((_key: string) => null as string | null);

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => ({ get: (key: string) => searchParamsGet(key) }),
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
  afterEach(() => {
    vi.clearAllMocks();
    searchParamsGet.mockImplementation(() => null);
  });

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

  it('shows a loading skeleton while the day data loads, never the default hero values', async () => {
    getJourneyPacingStatus.mockResolvedValue(null);
    getTodaysWorkout.mockResolvedValue(null);
    getNutrition.mockResolvedValue(null);
    getWorkoutPlan.mockResolvedValue(null);
    getRecentFoods.mockResolvedValue([]);
    let resolveDaily!: (v: unknown) => void;
    getDailyLogForDate.mockReturnValue(new Promise((resolve) => { resolveDaily = resolve; }));

    render(<TodayPage />);

    expect(screen.getByRole('status', { name: /loading today/i })).toBeInTheDocument();
    expect(screen.queryByText(/Scheduled/i)).not.toBeInTheDocument();

    resolveDaily(null);
    await waitFor(() =>
      expect(screen.queryByRole('status', { name: /loading today/i })).not.toBeInTheDocument(),
    );
    const hero = screen.getByRole('region', { name: /today overview/i });
    expect(within(hero).getByText(/Scheduled/i)).toBeInTheDocument();
  });

  it('shows a neutral date heading and hides Log Check-in when viewing a different date', async () => {
    searchParamsGet.mockImplementation((key: string) => (key === 'date' ? '2026-12-20' : null));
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
    expect(screen.queryByRole('button', { name: /log check-in/i })).not.toBeInTheDocument();
  });

  it('closes the check-in modal immediately if the page switches to a different date while it is open', async () => {
    getJourneyPacingStatus.mockResolvedValue(null);
    getTodaysWorkout.mockResolvedValue(null);
    getNutrition.mockResolvedValue(null);
    getWorkoutPlan.mockResolvedValue(null);
    getRecentFoods.mockResolvedValue([]);
    getDailyLogForDate.mockResolvedValue(null);

    const { rerender } = render(<TodayPage />);
    await waitFor(() => screen.getByRole('button', { name: /log check-in/i }));
    fireEvent.click(screen.getByRole('button', { name: /log check-in/i }));
    expect(screen.getByText(/Daily Quick Check-in/i)).toBeInTheDocument();

    searchParamsGet.mockImplementation((key: string) => (key === 'date' ? '2026-12-20' : null));
    rerender(<TodayPage />);

    await waitFor(() => expect(screen.queryByText(/Daily Quick Check-in/i)).not.toBeInTheDocument());
  });

  it('clamps calories-left to zero when consumption already exceeds target, never a negative number', async () => {
    getJourneyPacingStatus.mockResolvedValue(null);
    getTodaysWorkout.mockResolvedValue(null);
    getNutrition.mockResolvedValue({
      day: { total_calories: 3000, total_protein: 0, total_carbs: 0, total_fat: 0, meals: [], water_consumed_ml: 0 },
      targets: { daily_calories: 2160, protein_g: 165, carbs_g: 264, fat_g: 43, water_ml: 3500 },
    });
    getWorkoutPlan.mockResolvedValue(null);
    getRecentFoods.mockResolvedValue([]);
    getDailyLogForDate.mockResolvedValue(null);

    render(<TodayPage />);

    await waitFor(() =>
      expect(screen.queryByRole('status', { name: /loading today/i })).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('heading', { name: /^0 kcal left/i })).toBeInTheDocument();
    expect(screen.queryByText(/-840|NaN/)).not.toBeInTheDocument();
  });
});
