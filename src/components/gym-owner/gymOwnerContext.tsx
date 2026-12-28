'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api';
import {
  Gym,
  GymAnalyticsResponse,
  GymCheckIn,
  GymInvitation,
  GymJoinRequest,
  GymMembership,
  GymMembershipPlan,
  TrainerClientAssignment,
} from '@/lib/types';
import { formatRelativeTime } from '@/lib/date';
import {
  ActivityItem,
  AnalyticsKpiSnapshot,
  GymOwnerMember,
  GymOwnerTrainer,
  KpiSnapshot,
  MemberGrowthPoint,
  MembershipPlanMixSlice,
  MembershipStatusSlice,
  TrainerUtilizationPoint,
  WorkoutCompletionPoint,
} from './gymOwnerTypes';

const DAY_MS = 24 * 60 * 60 * 1000;
const PLAN_COLORS = ['#0F766E', '#0E7490', '#7C3AED', '#D97706', '#2563EB', '#94A3B8'];
const AVATAR_COLORS = ['#0F766E', '#0E7490', '#7C3AED', '#B45309', '#BE123C', '#4D7C0F', '#1D4ED8', '#C026D3'];

function timeOf(value?: string | null): number | null {
  if (!value) return null;
  const t = new Date(value).getTime();
  return Number.isNaN(t) ? null : t;
}

function countCreatedSince(rows: GymMembership[], days: number, now: number): number {
  const cutoff = now - days * DAY_MS;
  return rows.filter((m) => {
    const t = timeOf(m.created_at);
    return t !== null && t >= cutoff;
  }).length;
}

function formatDelta(current: number, previous: number): string {
  if (previous > 0) {
    const pct = Math.round(((current - previous) / previous) * 100);
    return `${pct >= 0 ? '+' : ''}${pct}%`;
  }
  return current > 0 ? '+100%' : '—';
}

function formatInrCompact(amount: number): string {
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`;
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`;
  return `₹${amount.toLocaleString('en-IN')}`;
}

function colorForId(id: string): string {
  const seed = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_COLORS[seed % AVATAR_COLORS.length];
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function nameOf(m: GymMembership): string {
  return m.user?.full_name || [m.user?.first_name, m.user?.last_name].filter(Boolean).join(' ') || m.user?.email || 'Unknown';
}

function computeKpiSnapshot(
  rawMemberships: GymMembership[],
  invitations: GymInvitation[],
  checkInsCountToday: number,
  days: number,
): KpiSnapshot {
  const now = Date.now();
  const memberRows = rawMemberships.filter((m) => m.role === 'MEMBER' && m.status !== 'REMOVED');
  const trainerRows = rawMemberships.filter((m) => m.role === 'TRAINER' && m.status !== 'REMOVED');
  const activeMemberRows = memberRows.filter((m) => m.status === 'ACTIVE');

  const totalMembers = memberRows.length;
  const newMembersInWindow = countCreatedSince(memberRows, days, now);
  const newTrainersInWindow = countCreatedSince(trainerRows, days, now);
  const pendingInvitations = invitations.filter((i) => i.status === 'PENDING').length;

  const newActiveInWindow = countCreatedSince(activeMemberRows, days, now);
  const pctActive = totalMembers > 0 ? Math.round((activeMemberRows.length / totalMembers) * 100) : 0;

  const signupRows = [...memberRows, ...trainerRows];
  const newInWindow = countCreatedSince(signupRows, days, now);
  const newPriorWindow = signupRows.filter((m) => {
    const t = timeOf(m.created_at);
    return t !== null && t >= now - 2 * days * DAY_MS && t < now - days * DAY_MS;
  }).length;

  return {
    totalMembers: {
      value: totalMembers,
      change: `+${newMembersInWindow}`,
      supporting: `${newMembersInWindow} in the last ${days} days`,
    },
    activeMemberships: {
      value: activeMemberRows.length,
      change: `+${newActiveInWindow}`,
      supporting: `${pctActive}% of total (${checkInsCountToday} checked in today)`,
    },
    trainers: {
      value: trainerRows.filter((t) => t.status === 'ACTIVE').length,
      change: `+${newTrainersInWindow}`,
      supporting: `${pendingInvitations} pending invitation${pendingInvitations === 1 ? '' : 's'}`,
    },
    newSignups: {
      value: newInWindow,
      change: formatDelta(newInWindow, newPriorWindow),
      supporting: `vs. prior ${days}d`,
    },
  };
}

function computeMemberGrowth(rawMemberships: GymMembership[], days: 7 | 30 | 90): MemberGrowthPoint[] {
  const memberRows = rawMemberships.filter((m) => m.role === 'MEMBER');
  const now = new Date();
  const buckets = days === 7 ? 7 : days === 30 ? 5 : 6;
  const stepDays = Math.max(1, Math.floor(days / buckets));
  const points: MemberGrowthPoint[] = [];

  for (let i = buckets - 1; i >= 0; i -= 1) {
    const endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i * stepDays + 1).getTime();
    const startDate = endDate - stepDays * DAY_MS;

    let newMembers = 0;
    let activeMembers = 0;
    memberRows.forEach((m) => {
      const createdAt = timeOf(m.created_at);
      if (createdAt === null || createdAt >= endDate) return;
      if (createdAt >= startDate) newMembers += 1;

      if (m.status === 'REMOVED') {
        const endedAt = timeOf(m.ended_at);
        if (endedAt !== null && endedAt < endDate) return;
      }
      if (m.status === 'SUSPENDED') {
        const suspendedAt = timeOf(m.suspended_at);
        if (suspendedAt !== null && suspendedAt < endDate) return;
      }
      activeMembers += 1;
    });

    const labelDate = new Date(endDate - DAY_MS);
    points.push({
      month: labelDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      newMembers,
      activeMembers,
    });
  }

  return points;
}

