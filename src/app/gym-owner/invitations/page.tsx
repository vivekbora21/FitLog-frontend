'use client';

import React, { useState } from 'react';
import { Mail, Ban } from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { InitialsAvatar } from '@/components/gym-owner/statusBadge';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import pageStyles from '@/app/gym-owner/gym-owner.module.css';

const STATUS_VARIANT: Record<string, 'emerald' | 'amber' | 'rose' | 'slate'> = {
  PENDING: 'amber',
  ACCEPTED: 'emerald',
  DECLINED: 'rose',
  EXPIRED: 'slate',
  REVOKED: 'slate',
};

// Real GymInvitation records sent to join as a MEMBER or TRAINER (see
// GymInvitationViewSet). Pending join requests (user-initiated) live on the
// Members page instead — a different workflow with its own approve/reject.
export default function InvitationsPage() {
  const { invitations, revokeInvitation, membersLoading } = useGymOwner();
  const { showToast } = useGymOwnerToast();
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const sorted = [...invitations].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div>
      <GymOwnerPageHeader title="Invitations" subtitle="Invitations sent to join as a member or trainer." />
      <div className={`${pageStyles.card} ${pageStyles.tableCard}`}>
        {membersLoading ? (
          <div className={pageStyles.emptyState}><span>Loading invitations…</span></div>
        ) : sorted.length > 0 ? (
          <div className={pageStyles.tableWrap}>
            <table className={pageStyles.table}>
              <thead>
                <tr>
                  <th>Recipient</th>
                  <th>Role</th>
                  <th>Branch</th>
                  <th>Invited By</th>
                  <th>Expires</th>
                  <th>Status</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((inv) => (
                  <tr key={inv.id}>
                    <td>
                      <div className={pageStyles.memberCell}>
                        <InitialsAvatar name={inv.email} color="#0E7490" />
                        <span className={pageStyles.memberName}>{inv.email}</span>
                      </div>
                    </td>
                    <td>{inv.role}</td>
                    <td>{inv.branch_name || '—'}</td>
                    <td>{inv.invited_by_name}</td>
                    <td>{new Date(inv.expires_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td><Badge variant={STATUS_VARIANT[inv.status] || 'slate'} size="sm">{inv.status}</Badge></td>
                    <td>
                      {inv.status === 'PENDING' && (
                        <Button variant="secondary" size="sm" onClick={() => setRevokingId(inv.id)}>
                          <Ban size={13} /> Revoke
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={pageStyles.emptyState}>
            <Mail size={32} />
            <span className={pageStyles.emptyStateTitle}>No invitations yet</span>
            <span>Invite a member or trainer to see it here.</span>
          </div>
        )}
      </div>

      {revokingId && (
        <ConfirmModal
          isOpen={!!revokingId}
          onClose={() => setRevokingId(null)}
          onConfirm={async () => {
            try {
              await revokeInvitation(revokingId);
              showToast('Invitation revoked');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Could not revoke invitation');
            }
          }}
          title="Revoke this invitation?"
          description="The recipient will no longer be able to accept it."
          confirmLabel="Revoke"
          variant="danger"
        />
      )}
    </div>
  );
}
