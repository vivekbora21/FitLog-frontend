import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import React from 'react';
import { TrainerTable } from './TrainerTable';
import { GymOwnerTrainer } from './gymOwnerTypes';

const TRAINERS: GymOwnerTrainer[] = [
  {
    id: 't-active',
    name: 'coach.active',
    email: 'active@example.com',
    avatarColor: '#0F766E',
    clients: 4,
    specialization: 'Main Branch',
    secondaryFocus: 'invitation',
    status: 'Active',
    joinDate: 'Jan 1, 2026',
    branchName: 'Main Branch',
  },
  {
    id: 't-suspended',
    name: 'coach.suspended',
    email: 'suspended@example.com',
    avatarColor: '#E11D48',
    clients: 0,
    specialization: 'Main Branch',
    secondaryFocus: 'invitation',
    status: 'Suspended',
    joinDate: 'Jan 2, 2026',
    branchName: 'Main Branch',
  },
  {
    id: 'inv-1',
    invitationId: '1',
    isInvitation: true,
    name: 'pending.coach',
    email: 'pending.coach@example.com',
    avatarColor: '#D97706',
    clients: 0,
    specialization: 'All Branches',
    secondaryFocus: 'Pending invitation',
    status: 'Pending',
    joinDate: 'Jan 3, 2026',
    branchName: null,
  },
];

describe('TrainerTable', () => {
  it('shows contextual actions for Active, Suspended, and Pending invitation trainers', () => {
    const onSuspend = vi.fn();
    const onReactivate = vi.fn();
    const onRemove = vi.fn();
    const onRevokeInvite = vi.fn();
    const onViewProfile = vi.fn();

    render(
      <TrainerTable
        trainers={TRAINERS}
        onSuspend={onSuspend}
        onReactivate={onReactivate}
        onRemove={onRemove}
        onRevokeInvite={onRevokeInvite}
        onViewProfile={onViewProfile}
      />,
    );

    // Active trainer: View Profile, Suspend, Remove
    fireEvent.click(screen.getByRole('button', { name: 'Actions for coach.active' }));
    expect(screen.getByText('View Profile')).toBeTruthy();
    expect(screen.getByText('Suspend')).toBeTruthy();
    expect(screen.getByText('Remove from Gym')).toBeTruthy();
    fireEvent.click(screen.getByText('Suspend'));
    expect(onSuspend).toHaveBeenCalledWith(TRAINERS[0]);

    // Suspended trainer: Reactivate instead of Suspend
    fireEvent.click(screen.getByRole('button', { name: 'Actions for coach.suspended' }));
    expect(screen.getByText('Reactivate')).toBeTruthy();
    expect(screen.queryByText('Suspend')).toBeNull();
    fireEvent.click(screen.getByText('Reactivate'));
    expect(onReactivate).toHaveBeenCalledWith(TRAINERS[1]);

    // Pending invitation: only Revoke Invite (never Suspend)
    fireEvent.click(screen.getByRole('button', { name: 'Actions for pending.coach' }));
    expect(screen.getByText('Revoke Invite')).toBeTruthy();
    expect(screen.queryByText('Suspend')).toBeNull();
    fireEvent.click(screen.getByText('Revoke Invite'));
    expect(onRevokeInvite).toHaveBeenCalledWith(TRAINERS[2]);
  });
});