const MEMBERSHIP_STATUS_COLORS: Record<string, string> = {
  Active: '#10B981',
  Pending: '#D97706',
  Suspended: '#E11D48',
  Inactive: '#94A3B8',
};

function computeMembershipStatusBreakdown(rawMemberships: GymMembership[]): MembershipStatusSlice[] {
  const memberRows = rawMemberships.filter((m) => m.role === 'MEMBER' && m.status !== 'REMOVED');
  const counts: Record<string, number> = { Active: 0, Pending: 0, Suspended: 0, Inactive: 0 };
  memberRows.forEach((m) => {
    const label = m.status.charAt(0) + m.status.slice(1).toLowerCase();
    if (label in counts) counts[label] += 1;
  });
  return (Object.keys(counts) as Array<keyof typeof counts>).map((status) => ({
    status: status as MembershipStatusSlice['status'],
    count: counts[status],
    color: MEMBERSHIP_STATUS_COLORS[status],
  }));
}

function computeRecentActivity(
  rawMemberships: GymMembership[],
  invitations: GymInvitation[],
  joinRequests: GymJoinRequest[],
  limit = 8,
): ActivityItem[] {
  const events: { id: string; kind: ActivityItem['kind']; memberName: string; description: string; at: number }[] = [];

  rawMemberships
    .filter((m) => m.role === 'MEMBER' || m.role === 'TRAINER')
    .forEach((m) => {
      const createdAt = timeOf(m.created_at);
      if (createdAt !== null) {
        events.push({
          id: `signup-${m.id}`,
          kind: 'signup',
          memberName: nameOf(m),
          description: m.role === 'TRAINER' ? 'joined as a trainer' : 'joined as a member',
          at: createdAt,
        });
      }
      if (m.status === 'SUSPENDED') {
        const suspendedAt = timeOf(m.suspended_at);
        if (suspendedAt !== null) {
          events.push({ id: `suspended-${m.id}`, kind: 'suspended', memberName: nameOf(m), description: 'was suspended', at: suspendedAt });
        }
      }
      if (m.status === 'REMOVED') {
        const endedAt = timeOf(m.ended_at);
        if (endedAt !== null) {
          events.push({ id: `removed-${m.id}`, kind: 'removed', memberName: nameOf(m), description: 'was removed', at: endedAt });
        }
      }
    });

  joinRequests
    .filter((r) => r.status === 'PENDING')
    .forEach((r) => {
      const at = timeOf(r.created_at);
      if (at !== null) {
        events.push({ id: `join-request-${r.id}`, kind: 'joinRequest', memberName: r.user?.full_name || r.user?.email || 'Someone', description: 'requested to join', at });
      }
    });

  invitations.forEach((inv) => {
    const at = timeOf(inv.created_at);
    if (at !== null) {
      events.push({ id: `invitation-${inv.id}`, kind: 'invitation', memberName: inv.email, description: `was invited as a ${inv.role.toLowerCase()}`, at });
    }
  });

  return events
    .sort((a, b) => b.at - a.at)
    .slice(0, limit)
    .map(({ id, kind, memberName, description, at }) => ({
      id,
      kind,
      memberName,
      description,
      timestamp: formatRelativeTime(new Date(at).toISOString()),
    }));
}

