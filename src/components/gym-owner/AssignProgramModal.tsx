'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import uiStyles from '@/components/ui/ui.module.css';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { localDateKey } from '@/lib/date';
import { GymMembership, Routine } from '@/lib/types';
import { useGymOwner } from './gymOwnerContext';
import { useGymOwnerToast } from './Toast';

interface AssignProgramModalProps {
  isOpen: boolean;
  onClose: () => void;
  routine: Routine | null;
}

const errorTextStyle: React.CSSProperties = { color: '#E11D48', fontSize: '0.75rem' };

export const AssignProgramModal: React.FC<AssignProgramModalProps> = ({ isOpen, onClose, routine }) => {
  const { user } = useAuth();
  const { gymProfile } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const ownerMembership = useMemo(
    () => user?.memberships?.find((m) => m.role === 'OWNER' && m.status === 'ACTIVE'),
    [user],
  );
  const gymId = gymProfile?.id ?? ownerMembership?.gym_id ?? null;

  const [roster, setRoster] = useState<GymMembership[]>([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [clientUserId, setClientUserId] = useState('');
  const [scheduledDate, setScheduledDate] = useState(localDateKey());
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen || !gymId) return;
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (cancelled) return undefined;
        setLoadingRoster(true);
        return api.getMembers(gymId);
      })
      .then((data) => {
        if (!cancelled) setRoster(data?.results || []);
      })
      .catch(() => {
        if (!cancelled) setRoster([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingRoster(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, gymId]);

  const memberOptions = useMemo(
    () => roster.filter((m) => m.role === 'MEMBER' && m.status === 'ACTIVE'),
    [roster],
  );

  const handleClose = () => {
    setClientUserId('');
    setScheduledDate(localDateKey());
    setError('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routine) return;
    if (!gymId) {
      setError('No active gym ownership found for your account.');
      return;
    }
    if (!clientUserId) {
      setError('Select a member to assign this program to');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await api.assignWorkout({
        gym: gymId,
        client: clientUserId,
        routine: routine.id,
        scheduled_date: scheduledDate,
      });
      showToast(`${routine.name} assigned`);
      handleClose();
    } catch (err) {
      const message = err instanceof Error ? err.message : undefined;
      setError(message || 'Failed to assign program. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={routine ? `Assign "${routine.name}"` : 'Assign Program'} size="md">
      <form onSubmit={handleSubmit}>
        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Assign to Member</label>
          <select
            className={uiStyles.select}
            value={clientUserId}
            onChange={(e) => setClientUserId(e.target.value)}
            disabled={loadingRoster}
          >
            <option value="">{loadingRoster ? 'Loading members...' : 'Select a member'}</option>
            {memberOptions.map((m) => (
              <option key={m.id} value={String(m.user?.id ?? '')}>
                {m.user?.full_name || m.user?.email}
              </option>
            ))}
          </select>
        </div>

        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Start Date</label>
          <input
            type="date"
            className={uiStyles.input}
            value={scheduledDate}
            onChange={(e) => setScheduledDate(e.target.value)}
          />
        </div>

        {error && <div style={{ ...errorTextStyle, marginBottom: '0.75rem' }}>{error}</div>}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Assigning...' : 'Assign Program'}</Button>
        </div>
      </form>
    </Modal>
  );
};
