'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Plus, Dumbbell, Mail, MapPin, Calendar, Users } from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { TrainerTable } from '@/components/gym-owner/TrainerTable';
import { Pagination } from '@/components/gym-owner/Pagination';
import { InviteTrainerModal } from '@/components/gym-owner/InviteTrainerModal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { InitialsAvatar, TrainerStatusBadge } from '@/components/gym-owner/statusBadge';
import { GymOwnerTrainer, TrainerStatus } from '@/components/gym-owner/gymOwnerTypes';
import pageStyles from '../gym-owner.module.css';

const PAGE_SIZE = 8;

type TabKey = 'all' | 'active' | 'pending' | 'suspended' | 'removed';

const TABS: { key: TabKey; label: string; status?: TrainerStatus }[] = [
  { key: 'all', label: 'All Trainers' },
  { key: 'active', label: 'Active', status: 'Active' },
  { key: 'pending', label: 'Pending Invites', status: 'Pending' },
  { key: 'suspended', label: 'Suspended', status: 'Suspended' },
  { key: 'removed', label: 'Removed', status: 'Removed' },
];

export default function GymOwnerTrainersPage() {
  const {
    gymProfile,
    trainers,
    invitations,
    rawTrainerClients,
    suspendMember,
    reactivateMember,
    removeMember,
    revokeInvitation,
    unassignTrainer,
  } = useGymOwner();
  const { showToast } = useGymOwnerToast();
  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<GymOwnerTrainer | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    trainer: GymOwnerTrainer;
    kind: 'suspend' | 'reactivate' | 'remove' | 'revoke';
  } | null>(null);

  const pendingInviteRows = useMemo<GymOwnerTrainer[]>(() => {
    return invitations
      .filter((inv) => inv.role === 'TRAINER' && inv.status === 'PENDING')
      .map((inv) => ({
        id: `inv-${inv.id}`,
        invitationId: inv.id,
        isInvitation: true,
        name: inv.email.split('@')[0],
        email: inv.email,
        avatarColor: '#D97706',
        clients: 0,
        specialization: inv.branch_name || 'All Branches',
        secondaryFocus: 'Pending invitation',
        status: 'Pending',
        joinDate: new Date(inv.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        branchId: inv.branch ?? null,
        branchName: inv.branch_name ?? null,
      }));
  }, [invitations]);

  const combinedRows = useMemo(
    () => [...trainers, ...pendingInviteRows],
    [trainers, pendingInviteRows],
  );

  const branches = gymProfile?.branches || [];

  const tabCounts = useMemo(() => {
    const counts: Record<TabKey, number> = {
      all: combinedRows.length,
      active: 0,
      pending: 0,
      suspended: 0,
      removed: 0,
    };
    combinedRows.forEach((t) => {
      if (t.status === 'Active') counts.active += 1;
      else if (t.status === 'Pending') counts.pending += 1;
      else if (t.status === 'Suspended') counts.suspended += 1;
      else if (t.status === 'Removed') counts.removed += 1;
    });
    return counts;
  }, [combinedRows]);

  const filtered = useMemo(() => {
    const tabStatus = TABS.find((t) => t.key === activeTab)?.status;
    const query = search.trim().toLowerCase();
    return combinedRows.filter((t) => {
      if (tabStatus && t.status !== tabStatus) return false;
      if (branchFilter !== 'all' && (t.branchId ?? '') !== branchFilter) return false;
      if (query && !(t.name.toLowerCase().includes(query) || t.email.toLowerCase().includes(query))) return false;
      return true;
    });
  }, [combinedRows, activeTab, branchFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageTrainers = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const assignedClientsForSelected = useMemo(() => {
    if (!selectedTrainer || selectedTrainer.isInvitation) return [];
    return rawTrainerClients.filter((a) => a.is_active && a.trainer_membership === selectedTrainer.id);
  }, [rawTrainerClients, selectedTrainer]);

  return (
    <div>
      <GymOwnerPageHeader
        title="Trainers"
        subtitle="Manage your gym trainers, pending invites, and client assignments."
        actions={(
          <Button variant="primary" onClick={() => setInviteOpen(true)}>
            <Plus size={16} style={{ marginRight: 4 }} /> Invite Trainer
          </Button>
        )}
      />

      <div className={pageStyles.pageTabs}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`${pageStyles.pageTab} ${activeTab === tab.key ? pageStyles.pageTabActive : ''}`}
            onClick={() => { setActiveTab(tab.key); setPage(1); }}
          >
            {tab.label} <span className={pageStyles.pageTabCount}>{tabCounts[tab.key]}</span>
          </button>
        ))}
      </div>

      <div className={pageStyles.toolbar}>
        <div className={pageStyles.searchBox}>
          <Search size={15} className={pageStyles.searchIcon} />
          <input
            className={pageStyles.searchInput}
            placeholder="Search trainers by name or email"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        {branches.length > 0 && (
          <select className={pageStyles.filterSelect} value={branchFilter} onChange={(e) => { setBranchFilter(e.target.value); setPage(1); }}>
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className={`${pageStyles.card} ${pageStyles.tableCard}`}>
        {pageTrainers.length > 0 ? (
          <>
            <TrainerTable
              trainers={pageTrainers}
              onSuspend={(t) => setConfirmAction({ trainer: t, kind: 'suspend' })}
              onReactivate={(t) => setConfirmAction({ trainer: t, kind: 'reactivate' })}
              onRemove={(t) => setConfirmAction({ trainer: t, kind: 'remove' })}
              onRevokeInvite={(t) => setConfirmAction({ trainer: t, kind: 'revoke' })}
              onViewProfile={(t) => {
                if (!t.isInvitation) setSelectedTrainer(t);
              }}
            />
            <Pagination page={currentPage} pageSize={PAGE_SIZE} totalItems={filtered.length} onPageChange={setPage} itemLabel="trainers" />
          </>
        ) : (
          <div className={pageStyles.emptyState}>
            <Dumbbell size={32} />
            <span className={pageStyles.emptyStateTitle}>No trainers match your filters</span>
            <span>Try adjusting your search or invite a trainer above.</span>
          </div>
        )}
      </div>

      <InviteTrainerModal isOpen={inviteOpen} onClose={() => setInviteOpen(false)} />

      <Modal
        isOpen={!!selectedTrainer}
        onClose={() => setSelectedTrainer(null)}
        title="Trainer Profile"
        size="md"
      >
        {selectedTrainer && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
              <InitialsAvatar name={selectedTrainer.name} color={selectedTrainer.avatarColor} size={46} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>{selectedTrainer.name}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  <Mail size={13} /> {selectedTrainer.email}
                </div>
              </div>
              <TrainerStatusBadge status={selectedTrainer.status} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.75rem' }}>
              <div style={{ padding: '0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={12} /> Branch
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginTop: 2 }}>{selectedTrainer.branchName || 'All Branches'}</div>
              </div>
              <div style={{ padding: '0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Users size={12} /> Assigned Clients
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginTop: 2 }}>{assignedClientsForSelected.length}</div>
              </div>
              <div style={{ padding: '0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Calendar size={12} /> Joined
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', marginTop: 2 }}>{selectedTrainer.joinDate}</div>
              </div>
            </div>

            <div>
              <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
                Active Client Assignments
              </h4>
              {assignedClientsForSelected.length === 0 ? (
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                  No members currently assigned to this trainer.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: 210, overflowY: 'auto' }}>
                  {assignedClientsForSelected.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.5rem 0.65rem',
                        borderRadius: 'var(--radius-sm)',
                        border: '1px solid var(--border-subtle)',
                        fontSize: '0.8125rem',
                      }}
                    >
                      <div>
                        <Link
                          href={`/gym-owner/members/${a.client_membership}`}
                          style={{ fontWeight: 600, color: 'var(--color-primary)', textDecoration: 'none' }}
                          onClick={() => setSelectedTrainer(null)}
                        >
                          {a.client_name}
                        </Link>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{a.client_email}</div>
                      </div>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={async () => {
                          try {
                            await unassignTrainer(a.id);
                            showToast(`Unassigned ${a.client_name}`);
                          } catch (err) {
                            showToast(err instanceof Error ? err.message : 'Failed to unassign client');
                          }
                        }}
                      >
                        Unassign
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', paddingTop: '0.25rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {selectedTrainer.status === 'Active' ? (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      const t = selectedTrainer;
                      setSelectedTrainer(null);
                      setConfirmAction({ trainer: t, kind: 'suspend' });
                    }}
                  >
                    Suspend
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      const t = selectedTrainer;
                      setSelectedTrainer(null);
                      setConfirmAction({ trainer: t, kind: 'reactivate' });
                    }}
                  >
                    Reactivate
                  </Button>
                )}
              </div>
              <Button variant="secondary" onClick={() => setSelectedTrainer(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      {confirmAction && (
        <ConfirmModal
          isOpen={!!confirmAction}
          onClose={() => setConfirmAction(null)}
          onConfirm={async () => {
            const { trainer, kind } = confirmAction;
            try {
              if (kind === 'revoke' && trainer.invitationId) {
                await revokeInvitation(trainer.invitationId);
                showToast(`Revoked invitation for ${trainer.email}`);
              } else if (kind === 'suspend') {
                await suspendMember(trainer.id);
                showToast(`${trainer.name} suspended`);
              } else if (kind === 'reactivate') {
                await reactivateMember(trainer.id);
                showToast(`${trainer.name} reactivated`);
              } else if (kind === 'remove') {
                await removeMember(trainer.id);
                showToast(`${trainer.name} removed from gym`);
              }
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Action failed');
            }
          }}
          title={
            confirmAction.kind === 'revoke' ? 'Revoke trainer invitation?'
              : confirmAction.kind === 'suspend' ? 'Suspend trainer?'
              : confirmAction.kind === 'reactivate' ? 'Reactivate trainer?'
              : 'Remove trainer from gym?'
          }
          description={
            confirmAction.kind === 'revoke'
              ? `The pending invitation for ${confirmAction.trainer.email} will no longer be valid.`
              : confirmAction.kind === 'suspend'
                ? `${confirmAction.trainer.name} will lose trainer access and active client assignments will be deactivated.`
                : confirmAction.kind === 'reactivate'
                  ? `${confirmAction.trainer.name} will regain active trainer status at this gym.`
                  : `${confirmAction.trainer.name} will be removed from your gym roster.`
          }
          confirmLabel={
            confirmAction.kind === 'revoke' ? 'Revoke Invite'
              : confirmAction.kind === 'suspend' ? 'Suspend'
              : confirmAction.kind === 'reactivate' ? 'Reactivate'
              : 'Remove'
          }
          variant={confirmAction.kind === 'reactivate' ? 'primary' : 'danger'}
        />
      )}
    </div>
  );
}