function toGymOwnerMember(m: GymMembership): GymOwnerMember {
  return {
    id: m.id,
    name: nameOf(m),
    email: m.user?.email || '',
    phone: m.user?.phone || '',
    avatarColor: colorForId(m.id),
    status: (m.status.charAt(0) + m.status.slice(1).toLowerCase()) as GymOwnerMember['status'],
    trainer: null,
    joinDate: formatDate(m.created_at),
    isReal: true,
    branchId: m.branch ?? null,
    branchName: m.branch_name ?? null,
    membershipPlanId: m.membership_plan ?? null,
    membershipPlanName: m.membership_plan_name ?? null,
    membershipPlanPriceInr: m.membership_plan_price_inr ?? null,
    joinMethod: m.join_method,
    suspendedAt: m.suspended_at,
    removalReason: m.removal_reason,
    shareWorkouts: m.share_workouts_with_trainers,
    shareProgress: m.share_progress_with_trainers,
    shareNutrition: m.share_nutrition_with_trainers,
    shareMeasurements: m.share_body_measurements,
  };
}

function toGymOwnerTrainer(m: GymMembership, clientCount: number): GymOwnerTrainer {
  return {
    id: m.id,
    userId: m.user?.id,
    name: nameOf(m),
    email: m.user?.email || '',
    avatarColor: colorForId(m.id),
    clients: clientCount,
    specialization: m.branch_name || 'All Branches',
    secondaryFocus: m.join_method ? m.join_method.replace('_', ' ').toLowerCase() : '',
    status: (m.status.charAt(0) + m.status.slice(1).toLowerCase()) as GymOwnerTrainer['status'],
    joinDate: formatDate(m.created_at),
    branchId: m.branch ?? null,
    branchName: m.branch_name ?? null,
    isReal: true,
  };
}

export type GymProfileUpdate = Partial<Pick<
  Gym,
  'name' | 'description' | 'address' | 'city' | 'phone' | 'email' | 'logo_url' |
  'business_type' | 'website' | 'country' | 'state' | 'postal_code' | 'facilities' | 'allow_open_join'
>>;

