'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Plus, Users, Inbox, Check, X } from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { Button } from '@/components/ui/Button';
import { MemberTable } from '@/components/gym-owner/MemberTable';
import { Pagination } from '@/components/gym-owner/Pagination';
import { AddMemberModal } from '@/components/gym-owner/AddMemberModal';
import { AssignTrainerModal } from '@/components/gym-owner/AssignTrainerModal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { InitialsAvatar } from '@/components/gym-owner/statusBadge';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import { GymOwnerMember, MembershipStatus } from '@/components/gym-owner/gymOwnerTypes';
import pageStyles from '../gym-owner.module.css';

const PAGE_SIZE = 8;

// Real GymMembership rows are rarely 'Pending' — a row is only created once
// a join request is approved or an invitation accepted. Pending joiners show
// up as GymJoinRequest/GymInvitation instead, in the queue below the table.
type TabKey = 'all' | 'active' | 'suspended' | 'removed';

const TABS: { key: TabKey; label: string; status?: MembershipStatus }[] = [
  { key: 'all', label: 'All Members' },
  { key: 'active', label: 'Active', status: 'Active' },
  { key: 'suspended', label: 'Suspended', status: 'Suspended' },
  { key: 'removed', label: 'Removed', status: 'Removed' },
];

export default function GymOwnerMembersPage() {
  return (
    <Suspense fallback={null}>
      <GymOwnerMembersPageInner />
    </Suspense>
  );
}

