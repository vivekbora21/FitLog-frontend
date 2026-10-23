'use client';

import React, { useState } from 'react';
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
  const [memberId, setMemberId] = useState<string>(member?.id ?? members?.[0]?.id ?? '');
  const [trainerId, setTrainerId] = useState<string>(member?.trainer?.id ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberId) return;
    assignTrainer(memberId, trainerId || null);
    const trainerName = trainers.find((t) => t.id === trainerId)?.name;
    showToast(trainerName ? `Assigned ${trainerName} to member` : 'Trainer unassigned');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Member to Trainer" size="sm">
      <form onSubmit={handleSubmit}>
        {!member && members && (
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Member</label>
            <select className={uiStyles.select} value={memberId} onChange={(e) => setMemberId(e.target.value)}>
              {members.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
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
            {trainers.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.25rem' }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary">Assign</Button>
        </div>
      </form>
    </Modal>
  );
};
