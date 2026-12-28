'use client';

import React from 'react';
import type { AdminGym, AdminUserDetail } from '@/components/admin/adminTypes';
import { Button } from '@/components/ui/Button';
import styles from '@/app/admin/users/[id]/profile.module.css';

interface EditFormState {
  name: string;
  email: string;
  phone: string;
  platformRole: string;
}

interface SuspendMemState {
  isOpen: boolean;
  membershipId: string;
  gymName: string;
  currentStatus: string;
}

interface AssignGymFormState {
  gymId: string;
  role: string;
}

interface UserDetailModalsProps {
  profileData: AdminUserDetail;
  gyms: AdminGym[];
  isSelf?: boolean;
  submitting?: boolean;
  modalError?: string | null;
  editModalOpen: boolean;
  onCloseEdit: () => void;
  editForm: EditFormState;
  setEditForm: React.Dispatch<React.SetStateAction<EditFormState>>;
  onSaveEdit: (e: React.FormEvent) => void;
  deactivateModalOpen: boolean;
  onCloseDeactivate: () => void;
  deactivateReason: string;
  setDeactivateReason: (val: string) => void;
  onConfirmDeactivate: () => void;
  suspendMemModal: SuspendMemState;
  onCloseSuspendMem: () => void;
  onConfirmSuspendMem: () => void;
  cancelSubModalOpen: boolean;
  onCloseCancelSub: () => void;
  onConfirmToggleSub: () => void;
  assignGymModalOpen: boolean;
  onCloseAssignGym: () => void;
  assignGymForm: AssignGymFormState;
  setAssignGymForm: React.Dispatch<React.SetStateAction<AssignGymFormState>>;
  onConfirmAssignGym: (e: React.FormEvent) => void;
}