interface GymOwnerContextType {
  gymProfile: Gym | null;
  gymProfileLoading: boolean;
  refreshGymProfile: () => Promise<void>;
  updateGymProfile: (updates: GymProfileUpdate) => Promise<Gym>;
  rawMemberships: GymMembership[];
  rawTrainerClients: TrainerClientAssignment[];
  members: GymOwnerMember[];
  trainers: GymOwnerTrainer[];
  membersLoading: boolean;
  invitations: GymInvitation[];
  joinRequests: GymJoinRequest[];
  membershipPlans: GymMembershipPlan[];
  checkIns: GymCheckIn[];
  refreshMembers: () => Promise<void>;
  refreshCheckIns: (dateStr?: string) => Promise<void>;
  analyticsDays: 7 | 30 | 90;
  setAnalyticsDays: (days: 7 | 30 | 90) => void;
  analytics: GymAnalyticsResponse | null;
  analyticsLoading: boolean;
  kpi: KpiSnapshot;
  memberGrowth: MemberGrowthPoint[];
  recentActivity: ActivityItem[];
  membershipStatusBreakdown: MembershipStatusSlice[];
  pendingJoinRequests: GymJoinRequest[];
  analyticsKpi: AnalyticsKpiSnapshot;
  analyticsSummary: {
    revenueFormatted: string;
    retentionPct: number;
    completionPct: number;
    checkInsInPeriod: number;
    workoutsCompletedInPeriod: number;
    plansAssignedCount: number;
  };
  weeklyActivity: WorkoutCompletionPoint[];
  membershipPlanMix: MembershipPlanMixSlice[];
  trainerUtilization: TrainerUtilizationPoint[];
  inviteMember: (email: string, branchId: string | null) => Promise<void>;
  inviteTrainer: (email: string, branchId: string | null) => Promise<void>;
  revokeInvitation: (invitationId: string) => Promise<void>;
  approveJoinRequest: (joinRequestId: string) => Promise<void>;
  rejectJoinRequest: (joinRequestId: string, reason?: string) => Promise<void>;
  suspendMember: (membershipId: string, reason?: string) => Promise<void>;
  reactivateMember: (membershipId: string) => Promise<void>;
  removeMember: (membershipId: string, reason?: string) => Promise<void>;
  assignTrainer: (memberMembershipId: string, trainerMembershipId: string | null) => Promise<void>;
  unassignTrainer: (assignmentId: string) => Promise<void>;
  updateMemberDetails: (membershipId: string, payload: { branch?: string | null; membership_plan?: string | null }) => Promise<void>;
  createMembershipPlan: (payload: {
    name: string;
    description?: string;
    price_inr: number;
    duration_days?: number;
    duration_label?: string;
    features?: string[];
  }) => Promise<GymMembershipPlan>;
  updateMembershipPlan: (planId: string, payload: Partial<{
    name: string;
    description: string;
    price_inr: number;
    duration_days: number;
    duration_label: string;
    features: string[];
    is_active: boolean;
  }>) => Promise<GymMembershipPlan>;
  deleteMembershipPlan: (planId: string) => Promise<void>;
  checkInMember: (membershipId: string, branchId?: string | null, notes?: string) => Promise<GymCheckIn>;
  checkoutMember: (checkinId: string) => Promise<GymCheckIn>;
}

const GymOwnerContext = createContext<GymOwnerContextType | undefined>(undefined);

