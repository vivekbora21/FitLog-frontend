'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Users,
  BadgeCheck,
  Dumbbell,
  CalendarCheck,
  UserPlus,
  Mail,
  UserX,
  AlertTriangle,
  UserCog,
  ClipboardList,
  LucideIcon,
} from 'lucide-react';
import { api } from '@/lib/api';
import { AuditLog } from '@/lib/types';
import { KpiSnapshot } from '@/components/gym-owner/gymOwnerTypes';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { formatRelativeTime, hoursSince } from '@/lib/date';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { StatCard } from '@/components/gym-owner/StatCard';
import { MemberGrowthChart } from '@/components/gym-owner/charts/MemberGrowthChart';
import { DonutChart } from '@/components/gym-owner/charts/DonutChart';
import { AddMemberModal } from '@/components/gym-owner/AddMemberModal';
import { InviteTrainerModal } from '@/components/gym-owner/InviteTrainerModal';
import { AssignTrainerModal } from '@/components/gym-owner/AssignTrainerModal';
import { CreateWorkoutPlanModal } from '@/components/gym-owner/CreateWorkoutPlanModal';
import pageStyles from '../gym-owner.module.css';
import styles from './dashboard.module.css';

const DATE_RANGES: { value: 7 | 30 | 90; label: string }[] = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
];

const KPI_CARDS: { key: keyof KpiSnapshot; label: string; icon: LucideIcon }[] = [
  { key: 'totalMembers', label: 'Total Members', icon: Users },
  { key: 'activeMemberships', label: 'Active Memberships', icon: BadgeCheck },
  { key: 'trainers', label: 'Active Trainers', icon: Dumbbell },
  { key: 'newSignups', label: 'New Signups', icon: CalendarCheck },
];

const ACTIVITY_ICON = {
  signup: UserPlus,
  suspended: AlertTriangle,
  removed: UserX,
  joinRequest: ClipboardList,
  invitation: Mail,
};

