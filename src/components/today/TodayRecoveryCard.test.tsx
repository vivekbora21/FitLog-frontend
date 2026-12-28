import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { TodayRecoveryCard } from './TodayRecoveryCard';

describe('TodayRecoveryCard', () => {
  it('shows an empty-state invite when nothing is logged yet, with a working log button', () => {
    const onLog = vi.fn();
    render(
      <TodayRecoveryCard
        steps={null} sleepHours={null} sleepQuality={null} energyLevel={null}
        waterConsumedMl={0} isReadOnly={false} onLogCheckIn={onLog}
      />
    );
    expect(screen.getByText(/log today's steps/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /log check-in/i }));
    expect(onLog).toHaveBeenCalledTimes(1);
  });

  it('shows logged values when present', () => {
    render(
      <TodayRecoveryCard
        steps={8500} sleepHours={7.5} sleepQuality={4} energyLevel={4}
        waterConsumedMl={2000} isReadOnly={false} onLogCheckIn={vi.fn()}
      />
    );
    expect(screen.getByText(/8,?500/)).toBeInTheDocument();
    expect(screen.getByText(/7\.5/)).toBeInTheDocument();
  });

  it('hides the log button and shows read-only data when viewing a different date', () => {
    render(
      <TodayRecoveryCard
        steps={8500} sleepHours={7.5} sleepQuality={4} energyLevel={4}
        waterConsumedMl={2000} isReadOnly={true} onLogCheckIn={vi.fn()}
      />
    );
    expect(screen.queryByRole('button', { name: /log check-in/i })).not.toBeInTheDocument();
    expect(screen.getByText(/8,?500/)).toBeInTheDocument();
  });

  it('shows the empty state, not a crash, when read-only and nothing was logged that day', () => {
    render(
      <TodayRecoveryCard
        steps={null} sleepHours={null} sleepQuality={null} energyLevel={null}
        waterConsumedMl={0} isReadOnly={true} onLogCheckIn={vi.fn()}
      />
    );
    expect(screen.queryByRole('button', { name: /log check-in/i })).not.toBeInTheDocument();
    expect(screen.getByText(/no check-in logged/i)).toBeInTheDocument();
  });
});
