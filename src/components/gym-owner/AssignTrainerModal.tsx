'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import uiStyles from '@/components/ui/ui.module.css';
import { useGymOwner } from './gymOwnerContext';
import { useGymOwnerToast } from './Toast';
import { GymOwnerMember } from './gymOwnerTypes';

interface AssignTrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  // When no member is pre-selected (dashboard quick action), the owner picks one from the list.
  member?: GymOwnerMember | null;
  members?: GymOwnerMember[];
}

export const AssignTrainerModal: React.FC<AssignTrainerModalProps> = ({ isOpen, onClose, member, members }) => {
  const { trainers, assignTrainer } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const activeMembers = useMemo(
    () => (members || []).filter((m) => m.status === 'Active'),
    [members],
  );
  const activeTrainers = useMemo(
    () => trainers.filter((t) => t.status === 'Active'),
    [trainers],
  );

  const [memberId, setMemberId] = useState<string>(member?.id ?? activeMembers[0]?.id ?? '');
  const [trainerId, setTrainerId] = useState<string>(member?.trainer?.id ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setMemberId(member?.id ?? activeMembers[0]?.id ?? '');
      setTrainerId(member?.trainer?.id ?? '');
      setError(null);
    });
    return () => {
      active = false;
    };
  }, [isOpen, member, activeMembers]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId || saving) return;
    setSaving(true);
    setError(null);
    try {
      await assignTrainer(memberId, trainerId || null);
      const trainerName = activeTrainers.find((t) => t.id === trainerId)?.name;
      showToast(trainerName ? `Assigned ${trainerName} to member` : 'Trainer unassigned');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update trainer assignment.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Member to Trainer" size="sm">
      <form onSubmit={handleSubmit}>
        {error && (
          <p style={{ color: '#E11D48', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{error}</p>
        )}
        {!member && (
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Member</label>
            {activeMembers.length === 0 ? (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                No active members yet. Invite or approve a member first.
              </p>
            ) : (
              <select className={uiStyles.select} value={memberId} onChange={(e) => setMemberId(e.target.value)}>
                {activeMembers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            )}
          </div>
        )}
        {member && (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            Assigning a trainer for <strong style={{ color: 'var(--text-primary)' }}>{member.name}</strong>.
          </p>
        )}
        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Trainer</label>
          <select className={uiStyles.select} value={trainerId} onChange={(e) => setTrainerId(e.target.value)}>
            <option value="">Unassigned</option>
            {activeTrainers.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.25rem' }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving || (!member && activeMembers.length === 0)}>
            {saving ? 'Saving...' : 'Assign'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
