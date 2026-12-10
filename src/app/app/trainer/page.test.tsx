import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

// Covers #4: this page previously declared `loading` but never rendered it,
// and swallowed fetch failures with console.error only, so "no data yet"
// and "fetch failed" looked identical (both blank). It must now show a
// visible loading state, then a visible error state on failure.

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock('@/lib/authContext', () => ({
  useAuth: () => ({
    user: {
      id: '1',
      full_name: 'Test Trainer',
      memberships: [{ id: 'm1', role: 'TRAINER', status: 'ACTIVE', gym_id: 'gym-1' }],
    },
  }),
}));

const getTrainerClients = vi.fn();
const getAssignedWorkouts = vi.fn();
const getRoutines = vi.fn();

vi.mock('@/lib/api', () => ({
  api: {
    getTrainerClients: (...args: unknown[]) => getTrainerClients(...args),
    getAssignedWorkouts: (...args: unknown[]) => getAssignedWorkouts(...args),
    getRoutines: (...args: unknown[]) => getRoutines(...args),
  },
}));

import TrainerHubPage from './page';

describe('TrainerHubPage loading/error states', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('shows a visible loading indicator while the initial fetch is pending', async () => {
    let resolveClients: (value: unknown) => void = () => {};
    getTrainerClients.mockReturnValue(new Promise((resolve) => { resolveClients = resolve; }));
    getAssignedWorkouts.mockResolvedValue([]);
    getRoutines.mockResolvedValue([]);

    render(<TrainerHubPage />);

    expect(screen.getByRole('status', { name: /loading trainer hub/i })).toBeInTheDocument();

    resolveClients([]);
    await waitFor(() => expect(screen.queryByRole('status')).not.toBeInTheDocument());
  });

  it('shows a visible error state (not just a console log) when the fetch fails', async () => {
    getTrainerClients.mockRejectedValue(new Error('network down'));
    getAssignedWorkouts.mockResolvedValue([]);
    getRoutines.mockResolvedValue([]);
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    render(<TrainerHubPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/could not load trainer hub/i);
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();

    consoleSpy.mockRestore();
  });
});