export default function GymOwnerDashboardPage() {
  const {
    gymProfile,
    kpi,
    memberGrowth,
    membershipStatusBreakdown,
    recentActivity,
    pendingJoinRequests,
    members,
    analyticsDays,
    setAnalyticsDays,
  } = useGymOwner();
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [inviteTrainerOpen, setInviteTrainerOpen] = useState(false);
  const [assignTrainerOpen, setAssignTrainerOpen] = useState(false);
  const [createPlanOpen, setCreatePlanOpen] = useState(false);

  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const totalStatusCount = membershipStatusBreakdown.reduce((acc, s) => acc + s.count, 0);

  const openFullActivity = async () => {
    setActivityModalOpen(true);
    if (!gymProfile?.id) return;
    setLoadingLogs(true);
    try {
      const res = await api.getAuditLogs(gymProfile.id);
      setAuditLogs(res.results || []);
    } catch {
      setAuditLogs([]);
    } finally {
      setLoadingLogs(false);
    }
  };

  return (
    <div>
      <GymOwnerPageHeader
        title="Dashboard"
        subtitle="Overview of your gym's members, trainers and performance."
        actions={(
          <select
            className={styles.dateSelect}
            value={analyticsDays}
            onChange={(e) => setAnalyticsDays(Number(e.target.value) as 7 | 30 | 90)}
          >
            {DATE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        )}
      />

      <div className={pageStyles.kpiGrid}>
        {KPI_CARDS.map(({ key, label, icon }) => {
          const metric = kpi[key];
          return (
            <StatCard
              key={key}
              label={label}
              value={metric.value.toLocaleString()}
              change={metric.change}
              supporting={metric.supporting}
              icon={icon}
            />
          );
        })}
      </div>

      <div className={styles.chartsGrid}>
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Member Growth</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last {analyticsDays} days</span>
          </div>
          <div className={pageStyles.cardPad}>
            <MemberGrowthChart data={memberGrowth} />
          </div>
        </div>

        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Membership Status</h3>
          </div>
          <div className={pageStyles.cardPad}>
            <DonutChart
              slices={membershipStatusBreakdown.map((s) => ({ label: s.status, value: s.count, color: s.color }))}
              centerValue={String(totalStatusCount)}
              centerLabel="Members"
            />
          </div>
        </div>
      </div>

      <div className={styles.lowerGrid}>
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Recent Activity</h3>
            <button
              type="button"
              className={pageStyles.viewAllLink}
              style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
              onClick={openFullActivity}
            >
              View all
            </button>
          </div>
          <div className={styles.activityList}>
            {recentActivity.map((item) => {
              const Icon = ACTIVITY_ICON[item.kind];
              return (
                <div className={styles.activityItem} key={item.id}>
                  <div className={styles.activityIcon}>
                    <Icon size={15} />
                  </div>
                  <div>
                    <div className={styles.activityText}>
                      <strong>{item.memberName}</strong> {item.description}
                    </div>
                    <div className={styles.activityTime}>{item.timestamp}</div>
                  </div>
                </div>
              );
            })}
            {recentActivity.length === 0 && (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                No recent activity yet.
              </div>
            )}
          </div>
        </div>

        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Pending Join Requests</h3>
            <Link href="/gym-owner/members" className={pageStyles.viewAllLink}>View all</Link>
          </div>
          <div>
            {pendingJoinRequests.map((request) => {
              const hoursPending = hoursSince(request.created_at);
              return (
                <div className={styles.expiringRow} key={request.id}>
                  <div>
                    <span className={styles.expiringName}>{request.user?.full_name || request.user?.email}</span>
                    <span className={styles.expiringPlan}>{request.branch_name || request.gym_name}</span>
                  </div>
                  <span className={`${styles.expiringBadge} ${hoursPending >= 48 ? styles.expiringBadgeUrgent : ''}`}>
                    {formatRelativeTime(request.created_at)}
                  </span>
                </div>
              );
            })}
            {pendingJoinRequests.length === 0 && (
              <div style={{ padding: '1.5rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                No pending join requests.
              </div>
            )}
          </div>
        </div>

        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Quick Actions</h3>
          </div>
          <div className={styles.quickActions}>
            <button className={styles.quickActionBtn} onClick={() => setAddMemberOpen(true)}>
              <span className={styles.quickActionIcon}><UserPlus size={15} /></span>
              Add Member
            </button>
            <button className={styles.quickActionBtn} onClick={() => setInviteTrainerOpen(true)}>
              <span className={styles.quickActionIcon}><Dumbbell size={15} /></span>
              Invite Trainer
            </button>
            <button className={styles.quickActionBtn} onClick={() => setAssignTrainerOpen(true)}>
              <span className={styles.quickActionIcon}><UserCog size={15} /></span>
              Assign Member to Trainer
            </button>
            <button className={styles.quickActionBtn} onClick={() => setCreatePlanOpen(true)}>
              <span className={styles.quickActionIcon}><ClipboardList size={15} /></span>
              Create Workout Plan
            </button>
          </div>
        </div>
      </div>

      <AddMemberModal isOpen={addMemberOpen} onClose={() => setAddMemberOpen(false)} />
      <InviteTrainerModal isOpen={inviteTrainerOpen} onClose={() => setInviteTrainerOpen(false)} />
      <AssignTrainerModal isOpen={assignTrainerOpen} onClose={() => setAssignTrainerOpen(false)} members={members} />
      <CreateWorkoutPlanModal isOpen={createPlanOpen} onClose={() => setCreatePlanOpen(false)} />

      <Modal isOpen={activityModalOpen} onClose={() => setActivityModalOpen(false)} title="Gym Activity Audit Trail" size="md">
        {loadingLogs ? (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Loading audit logs...</p>
        ) : auditLogs.length === 0 ? (
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>No audit log events recorded yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', maxHeight: '58vh', overflowY: 'auto' }}>
            {auditLogs.map((log) => (
              <div
                key={log.id}
                style={{
                  padding: '0.65rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: '0.75rem',
                  fontSize: '0.8125rem',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--text-primary)' }}>{log.action.replace(/_/g, ' ')}</strong>
                  <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                    by {log.actor_name} · {log.resource_type}
                  </div>
                </div>
                <span style={{ color: 'var(--text-muted)', whiteSpace: 'nowrap', fontSize: '0.75rem' }}>
                  {formatRelativeTime(log.created_at)}
                </span>
              </div>
            ))}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
          <Button type="button" variant="secondary" onClick={() => setActivityModalOpen(false)}>Close</Button>
        </div>
      </Modal>
    </div>
  );
}