function GymOwnerMembersPageInner() {
  const searchParams = useSearchParams();
  const initialTab: TabKey = 'all';
  const initialSearch = searchParams.get('search') ?? '';
  const { members, trainers, joinRequests, membersLoading, suspendMember, reactivateMember, removeMember, approveJoinRequest, rejectJoinRequest } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [search, setSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [trainerFilter, setTrainerFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [reassignMember, setReassignMember] = useState<GymOwnerMember | null>(null);
  const [actionMember, setActionMember] = useState<{ member: GymOwnerMember; kind: 'suspend' | 'reactivate' | 'remove' } | null>(null);
  const [reason, setReason] = useState('');
  const [rejectingRequestId, setRejectingRequestId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const urlSearch = searchParams.get('search') ?? '';
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        setSearch(urlSearch);
        setPage(1);
      }
    });
    return () => {
      active = false;
    };
  }, [urlSearch]);

  const selectedMembers = useMemo(
    () => members.filter((m) => selectedIds.has(m.id)),
    [members, selectedIds],
  );

  const handleBulkSuspend = async () => {
    if (bulkBusy || selectedMembers.length === 0) return;
    const targets = selectedMembers.filter((m) => m.status === 'Active');
    if (targets.length === 0) {
      showToast('Select at least one active member to suspend');
      return;
    }
    setBulkBusy(true);
    try {
      for (const m of targets) {
        await suspendMember(m.id, 'Bulk suspended by gym owner');
      }
      setSelectedIds(new Set());
      showToast(`Suspended ${targets.length} member${targets.length === 1 ? '' : 's'}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Bulk suspend failed');
    } finally {
      setBulkBusy(false);
    }
  };

  const pendingRequests = joinRequests.filter((r) => r.status === 'PENDING');

  const tabCounts = useMemo(() => {
    const counts: Record<TabKey, number> = { all: members.length, active: 0, suspended: 0, removed: 0 };
    members.forEach((m) => {
      if (m.status === 'Active') counts.active += 1;
      if (m.status === 'Suspended') counts.suspended += 1;
      if (m.status === 'Removed') counts.removed += 1;
    });
    return counts;
  }, [members]);

  const filtered = useMemo(() => {
    const tabStatus = TABS.find((t) => t.key === activeTab)?.status;
    const query = search.trim().toLowerCase();
    return members.filter((m) => {
      if (tabStatus && m.status !== tabStatus) return false;
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (trainerFilter === 'unassigned' && m.trainer) return false;
      if (trainerFilter !== 'all' && trainerFilter !== 'unassigned' && m.trainer?.id !== trainerFilter) return false;
      if (query && !(m.name.toLowerCase().includes(query) || m.email.toLowerCase().includes(query) || m.phone.includes(query))) {
        return false;
      }
      return true;
    });
  }, [members, activeTab, statusFilter, trainerFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageMembers = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleTabChange = (key: TabKey) => {
    setActiveTab(key);
    setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) => {
      const allSelected = pageMembers.every((m) => prev.has(m.id));
      const next = new Set(prev);
      pageMembers.forEach((m) => (allSelected ? next.delete(m.id) : next.add(m.id)));
      return next;
    });
  };

  return (
    <div>
      <GymOwnerPageHeader
        title="Members"
        subtitle="Manage your gym members, memberships and training assignments."
        actions={(
          <Button variant="primary" onClick={() => setAddMemberOpen(true)}>
            <Plus size={16} style={{ marginRight: 4 }} /> Add Member
          </Button>
        )}
      />

      <div className={pageStyles.pageTabs}>
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`${pageStyles.pageTab} ${activeTab === tab.key ? pageStyles.pageTabActive : ''}`}
            onClick={() => handleTabChange(tab.key)}
          >
            {tab.label} <span className={pageStyles.pageTabCount}>{tabCounts[tab.key]}</span>
          </button>
        ))}
      </div>

      {pendingRequests.length > 0 && (
        <div className={pageStyles.card} style={{ marginBottom: '1rem' }}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}><Inbox size={16} style={{ marginRight: 6, verticalAlign: -3 }} />Pending Join Requests</h3>
          </div>
          <div className={pageStyles.tableWrap}>
            <table className={pageStyles.table}>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Branch</th>
                  <th>Requested</th>
                  <th style={{ width: 180 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div className={pageStyles.memberCell}>
                        <InitialsAvatar name={r.user.full_name || r.user.email} color="#0F766E" />
                        <span>
                          <span className={pageStyles.memberName}>{r.user.full_name || r.user.email}</span>
                          <span className={pageStyles.memberSub}>{r.user.email}</span>
                        </span>
                      </div>
                    </td>
                    <td>{r.branch_name || 'No preference'}</td>
                    <td>{new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={async () => {
                            try {
                              await approveJoinRequest(r.id);
                              showToast(`${r.user.full_name || r.user.email} approved`);
                            } catch (err) {
                              showToast(err instanceof Error ? err.message : 'Could not approve request');
                            }
                          }}
                        >
                          <Check size={14} /> Approve
                        </Button>
                        <Button variant="secondary" size="sm" onClick={() => setRejectingRequestId(r.id)}>
                          <X size={14} /> Reject
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className={pageStyles.toolbar}>
        <div className={pageStyles.searchBox}>
          <Search size={15} className={pageStyles.searchIcon} />
          <input
            className={pageStyles.searchInput}
            placeholder="Search by name, email, or phone"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select className={pageStyles.filterSelect} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="all">Membership Status</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
          <option value="Removed">Removed</option>
        </select>
        <select className={pageStyles.filterSelect} value={trainerFilter} onChange={(e) => { setTrainerFilter(e.target.value); setPage(1); }}>
          <option value="all">Assigned Trainer</option>
          <option value="unassigned">Unassigned</option>
          {trainers.map((t) => (
            <option key={t.id} value={t.id}>{t.name}</option>
          ))}
        </select>
      </div>

      {selectedIds.size > 0 && (
        <div
          className={pageStyles.card}
          style={{
            marginBottom: '0.75rem',
            padding: '0.65rem 1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {selectedIds.size} member{selectedIds.size === 1 ? '' : 's'} selected
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button variant="secondary" size="sm" onClick={handleBulkSuspend} disabled={bulkBusy}>
              {bulkBusy ? 'Updating...' : 'Suspend Selected'}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setSelectedIds(new Set())} disabled={bulkBusy}>
              Clear Selection
            </Button>
          </div>
        </div>
      )}

      <div className={`${pageStyles.card} ${pageStyles.tableCard}`}>
        {membersLoading ? (
          <div className={pageStyles.emptyState}>
            <span>Loading members…</span>
          </div>
        ) : pageMembers.length > 0 ? (
          <>
            <MemberTable
              members={pageMembers}
              selectedIds={selectedIds}
              onToggleSelect={toggleSelect}
              onToggleSelectAll={toggleSelectAll}
              onSuspend={(m) => { setReason(''); setActionMember({ member: m, kind: 'suspend' }); }}
              onReactivate={(m) => { setReason(''); setActionMember({ member: m, kind: 'reactivate' }); }}
              onRemove={(m) => { setReason(''); setActionMember({ member: m, kind: 'remove' }); }}
              onReassignTrainer={(m) => setReassignMember(m)}
            />
            <Pagination page={currentPage} pageSize={PAGE_SIZE} totalItems={filtered.length} onPageChange={setPage} itemLabel="members" />
          </>
        ) : members.length === 0 ? (
          <div className={pageStyles.emptyState}>
            <Users size={32} />
            <span className={pageStyles.emptyStateTitle}>No members yet</span>
            <span>Add your first member or share your gym&apos;s join link to get started.</span>
            <Button variant="primary" onClick={() => setAddMemberOpen(true)} style={{ marginTop: '0.75rem' }}>
              <Plus size={16} style={{ marginRight: 4 }} /> Add Member
            </Button>
          </div>
        ) : (
          <div className={pageStyles.emptyState}>
            <Users size={32} />
            <span className={pageStyles.emptyStateTitle}>No members match your filters</span>
            <span>Try adjusting your search or filters.</span>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => { setSearch(''); setStatusFilter('all'); setTrainerFilter('all'); setActiveTab('all'); setPage(1); }}
              style={{ marginTop: '0.75rem' }}
            >
              Clear filters
            </Button>
          </div>
        )}
      </div>

      <AddMemberModal isOpen={addMemberOpen} onClose={() => setAddMemberOpen(false)} />

      {reassignMember && (
        <AssignTrainerModal isOpen={!!reassignMember} onClose={() => setReassignMember(null)} member={reassignMember} />
      )}

      {actionMember && (
        <ConfirmModal
          isOpen={!!actionMember}
          onClose={() => setActionMember(null)}
          onConfirm={async () => {
            const { member, kind } = actionMember;
            try {
              if (kind === 'suspend') await suspendMember(member.id, reason);
              else if (kind === 'reactivate') await reactivateMember(member.id);
              else await removeMember(member.id, reason);
              showToast(`${member.name} ${kind === 'suspend' ? 'suspended' : kind === 'reactivate' ? 'reactivated' : 'removed'}`);
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Action failed');
            }
          }}
          title={
            actionMember.kind === 'suspend' ? 'Suspend member?'
              : actionMember.kind === 'reactivate' ? 'Reactivate member?'
              : 'Remove member from gym?'
          }
          description={
            <div>
              <p style={{ marginBottom: actionMember.kind === 'reactivate' ? 0 : '0.75rem' }}>
                {actionMember.kind === 'suspend' && `${actionMember.member.name}'s gym access will be suspended immediately. Their account and history are preserved.`}
                {actionMember.kind === 'reactivate' && `${actionMember.member.name} will regain active access.`}
                {actionMember.kind === 'remove' && `${actionMember.member.name} will be removed from this gym. Their FitLog account, workout history, and any independent subscription are preserved.`}
              </p>
              {actionMember.kind !== 'reactivate' && (
                <textarea
                  className={pageStyles.filterSelect}
                  style={{ width: '100%', minHeight: 64, resize: 'vertical' }}
                  placeholder="Reason (optional)"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              )}
            </div>
          }
          confirmLabel={actionMember.kind === 'suspend' ? 'Suspend' : actionMember.kind === 'reactivate' ? 'Reactivate' : 'Remove'}
          variant={actionMember.kind === 'reactivate' ? 'primary' : 'danger'}
        />
      )}

      {rejectingRequestId && (
        <ConfirmModal
          isOpen={!!rejectingRequestId}
          onClose={() => setRejectingRequestId(null)}
          onConfirm={async () => {
            try {
              await rejectJoinRequest(rejectingRequestId, reason);
              showToast('Join request rejected');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Could not reject request');
            }
          }}
          title="Reject join request?"
          description={
            <textarea
              className={pageStyles.filterSelect}
              style={{ width: '100%', minHeight: 64, resize: 'vertical' }}
              placeholder="Reason (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          }
          confirmLabel="Reject"
          variant="danger"
        />
      )}
    </div>
  );
}