export function UserDetailModals({
  profileData,
  gyms,
  isSelf = false,
  submitting = false,
  modalError = null,
  editModalOpen,
  onCloseEdit,
  editForm,
  setEditForm,
  onSaveEdit,
  deactivateModalOpen,
  onCloseDeactivate,
  deactivateReason,
  setDeactivateReason,
  onConfirmDeactivate,
  suspendMemModal,
  onCloseSuspendMem,
  onConfirmSuspendMem,
  cancelSubModalOpen,
  onCloseCancelSub,
  onConfirmToggleSub,
  assignGymModalOpen,
  onCloseAssignGym,
  assignGymForm,
  setAssignGymForm,
  onConfirmAssignGym,
}: UserDetailModalsProps) {
  return (
    <>
      {editModalOpen && (
        <div className={styles.modalBackdrop} onClick={onCloseEdit}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Edit User Account</h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={onCloseEdit}
              >
                ✕
              </button>
            </div>

            <form onSubmit={onSaveEdit}>
              <div className={styles.modalBody}>
                {modalError && (
                  <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '6px', padding: '0.65rem 0.75rem', fontSize: '0.8125rem', color: '#B91C1C' }}>
                    {modalError}
                  </div>
                )}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Full Name</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Email Address</label>
                  <input
                    type="email"
                    className={styles.formInput}
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Phone Number</label>
                  <input
                    type="tel"
                    className={styles.formInput}
                    placeholder="+1 (555) 000-0000"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                  <span className={styles.formHelp}>Optional contact number</span>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Platform Role</label>
                  <select
                    className={styles.formInput}
                    value={editForm.platformRole}
                    disabled={isSelf}
                    onChange={(e) => setEditForm({ ...editForm, platformRole: e.target.value })}
                  >
                    <option value="Member">Member</option>
                    <option value="Trainer">Trainer</option>
                    <option value="Gym Owner">Gym Owner</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                  {isSelf && (
                    <span className={styles.formHelp}>You cannot remove your own Super Admin role.</span>
                  )}
                </div>
              </div>

              <div className={styles.modalFooter}>
                <Button variant="secondary" type="button" onClick={onCloseEdit} disabled={submitting}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deactivateModalOpen && (
        <div className={styles.modalBackdrop} onClick={onCloseDeactivate}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {profileData.status === 'Active' ? 'Deactivate User Account' : 'Reactivate User Account'}
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={onCloseDeactivate}
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              <p style={{ fontSize: '0.875rem', color: '#334155', margin: 0, lineHeight: 1.5, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                {profileData.status === 'Active' ? (
                  <>
                    Are you sure you want to deactivate <strong>{profileData.name}</strong> ({profileData.email})?
                    The user will be immediately blocked from signing into FitLog on mobile and web.
                  </>
                ) : (
                  <>
                    Reactivate <strong>{profileData.name}</strong> ({profileData.email})?
                    The user will regain login access immediately.
                  </>
                )}
              </p>

              <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '6px', padding: '0.75rem', fontSize: '0.75rem', color: '#92400E' }}>
                <strong>Important Distinction:</strong> Account deactivation disables platform authentication.
                Gym memberships and recurring subscriptions are separate and can be suspended independently.
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Reason / Audit Note</label>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder="e.g. Requested by user, policy violation, account audit..."
                  value={deactivateReason}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={onCloseDeactivate}>
                Cancel
              </Button>
              <Button
                variant={profileData.status === 'Active' ? 'danger' : 'primary'}
                onClick={onConfirmDeactivate}
              >
                {profileData.status === 'Active' ? 'Confirm Deactivation' : 'Confirm Reactivation'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {suspendMemModal.isOpen && (
        <div className={styles.modalBackdrop} onClick={onCloseSuspendMem}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {suspendMemModal.currentStatus === 'Active'
                  ? 'Suspend Gym Membership'
                  : 'Reactivate Gym Membership'}
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={onCloseSuspendMem}
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              <p style={{ fontSize: '0.875rem', color: '#334155', margin: 0, lineHeight: 1.5 }}>
                {suspendMemModal.currentStatus === 'Active' ? (
                  <>
                    Are you sure you want to suspend this user&apos;s membership at{' '}
                    <strong>{suspendMemModal.gymName}</strong>?
                  </>
                ) : (
                  <>
                    Reactivate this user&apos;s membership at{' '}
                    <strong>{suspendMemModal.gymName}</strong>?
                  </>
                )}
              </p>

              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '6px', padding: '0.75rem', fontSize: '0.75rem', color: '#047857' }}>
                <strong>Scope Note:</strong> This affects only access to {suspendMemModal.gymName}.
                The user&apos;s FitLog platform account will remain active.
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={onCloseSuspendMem}>
                Cancel
              </Button>
              <Button
                variant={suspendMemModal.currentStatus === 'Active' ? 'danger' : 'primary'}
                onClick={onConfirmSuspendMem}
              >
                {suspendMemModal.currentStatus === 'Active' ? 'Suspend Membership' : 'Reactivate Membership'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {cancelSubModalOpen && (
        <div className={styles.modalBackdrop} onClick={onCloseCancelSub}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {profileData.subscription.isPremium ? 'Cancel Personal Subscription' : 'Grant Personal Pro'}
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={onCloseCancelSub}
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              <p style={{ fontSize: '0.875rem', color: '#334155', margin: 0, lineHeight: 1.5 }}>
                {profileData.subscription.isPremium ? (
                  <>
                    Cancel the Personal Pro subscription for <strong>{profileData.name}</strong>?
                    The user will revert to the free tier at the end of the current billing cycle.
                  </>
                ) : (
                  <>
                    Grant Personal Pro platform features to <strong>{profileData.name}</strong>?
                    They will immediately receive full workout planning, macro targets, and export features.
                  </>
                )}
              </p>

              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '6px', padding: '0.75rem', fontSize: '0.75rem', color: '#1E40AF' }}>
                <strong>Separation of Concerns:</strong> Modifying personal subscription does NOT
                deactivate the user&apos;s account or remove their gym memberships.
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={onCloseCancelSub}>
                Cancel
              </Button>
              <Button
                variant={profileData.subscription.isPremium ? 'danger' : 'primary'}
                onClick={onConfirmToggleSub}
              >
                {profileData.subscription.isPremium ? 'Confirm Cancellation' : 'Grant Premium'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {assignGymModalOpen && (
        <div className={styles.modalBackdrop} onClick={onCloseAssignGym}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Link User to Gym</h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={onCloseAssignGym}
              >
                ✕
              </button>
            </div>

            <form onSubmit={onConfirmAssignGym}>
              <div className={styles.modalBody}>
                {modalError && (
                  <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '6px', padding: '0.65rem 0.75rem', fontSize: '0.8125rem', color: '#B91C1C' }}>
                    {modalError}
                  </div>
                )}
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Select Gym</label>
                  <select
                    className={styles.formInput}
                    value={assignGymForm.gymId}
                    onChange={(e) => setAssignGymForm({ ...assignGymForm, gymId: e.target.value })}
                    required
                  >
                    <option value="">-- Choose Gym --</option>
                    {gyms.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.city || 'Main'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Membership Role</label>
                  <select
                    className={styles.formInput}
                    value={assignGymForm.role}
                    onChange={(e) => setAssignGymForm({ ...assignGymForm, role: e.target.value })}
                  >
                    <option value="MEMBER">Gym Member</option>
                    <option value="TRAINER">Trainer / Coach</option>
                    <option value="OWNER">Gym Owner</option>
                  </select>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <Button variant="secondary" type="button" onClick={onCloseAssignGym} disabled={submitting}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={!assignGymForm.gymId || submitting}>
                  {submitting ? 'Linking...' : 'Confirm Link'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
