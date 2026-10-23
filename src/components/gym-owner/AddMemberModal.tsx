'use client';

import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import uiStyles from '@/components/ui/ui.module.css';
import { useGymOwner } from './gymOwnerContext';
import { useGymOwnerToast } from './Toast';

interface AddMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Adding a member never silently attaches an existing account — it always
// sends an invitation the recipient must accept (or, for gyms with open
// join disabled, a join request the owner later approves). There is no
// backend "search existing user" endpoint yet, so this is email + branch.
export const AddMemberModal: React.FC<AddMemberModalProps> = ({ isOpen, onClose }) => {
  const { gymProfile, inviteMember } = useGymOwner();
  const { showToast } = useGymOwnerToast();
  const [email, setEmail] = useState('');
  const [branchId, setBranchId] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const branches = gymProfile?.branches || [];

  const handleClose = () => {
    setEmail('');
    setBranchId('');
    setErrors({});
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const nextErrors: Record<string, string> = {};
    if (!email.trim() || !email.includes('@')) nextErrors.email = 'A valid email is required';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await inviteMember(email.trim(), branchId || null);
      showToast(`Invitation sent to ${email}`);
      handleClose();
    } catch (err) {
      setErrors({ email: err instanceof Error ? err.message : 'Could not send the invitation.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add Member" size="sm">
      <form onSubmit={handleSubmit}>
        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Email</label>
          <input
            type="email"
            className={uiStyles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="isha@example.com"
            autoFocus
          />
          {errors.email && <span style={{ color: '#E11D48', fontSize: '0.75rem' }}>{errors.email}</span>}
        </div>

        {branches.length > 0 && (
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Branch (optional)</label>
            <select className={uiStyles.select} value={branchId} onChange={(e) => setBranchId(e.target.value)}>
              <option value="">No specific branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        )}

        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          This sends a FitLog invitation the person must accept before they&apos;re linked to your gym —
          existing accounts are never attached without their consent. The invitation expires in 7 days.
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? 'Sending…' : 'Send Invitation'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
