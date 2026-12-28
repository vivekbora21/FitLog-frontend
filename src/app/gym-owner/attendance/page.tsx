'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { CalendarCheck, LogIn, LogOut, Search, Users } from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { StatCard } from '@/components/gym-owner/StatCard';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import uiStyles from '@/components/ui/ui.module.css';
import { localDateKey } from '@/lib/date';
import pageStyles from '../gym-owner.module.css';

export default function GymAttendancePage() {
  const {
    gymProfile,
    members,
    checkIns,
    analytics,
    refreshCheckIns,
    checkInMember,
    checkoutMember,
  } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const [selectedDate, setSelectedDate] = useState(() => localDateKey());
  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);

  const activeMembers = useMemo(
    () => members.filter((m) => m.status === 'Active'),
    [members],
  );
  const branches = gymProfile?.branches || [];

  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedBranchId, setSelectedBranchId] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void refreshCheckIns(selectedDate).catch(() => {});
  }, [selectedDate, refreshCheckIns]);

  const openModal = () => {
    setSelectedMemberId(activeMembers[0]?.id ?? '');
    setSelectedBranchId(activeMembers[0]?.branchId ?? '');
    setNotes('');
    setError(null);
    setModalOpen(true);
  };

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await checkInMember(selectedMemberId, selectedBranchId || null, notes.trim());
      await refreshCheckIns(selectedDate);
      const memberName = activeMembers.find((m) => m.id === selectedMemberId)?.name || 'Member';
      showToast(`${memberName} checked in`);
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record check-in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async (id: string, memberName: string) => {
    try {
      await checkoutMember(id);
      await refreshCheckIns(selectedDate);
      showToast(`${memberName} checked out`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not check out member.');
    }
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return checkIns.filter((ci) => {
      if (branchFilter !== 'all' && ci.branch !== branchFilter) return false;
      if (q && !(ci.member_name.toLowerCase().includes(q) || ci.member_email.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [checkIns, branchFilter, search]);

  const currentlyInCount = checkIns.filter((c) => !c.checked_out_at).length;

  return (
    <div>
      <GymOwnerPageHeader
        title="Attendance & Check-Ins"
        subtitle="Track front-desk check-ins, active floor occupancy, and daily attendance."
        actions={(
          <Button variant="primary" onClick={openModal} disabled={activeMembers.length === 0}>
            <LogIn size={16} style={{ marginRight: 6 }} />
            Check In Member
          </Button>
        )}
      />

      <div className={pageStyles.kpiGrid}>
        <StatCard
          label="Selected Date Check-Ins"
          value={checkIns.length.toLocaleString()}
          change={selectedDate}
          supporting="Recorded visits on date"
          icon={CalendarCheck}
        />
        <StatCard
          label="Currently Checked In"
          value={currentlyInCount.toLocaleString()}
          change={`${analytics?.kpi.todays_checkins ?? 0} today`}
          supporting="Members not yet checked out"
          icon={Users}
        />
        <StatCard
          label="Period Check-Ins"
          value={(analytics?.kpi.checkins_in_period ?? 0).toLocaleString()}
          change={`Last ${analytics?.days ?? 30}d`}
          supporting="Total front-desk visits"
          icon={LogIn}
        />
        <StatCard
          label="Active Members"
          value={activeMembers.length.toLocaleString()}
          change={branches.length ? `${branches.length} branches` : 'Single location'}
          supporting="Eligible for check-in"
          icon={Users}
        />
      </div>

      <div className={pageStyles.toolbar}>
        <div className={pageStyles.searchBox}>
          <Search size={15} className={pageStyles.searchIcon} />
          <input
            className={pageStyles.searchInput}
            placeholder="Search by member name or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <input
          type="date"
          className={pageStyles.filterSelect}
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
          aria-label="Filter attendance date"
        />
        {branches.length > 0 && (
          <select className={pageStyles.filterSelect} value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
            <option value="all">All Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}
      </div>

      <div className={`${pageStyles.card} ${pageStyles.tableCard}`}>
        {filtered.length === 0 ? (
          <div className={pageStyles.emptyState}>
            <CalendarCheck size={32} />
            <span className={pageStyles.emptyStateTitle}>No check-ins on {selectedDate}</span>
            <span>Use &quot;Check In Member&quot; above to record front-desk attendance.</span>
          </div>
        ) : (
          <div className={pageStyles.tableWrap}>
            <table className={pageStyles.table}>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Branch</th>
                  <th>Checked In</th>
                  <th>Status</th>
                  <th>Recorded By</th>
                  <th style={{ width: 130 }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ci) => (
                  <tr key={ci.id}>
                    <td>
                      <div className={pageStyles.memberName}>{ci.member_name}</div>
                      <div className={pageStyles.memberSub}>{ci.member_email}</div>
                    </td>
                    <td>{ci.branch_name || 'Main / Unassigned'}</td>
                    <td>{new Date(ci.checked_in_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                    <td>
                      {ci.checked_out_at ? (
                        <Badge variant="slate" size="sm">
                          Out at {new Date(ci.checked_out_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Badge>
                      ) : (
                        <Badge variant="emerald" size="sm">In Gym</Badge>
                      )}
                    </td>
                    <td>{ci.recorded_by_name || '—'}</td>
                    <td>
                      {!ci.checked_out_at ? (
                        <Button variant="secondary" size="sm" onClick={() => handleCheckOut(ci.id, ci.member_name)}>
                          <LogOut size={13} style={{ marginRight: 4 }} /> Check Out
                        </Button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Check In Member" size="sm">
        <form onSubmit={handleCheckIn}>
          {error && <p style={{ color: '#E11D48', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{error}</p>}
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Member *</label>
            <select
              className={uiStyles.select}
              value={selectedMemberId}
              onChange={(e) => {
                setSelectedMemberId(e.target.value);
                const m = activeMembers.find((item) => item.id === e.target.value);
                if (m) setSelectedBranchId(m.branchId ?? '');
              }}
            >
              {activeMembers.map((m) => (
                <option key={m.id} value={m.id}>{m.name} ({m.email})</option>
              ))}
            </select>
          </div>
          {branches.length > 0 && (
            <div className={uiStyles.inputGroup}>
              <label className={uiStyles.label}>Branch</label>
              <select className={uiStyles.select} value={selectedBranchId} onChange={(e) => setSelectedBranchId(e.target.value)}>
                <option value="">Default / Unspecified</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Notes (optional)</label>
            <input className={uiStyles.input} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Front desk, locker #..." />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.25rem' }}>
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Checking In...' : 'Check In'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
