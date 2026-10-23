import React from 'react';
import { Badge, BadgeProps } from '@/components/ui/Badge';
import { MembershipStatus, TrainerStatus } from './gymOwnerTypes';

const MEMBERSHIP_VARIANT: Record<MembershipStatus, BadgeProps['variant']> = {
  Active: 'emerald',
  'Expiring Soon': 'amber',
  Paused: 'violet',
  Inactive: 'slate',
  Pending: 'amber',
  Suspended: 'rose',
  Removed: 'slate',
};

const TRAINER_VARIANT: Record<TrainerStatus, BadgeProps['variant']> = {
  Active: 'emerald',
  Pending: 'amber',
  Inactive: 'slate',
  Suspended: 'rose',
  Removed: 'slate',
};

export const MembershipStatusBadge: React.FC<{ status: MembershipStatus }> = ({ status }) => (
  <Badge variant={MEMBERSHIP_VARIANT[status]} size="sm">{status}</Badge>
);

export const TrainerStatusBadge: React.FC<{ status: TrainerStatus }> = ({ status }) => (
  <Badge variant={TRAINER_VARIANT[status]} size="sm">{status}</Badge>
);

export const InitialsAvatar: React.FC<{ name: string; color: string; size?: number }> = ({ name, color, size = 34 }) => {
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: color,
        color: '#FFFFFF',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: size * 0.34,
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
};
