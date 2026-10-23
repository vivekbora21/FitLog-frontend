'use client';

import React, { useMemo, useState } from 'react';
import { Search, Plus, Dumbbell } from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { Button } from '@/components/ui/Button';
import { TrainerTable } from '@/components/gym-owner/TrainerTable';
import { Pagination } from '@/components/gym-owner/Pagination';
import { InviteTrainerModal } from '@/components/gym-owner/InviteTrainerModal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { GymOwnerTrainer, TrainerStatus } from '@/components/gym-owner/gymOwnerTypes';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import pageStyles from '../gym-owner.module.css';

const PAGE_SIZE = 8;

type TabKey = 'all' | 'active' | 'pending' | 'inactive';

const TABS: { key: TabKey; label: string; status?: TrainerStatus }[] = [
  { key: 'all', label: 'All Trainers' },
  { key: 'active', label: 'Active', status: 'Active' },
  { key: 'pending', label: 'Pending', status: 'Pending' },
  { key: 'inactive', label: 'Inactive', status: 'Inactive' },
];

export default function GymOwnerTrainersPage() {
  const { trainers, suspendMember, reactivateMember } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const [activeTab, setActiveTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');
  const [specializationFilter, setSpecializationFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmTrainer, setConfirmTrainer] = useState<{ trainer: GymOwnerTrainer; nextStatus: TrainerStatus } | null>(null);

  const specializations = useMemo(
    () => Array.from(new Set(trainers.map((t) => t.specialization))).sort(),
    [trainers],
  );

  const tabCounts = useMemo(() => {
    const counts: Record<TabKey, number> = { all: trainers.length, active: 0, pending: 0, inactive: 0 };
    trainers.forEach((t) => {
      if (t.status === 'Active') counts.active += 1;
      if (t.status === 'Pending') counts.pending += 1;
      if (t.status === 'Inactive') counts.inactive += 1;
    });
    return counts;
  }, [trainers]);

  const filtered = useMemo(() => {
    const tabStatus = TABS.find((t) => t.key === activeTab)?.status;
    const query = search.trim().toLowerCase();
    return trainers.filter((t) => {
      if (tabStatus && t.status !== tabStatus) return false;
      if (specializationFilter !== 'all' && t.specialization !== specializationFilter) return false;
      if (query && !(t.name.toLowerCase().includes(query) || t.email.toLowerCase().includes(query))) return false;
      return true;
    });
  }, [trainers, activeTab, specializationFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageTrainers = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div>
      <GymOwnerPageHeader
        title="Trainers"
        subtitle="Manage your gym trainers and their client assignments."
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
        <select className={pageStyles.filterSelect} value={specializationFilter} onChange={(e) => { setSpecializationFilter(e.target.value); setPage(1); }}>
          <option value="all">Specialization</option>
          {specializations.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className={`${pageStyles.card} ${pageStyles.tableCard}`}>
        {pageTrainers.length > 0 ? (
          <>
            <TrainerTable
              trainers={pageTrainers}
              onDeactivate={(t) => setConfirmTrainer({ trainer: t, nextStatus: 'Inactive' })}
              onActivate={(t) => setConfirmTrainer({ trainer: t, nextStatus: 'Active' })}
              onViewProfile={(t) => showToast(`${t.name}'s trainer profile is coming soon`)}
            />
            <Pagination page={currentPage} pageSize={PAGE_SIZE} totalItems={filtered.length} onPageChange={setPage} itemLabel="trainers" />
          </>
        ) : (
          <div className={pageStyles.emptyState}>
            <Dumbbell size={32} />
            <span className={pageStyles.emptyStateTitle}>No trainers match your filters</span>
            <span>Try adjusting your search or filters.</span>
          </div>
        )}
      </div>

      <InviteTrainerModal isOpen={inviteOpen} onClose={() => setInviteOpen(false)} />

      {confirmTrainer && (
        <ConfirmModal
          isOpen={!!confirmTrainer}
          onClose={() => setConfirmTrainer(null)}
          onConfirm={async () => {
            try {
              if (confirmTrainer.nextStatus === 'Inactive') await suspendMember(confirmTrainer.trainer.id);
              else await reactivateMember(confirmTrainer.trainer.id);
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Action failed');
            }
          }}
          title={confirmTrainer.nextStatus === 'Inactive' ? 'Suspend trainer?' : 'Reactivate trainer?'}
          description={
            confirmTrainer.nextStatus === 'Inactive'
              ? `${confirmTrainer.trainer.name} will no longer be assignable to members.`
              : `${confirmTrainer.trainer.name} will be reactivated.`
          }
          confirmLabel={confirmTrainer.nextStatus === 'Inactive' ? 'Suspend' : 'Reactivate'}
          variant={confirmTrainer.nextStatus === 'Inactive' ? 'danger' : 'primary'}
        />
      )}
    </div>
  );
}
