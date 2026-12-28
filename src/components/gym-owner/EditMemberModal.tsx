'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import uiStyles from '@/components/ui/ui.module.css';
import { useGymOwner } from './gymOwnerContext';
import { useGymOwnerToast } from './Toast';
import { GymOwnerMember } from './gymOwnerTypes';

interface EditMemberModalProps {
  isOpen: boolean;
  onClose: () => void;
  member: GymOwnerMember;
}

// Identity details (name/email/phone) belong to the member's own FitLog
// account and remain read-only here. Gym-managed fields (branch and membership
// plan) can be updated directly by the gym owner.
export const EditMemberModal: React.FC<EditMemberModalProps> = ({ isOpen, onClose, member }) => {
  const { gymProfile, membershipPlans, updateMemberDetails } = useGymOwner();
  const { showToast } = useGymOwnerToast();
  const branches = gymProfile?.branches || [];

  const [branchId, setBranchId] = useState<string>(member.branchId ?? '');
  const [planId, setPlanId] = useState<string>(member.membershipPlanId ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setBranchId(member.branchId ?? '');
      setPlanId(member.membershipPlanId ?? '');
      setError(null);
    });
    return () => {
      active = false;
    };
  }, [isOpen, member]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await updateMemberDetails(member.id, {
        branch: branchId || null,
        membership_plan: planId || null,
      });
      showToast(`Updated gym settings for ${member.name}`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update member settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Member Gym Settings" size="sm">
      <form onSubmit={handleSubmit}>
        {error && (
          <p style={{ color: '#E11D48', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{error}</p>
        )}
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

        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Membership Plan</label>
          <select className={uiStyles.select} value={planId} onChange={(e) => setPlanId(e.target.value)}>
            <option value="">No plan assigned</option>
            {membershipPlans.filter((p) => p.is_active || p.id === planId).map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} — ₹{p.price_inr.toLocaleString('en-IN')}/{p.duration_label}
              </option>
            ))}
          </select>
        </div>

        {branches.length > 0 && (
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Branch</label>
            <select className={uiStyles.select} value={branchId} onChange={(e) => setBranchId(e.target.value)}>
              <option value="">No specific branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        )}

        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
          Identity details belong to the member&apos;s own FitLog account. Plan and branch tags are managed by the gym.
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.25rem' }}>
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
