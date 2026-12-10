'use client';

import React, { useMemo, useState } from 'react';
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
import { KpiSnapshot } from '@/components/gym-owner/gymOwnerTypes';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { formatRelativeTime, hoursSince } from '@/lib/date';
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

const formatRangeLabel = (start: Date, end: Date) => {
  const fmt = (d: Date) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `${fmt(start)} - ${fmt(end)}`;
};

// Computed from the real current date (not hardcoded) — matches the
// Monday-start week convention used elsewhere in the app (see the Member
// Dashboard's "Week N" calculation in app/app/page.tsx).
function buildDateRanges(now: Date) {
  const dayOfWeek = (now.getDay() + 6) % 7; // Mon = 0, Sun = 6
  const mondayThisWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dayOfWeek);
  const sundayThisWeek = new Date(mondayThisWeek.getFullYear(), mondayThisWeek.getMonth(), mondayThisWeek.getDate() + 6);
  const mondayLastWeek = new Date(mondayThisWeek.getFullYear(), mondayThisWeek.getMonth(), mondayThisWeek.getDate() - 7);
  const sundayLastWeek = new Date(mondayThisWeek.getFullYear(), mondayThisWeek.getMonth(), mondayThisWeek.getDate() - 1);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  return [
    { value: 'this-week', label: formatRangeLabel(mondayThisWeek, sundayThisWeek) },
    { value: 'last-week', label: formatRangeLabel(mondayLastWeek, sundayLastWeek) },
    { value: 'this-month', label: formatRangeLabel(monthStart, monthEnd) },
    { value: 'last-30', label: 'Last 30 days' },
  ];
}

const KPI_CARDS: { key: keyof KpiSnapshot; label: string; icon: LucideIcon }[] = [
  { key: 'totalMembers', label: 'Total Members', icon: Users },
  { key: 'activeMemberships', label: 'Active Memberships', icon: BadgeCheck },
  { key: 'trainers', label: 'Trainers', icon: Dumbbell },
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
  const { kpi, memberGrowth, membershipStatusBreakdown, recentActivity, pendingJoinRequests, members } = useGymOwner();
  const dateRanges = useMemo(() => buildDateRanges(new Date()), []);
  const [dateRange, setDateRange] = useState('this-week');
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [inviteTrainerOpen, setInviteTrainerOpen] = useState(false);
  const [assignTrainerOpen, setAssignTrainerOpen] = useState(false);
  const [createPlanOpen, setCreatePlanOpen] = useState(false);

  const totalStatusCount = membershipStatusBreakdown.reduce((acc, s) => acc + s.count, 0);

  return (
    <div>
      <GymOwnerPageHeader
        title="Dashboard"
        subtitle="Overview of your gym's members, trainers and performance."
        actions={(
          <select className={styles.dateSelect} value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            {dateRanges.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        )}
      />

      <div className={pageStyles.kpiGrid}>
        {KPI_CARDS.map(({ key, label, icon }) => (
          <StatCard
            key={key}
            label={label}
            value={kpi[key].value}
            change={kpi[key].change}
            supporting={kpi[key].supporting}
            icon={icon}
          />
        ))}
      </div>

      <div className={styles.chartsGrid}>
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Member Growth</h3>
          </div>
          <div className={pageStyles.cardPad}>
            <MemberGrowthChart data={memberGrowth} />
          </div>
        </div>

        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Membership Status</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Current</span>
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
            <span className={pageStyles.viewAllLink} style={{ cursor: 'default' }}>View all</span>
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
    </div>
  );
}