export const GymOwnerProvider: React.FC<{ children: React.ReactNode; initialGym?: Gym | null }> = ({
  children,
  initialGym = null,
}) => {
  const [rawMemberships, setRawMemberships] = useState<GymMembership[]>([]);
  const [rawTrainerClients, setRawTrainerClients] = useState<TrainerClientAssignment[]>([]);
  const [invitations, setInvitations] = useState<GymInvitation[]>([]);
  const [joinRequests, setJoinRequests] = useState<GymJoinRequest[]>([]);
  const [membershipPlans, setMembershipPlans] = useState<GymMembershipPlan[]>([]);
  const [checkIns, setCheckIns] = useState<GymCheckIn[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [analyticsDays, setAnalyticsDays] = useState<7 | 30 | 90>(30);
  const [analytics, setAnalytics] = useState<GymAnalyticsResponse | null>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [gymProfile, setGymProfile] = useState<Gym | null>(initialGym);
  const [gymProfileLoading, setGymProfileLoading] = useState(!initialGym);

  const refreshGymProfile = async () => {
    const data = await api.getGyms();
    const gyms: Gym[] = data?.results || data || [];
    setGymProfile(gyms[0] ?? null);
  };

  const refreshCheckIns = useCallback(async (dateStr?: string) => {
    if (!gymProfile) return;
    const res = await api.getGymCheckIns(gymProfile.id, dateStr ? { date: dateStr } : undefined);
    setCheckIns(res?.results || []);
  }, [gymProfile]);

  const refreshAnalytics = useCallback(async (daysOverride?: 7 | 30 | 90) => {
    if (!gymProfile) return;
    setAnalyticsLoading(true);
    try {
      const data = await api.getGymAnalytics(gymProfile.id, daysOverride ?? analyticsDays);
      setAnalytics(data);
    } catch {
      // Keep prior snapshot if transient failure
    } finally {
      setAnalyticsLoading(false);
    }
  }, [gymProfile, analyticsDays]);

  const refreshMembers = useCallback(async () => {
    if (!gymProfile) return;
    setMembersLoading(true);
    try {
      const [membershipsRes, trainerClientsRes, invitationsRes, joinRequestsRes, plansRes, checkInsRes] = await Promise.all([
        api.getMembers(gymProfile.id),
        api.getTrainerClients(gymProfile.id),
        api.getInvitations(gymProfile.id),
        api.getJoinRequests(gymProfile.id),
        api.getGymPlans(gymProfile.id),
        api.getGymCheckIns(gymProfile.id),
      ]);
      setRawMemberships(membershipsRes?.results || []);
      setRawTrainerClients(trainerClientsRes?.results || []);
      setInvitations(invitationsRes?.results || []);
      setJoinRequests(joinRequestsRes?.results || []);
      setMembershipPlans(plansRes?.results || []);
      setCheckIns(checkInsRes?.results || []);
      await refreshAnalytics();
    } finally {
      setMembersLoading(false);
    }
  }, [gymProfile, refreshAnalytics]);

  useEffect(() => {
    let isMounted = true;
    Promise.resolve()
      .then(() => {
        if (!isMounted) return;
        if (initialGym) {
          setGymProfile(initialGym);
          setGymProfileLoading(false);
          return;
        }
        return refreshGymProfile();
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setGymProfileLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, [initialGym]);

  useEffect(() => {
    if (gymProfile) {
      void Promise.resolve().then(() => refreshMembers());
    }
  }, [gymProfile, refreshMembers]);

  const updateGymProfile = async (updates: GymProfileUpdate): Promise<Gym> => {
    if (!gymProfile) throw new Error('No gym to update yet');
    const updated = await api.updateGym(gymProfile.id, updates);
    setGymProfile(updated);
    return updated;
  };

  const clientCountByTrainerMembership = useMemo(() => {
    const counts = new Map<string, number>();
    rawTrainerClients.forEach((a) => {
      if (!a.is_active) return;
      counts.set(a.trainer_membership, (counts.get(a.trainer_membership) || 0) + 1);
    });
    return counts;
  }, [rawTrainerClients]);

  const trainerRefByClientMembership = useMemo(() => {
    const refs = new Map<string, { id: string; name: string; notes?: string }>();
    rawTrainerClients.forEach((a) => {
      if (!a.is_active) return;
      refs.set(a.client_membership, { id: a.trainer_membership, name: a.trainer_name, notes: a.notes });
    });
    return refs;
  }, [rawTrainerClients]);

  const members = useMemo<GymOwnerMember[]>(() => {
    return rawMemberships
      .filter((m) => m.role === 'MEMBER')
      .map((m) => ({ ...toGymOwnerMember(m), trainer: trainerRefByClientMembership.get(m.id) ?? null }));
  }, [rawMemberships, trainerRefByClientMembership]);

  const trainers = useMemo<GymOwnerTrainer[]>(() => {
    return rawMemberships
      .filter((m) => m.role === 'TRAINER')
      .map((m) => toGymOwnerTrainer(m, clientCountByTrainerMembership.get(m.id) || 0));
  }, [rawMemberships, clientCountByTrainerMembership]);

  const todaysCheckinsCount = useMemo(() => {
    if (analytics?.kpi?.todays_checkins !== undefined) return analytics.kpi.todays_checkins;
    const todayPrefix = new Date().toISOString().slice(0, 10);
    return checkIns.filter((c) => c.checked_in_at.slice(0, 10) === todayPrefix).length;
  }, [analytics, checkIns]);

  const kpi = useMemo(
    () => computeKpiSnapshot(rawMemberships, invitations, todaysCheckinsCount, analyticsDays),
    [rawMemberships, invitations, todaysCheckinsCount, analyticsDays],
  );
  const memberGrowth = useMemo(() => computeMemberGrowth(rawMemberships, analyticsDays), [rawMemberships, analyticsDays]);
  const membershipStatusBreakdown = useMemo(() => computeMembershipStatusBreakdown(rawMemberships), [rawMemberships]);
  const recentActivity = useMemo(
    () => computeRecentActivity(rawMemberships, invitations, joinRequests),
    [rawMemberships, invitations, joinRequests],
  );
  const pendingJoinRequests = useMemo(
    () => joinRequests.filter((r) => r.status === 'PENDING').sort((a, b) => (b.created_at > a.created_at ? 1 : -1)),
    [joinRequests],
  );

  const weeklyActivity = useMemo<WorkoutCompletionPoint[]>(() => {
    if (analytics?.weekly_activity?.length) {
      return analytics.weekly_activity.map((d) => ({
        label: d.day,
        count: d.completed + d.checkins,
      }));
    }
    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label) => ({ label, count: 0 }));
  }, [analytics]);

  const membershipPlanMix = useMemo<MembershipPlanMixSlice[]>(() => {
    if (analytics?.plan_mix?.length) {
      return analytics.plan_mix.map((slice, idx) => ({
        plan: slice.plan,
        count: slice.count,
        color: slice.plan_id ? PLAN_COLORS[idx % (PLAN_COLORS.length - 1)] : '#94A3B8',
        monthlyRevenueInr: slice.monthly_revenue_inr,
      }));
    }
    return membershipPlans.map((plan, idx) => ({
      plan: plan.name,
      count: plan.members_count,
      color: PLAN_COLORS[idx % (PLAN_COLORS.length - 1)],
      monthlyRevenueInr: plan.members_count * plan.price_inr,
    }));
  }, [analytics, membershipPlans]);

  const trainerUtilization = useMemo<TrainerUtilizationPoint[]>(() => {
    if (analytics?.trainer_utilization?.length) {
      return analytics.trainer_utilization.map((t) => ({
        trainerId: t.id,
        trainerName: t.name,
        clients: t.active_clients,
        capacity: Math.max(15, t.active_clients),
        assignedWorkouts: t.assigned_workouts,
        completedWorkouts: t.completed_workouts,
      }));
    }
    return trainers.map((t) => ({
      trainerId: t.id,
      trainerName: t.name,
      clients: t.clients,
      capacity: Math.max(15, t.clients),
    }));
  }, [analytics, trainers]);

  const analyticsSummary = useMemo(() => {
    const rev = analytics?.kpi.estimated_monthly_revenue_inr ?? 0;
    return {
      revenueFormatted: formatInrCompact(rev),
      retentionPct: analytics?.kpi.member_retention_rate ?? 100,
      completionPct: analytics?.kpi.assigned_completion_rate ?? 0,
      checkInsInPeriod: analytics?.kpi.checkins_in_period ?? 0,
      workoutsCompletedInPeriod: analytics?.kpi.workouts_completed_in_period ?? 0,
      plansAssignedCount: analytics?.kpi.plans_assigned_count ?? 0,
    };
  }, [analytics]);

  const analyticsKpi = useMemo<AnalyticsKpiSnapshot>(() => {
    const retention = analyticsSummary.retentionPct;
    const churn = Math.max(0, 100 - retention);
    const activeTrainersCount = trainers.filter((t) => t.status === 'Active').length;
    const assignedClientsCount = trainerUtilization.reduce((sum, t) => sum + t.clients, 0);
    return {
      revenue: {
        value: analytics?.kpi.estimated_monthly_revenue_inr ?? 0,
        change: `${analyticsSummary.plansAssignedCount} assigned`,
        supporting: 'Monthly recurring plan total',
      },
      retentionRate: {
        value: retention,
        change: `${members.filter((m) => m.status === 'Active').length} active`,
        supporting: 'Active vs total historical members',
      },
      trainerUtilization: {
        value: analyticsSummary.completionPct,
        change: `${assignedClientsCount} clients / ${activeTrainersCount} trainers`,
        supporting: 'Assigned workout completion rate',
      },
      churnRate: {
        value: churn,
        change: `${members.filter((m) => m.status === 'Removed').length} removed`,
        supporting: 'Suspended + removed share',
      },
    };
  }, [analytics, analyticsSummary, members, trainerUtilization, trainers]);

  const inviteMember = async (email: string, branchId: string | null) => {
    if (!gymProfile) throw new Error('No gym yet');
    await api.createInvitation(gymProfile.id, email, 'MEMBER', branchId);
    await refreshMembers();
  };

  const inviteTrainer = async (email: string, branchId: string | null) => {
    if (!gymProfile) throw new Error('No gym yet');
    await api.createInvitation(gymProfile.id, email, 'TRAINER', branchId);
    await refreshMembers();
  };

  const revokeInvitation = async (invitationId: string) => {
    await api.revokeInvitation(invitationId);
    await refreshMembers();
  };

  const approveJoinRequest = async (joinRequestId: string) => {
    await api.approveJoinRequest(joinRequestId);
    await refreshMembers();
  };

  const rejectJoinRequest = async (joinRequestId: string, reason?: string) => {
    await api.rejectJoinRequest(joinRequestId, reason);
    await refreshMembers();
  };

  const suspendMember = async (membershipId: string, reason?: string) => {
    await api.suspendMembership(membershipId, reason);
    await refreshMembers();
  };

  const reactivateMember = async (membershipId: string) => {
    await api.reactivateMembership(membershipId);
    await refreshMembers();
  };

  const removeMember = async (membershipId: string, reason?: string) => {
    await api.removeMembership(membershipId, reason);
    await refreshMembers();
  };

  const assignTrainer = async (memberMembershipId: string, trainerMembershipId: string | null) => {
    const existing = rawTrainerClients.find((a) => a.is_active && a.client_membership === memberMembershipId);
    if (existing && existing.trainer_membership !== trainerMembershipId) {
      await api.unassignTrainerFromClient(existing.id);
    }
    if (trainerMembershipId && (!existing || existing.trainer_membership !== trainerMembershipId)) {
      await api.assignTrainerToClient(trainerMembershipId, memberMembershipId);
    }
    await refreshMembers();
  };

  const unassignTrainer = async (assignmentId: string) => {
    await api.unassignTrainerFromClient(assignmentId);
    await refreshMembers();
  };

  const updateMemberDetails = async (
    membershipId: string,
    payload: { branch?: string | null; membership_plan?: string | null },
  ) => {
    await api.updateMembership(membershipId, payload);
    await refreshMembers();
  };

  const createMembershipPlan = async (payload: {
    name: string;
    description?: string;
    price_inr: number;
    duration_days?: number;
    duration_label?: string;
    features?: string[];
  }) => {
    if (!gymProfile) throw new Error('No gym yet');
    const created = await api.createGymPlan({ gym: gymProfile.id, ...payload });
    await refreshMembers();
    return created;
  };

  const updateMembershipPlan = async (
    planId: string,
    payload: Partial<{
      name: string;
      description: string;
      price_inr: number;
      duration_days: number;
      duration_label: string;
      features: string[];
      is_active: boolean;
    }>,
  ) => {
    const updated = await api.updateGymPlan(planId, payload);
    await refreshMembers();
    return updated;
  };

  const deleteMembershipPlan = async (planId: string) => {
    await api.deleteGymPlan(planId);
    await refreshMembers();
  };

  const checkInMember = async (membershipId: string, branchId?: string | null, notes?: string) => {
    if (!gymProfile) throw new Error('No gym yet');
    const created = await api.createGymCheckIn({
      gym: gymProfile.id,
      membership: membershipId,
      branch: branchId || null,
      notes: notes || '',
    });
    await Promise.all([refreshCheckIns(), refreshAnalytics()]);
    return created;
  };

  const checkoutMember = async (checkinId: string) => {
    const updated = await api.checkoutGymCheckIn(checkinId);
    await Promise.all([refreshCheckIns(), refreshAnalytics()]);
    return updated;
  };

  return (
    <GymOwnerContext.Provider
      value={{
        gymProfile,
        gymProfileLoading,
        refreshGymProfile,
        updateGymProfile,
        rawMemberships,
        rawTrainerClients,
        members,
        trainers,
        membersLoading,
        invitations,
        joinRequests,
        membershipPlans,
        checkIns,
        refreshMembers,
        refreshCheckIns,
        analyticsDays,
        setAnalyticsDays,
        analytics,
        analyticsLoading,
        kpi,
        memberGrowth,
        recentActivity,
        membershipStatusBreakdown,
        pendingJoinRequests,
        analyticsKpi,
        analyticsSummary,
        weeklyActivity,
        membershipPlanMix,
        trainerUtilization,
        inviteMember,
        inviteTrainer,
        revokeInvitation,
        approveJoinRequest,
        rejectJoinRequest,
        suspendMember,
        reactivateMember,
        removeMember,
        assignTrainer,
        unassignTrainer,
        updateMemberDetails,
        createMembershipPlan,
        updateMembershipPlan,
        deleteMembershipPlan,
        checkInMember,
        checkoutMember,
      }}
    >
      {children}
    </GymOwnerContext.Provider>
  );
};

export const useGymOwner = () => {
  const ctx = useContext(GymOwnerContext);
  if (!ctx) {
    throw new Error('useGymOwner must be used within a GymOwnerProvider');
  }
  return ctx;
};
