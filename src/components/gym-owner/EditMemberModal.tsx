'use client';

import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import uiStyles from '@/components/ui/ui.module.css';
import { GymOwnerMember } from './gymOwnerTypes';

interface EditMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: GymOwnerMember;
}

// A gym owner never edits a member's own identity (name/email/phone) — that
// belongs to the member's own FitLog account, not gym-owned data. This is a
// read-only identity summary; trainer (re)assignment is its own action via
// AssignTrainerModal, since that's the one thing an owner legitimately
// manages here.
export const EditMemberModal: React.FC<EditMemberModalProps> = ({ isOpen, onClose, member }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Member Details" size="sm">
      <div className={uiStyles.inputGroup}>
        <label className={uiStyles.label}>Full Name</label>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{member.name}</p>
      </div>
      <div className={uiStyles.inputGroup}>
        <label className={uiStyles.label}>Email</label>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{member.email}</p>
      </div>
      {member.phone && (
        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Phone</label>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-primary)' }}>{member.phone}</p>
        </div>
      )}
      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
        Identity details belong to the member&apos;s own FitLog account and can&apos;t be edited here.
        Use &quot;Change Trainer&quot; to manage their trainer assignment.
      </p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '0.25rem' }}>
        <Button type="button" variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </Modal>
  );
};
