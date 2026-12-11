'use client';

// GYM OWNER DATA SEAM
// This context is the single place presentation components (pages, tables,
// modals) read gym-owner data from — they should only ever call
// useGymOwner(), never gymOwnerData.ts or lib/api.ts directly.
//
// `gymProfile`, `members`, `trainers`, `invitations` and `joinRequests` are
// wired to the real Django API (gyms/memberships apps) — these are the
// actual gym-membership-lifecycle entities (identity, role, status, branch,
// invitations, join requests). The Dashboard overview (`kpi`, `memberGrowth`,
// `membershipStatusBreakdown`, `recentActivity`, `pendingJoinRequests`) is
// now also computed live from these same real records (see the compute*
// helpers below) — no gym check-in/attendance or membership-expiry model
// exists in the backend, so those two mock concepts were replaced with real
// equivalents (a new-signups count, pending join requests) instead of being
// faked. The Analytics page's revenue/plan-mix/trainer-utilization figures
// (gymOwnerData.ts) remain mock: there is no backend billing/subscription
// model, and fabricating revenue/plan data for real members would
// misrepresent them — see the memory note on the skip-billing decision for
// this module.

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { Gym, GymMembership, GymInvitation, GymJoinRequest, TrainerClientAssignment } from '@/lib/types';
import { formatRelativeTime } from '@/lib/date';
import {
  GymOwnerMember,
  GymOwnerTrainer,
  MembershipPlanDefinition,
  KpiSnapshot,
  MemberGrowthPoint,
  MembershipStatusSlice,
  ActivityItem,
} from './gymOwnerTypes';
import {
  ANALYTICS_KPI,
  REVENUE_TREND,
  GYM_WEEKLY_ACTIVITY,
  INITIAL_MEMBERSHIP_PLAN_DEFINITIONS,
  // Mock-only: the Analytics page's revenue/plan-mix/trainer-utilization
  // figures are out of scope for the gym-membership module (no backend
  // billing/plan-mix/revenue model — see the skip-billing decision). They
  // keep reading this fabricated sample data, entirely separate from the
  // real `members`/`trainers` below, which come from the Django API.
  INITIAL_MEMBERS as MOCK_MEMBERS,
  INITIAL_TRAINERS as MOCK_TRAINERS,
  deriveMembershipPlanMix,
  deriveTrainerUtilization,
} from './gymOwnerData';

const DAY_MS = 24 * 60 * 60 * 1000;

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

function computeKpiSnapshot(rawMemberships: GymMembership[], invitations: GymInvitation[]): KpiSnapshot {
  const now = Date.now();
  const memberRows = rawMemberships.filter((m) => m.role === 'MEMBER' && m.status !== 'REMOVED');
  const trainerRows = rawMemberships.filter((m) => m.role === 'TRAINER' && m.status !== 'REMOVED');
  const activeMemberRows = memberRows.filter((m) => m.status === 'ACTIVE');

  const totalMembers = memberRows.length;
  const newMembersLast30 = countCreatedSince(memberRows, 30, now);

  const newTrainersLast30 = countCreatedSince(trainerRows, 30, now);
  const pendingInvitations = invitations.filter((i) => i.status === 'PENDING').length;

  const newActiveLast30 = countCreatedSince(activeMemberRows, 30, now);
  const pctActive = totalMembers > 0 ? Math.round((activeMemberRows.length / totalMembers) * 100) : 0;

  const signupRows = [...memberRows, ...trainerRows];
  const newThisWeek = countCreatedSince(signupRows, 7, now);
  const newPriorWeek = signupRows.filter((m) => {
    const t = timeOf(m.created_at);
    return t !== null && t >= now - 14 * DAY_MS && t < now - 7 * DAY_MS;
  }).length;

  return {
    totalMembers: {
      value: totalMembers,
      change: `+${newMembersLast30}`,
      supporting: `${newMembersLast30} in the last 30 days`,
    },
    activeMemberships: {
      value: activeMemberRows.length,
      change: `+${newActiveLast30}`,
      supporting: `${pctActive}% of total`,
    },
    trainers: {
      value: trainerRows.length,
      change: `+${newTrainersLast30}`,
      supporting: `${pendingInvitations} pending invitation${pendingInvitations === 1 ? '' : 's'}`,
    },
    newSignups: {
      value: newThisWeek,
      change: formatDelta(newThisWeek, newPriorWeek),
      supporting: 'vs. last week',
    },
  };
}

function computeMemberGrowth(rawMemberships: GymMembership[], months = 7): MemberGrowthPoint[] {
  const memberRows = rawMemberships.filter((m) => m.role === 'MEMBER');
  const now = new Date();
  const points: MemberGrowthPoint[] = [];

  for (let i = months - 1; i >= 0; i -= 1) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1).getTime();
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 1).getTime();

    let newMembers = 0;
    let activeMembers = 0;
    memberRows.forEach((m) => {
      const createdAt = timeOf(m.created_at);
      if (createdAt === null || createdAt >= monthEnd) return;
      if (createdAt >= monthStart) newMembers += 1;

      if (m.status === 'REMOVED') {
        const endedAt = timeOf(m.ended_at);
        if (endedAt !== null && endedAt < monthEnd) return;
      }
      activeMembers += 1;
    });

    points.push({
      month: new Date(monthStart).toLocaleDateString('en-US', { month: 'short' }),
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

function nameOf(m: GymMembership): string {
  return m.user?.full_name || [m.user?.first_name, m.user?.last_name].filter(Boolean).join(' ') || m.user?.email || 'Unknown';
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

const AVATAR_COLORS = ['#0F766E', '#0E7490', '#7C3AED', '#B45309', '#BE123C', '#4D7C0F', '#1D4ED8', '#C026D3'];
function colorForId(id: string): string {
  const seed = id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return AVATAR_COLORS[seed % AVATAR_COLORS.length];
}

function formatDate(value?: string | null): string {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function toGymOwnerMember(m: GymMembership): GymOwnerMember {
  const name = m.user?.full_name || [m.user?.first_name, m.user?.last_name].filter(Boolean).join(' ') || m.user?.email || 'Unknown';
  return {
    id: m.id,
    name,
    email: m.user?.email || '',
    phone: m.user?.phone || '',
    avatarColor: colorForId(m.id),
    status: (m.status.charAt(0) + m.status.slice(1).toLowerCase()) as GymOwnerMember['status'],
    trainer: null, // trainer assignment is resolved separately from TrainerClientAssignment
    joinDate: formatDate(m.created_at),
    isReal: true,
    branchName: m.branch_name ?? null,
    joinMethod: m.join_method,
    suspendedAt: m.suspended_at,
    removalReason: m.removal_reason,
    shareWorkouts: m.share_workouts_with_trainers,
    shareProgress: m.share_progress_with_trainers,
    shareNutrition: m.share_nutrition_with_trainers,
    shareMeasurements: m.share_body_measurements,
  };
}

interface GymOwnerTrainerLite { id: string; name: string; notes?: string; }

function toGymOwnerTrainer(m: GymMembership, clientCount: number): GymOwnerTrainer {
  const name = m.user?.full_name || [m.user?.first_name, m.user?.last_name].filter(Boolean).join(' ') || m.user?.email || 'Unknown';
  return {
    id: m.id,
    name,
    email: m.user?.email || '',
    avatarColor: colorForId(m.id),
    clients: clientCount,
    specialization: '—',
    secondaryFocus: '',
    status: (m.status.charAt(0) + m.status.slice(1).toLowerCase()) as GymOwnerTrainer['status'],
    joinDate: formatDate(m.created_at),
    isReal: true,
  };
}

export type GymProfileUpdate = Partial<Pick<
  Gym,
  'name' | 'description' | 'address' | 'city' | 'phone' | 'email' | 'logo_url' |
  'business_type' | 'website' | 'country' | 'state' | 'postal_code' | 'facilities'
>>;

interface GymOwnerContextType {
  gymProfile: Gym | null;
  gymProfileLoading: boolean;
  refreshGymProfile: () => Promise<void>;
  updateGymProfile: (updates: GymProfileUpdate) => Promise<Gym>;
  members: GymOwnerMember[];
  trainers: GymOwnerTrainer[];
  membersLoading: boolean;
  invitations: GymInvitation[];
  joinRequests: GymJoinRequest[];
  refreshMembers: () => Promise<void>;
  kpi: KpiSnapshot;
  memberGrowth: MemberGrowthPoint[];
  recentActivity: ActivityItem[];
  membershipStatusBreakdown: MembershipStatusSlice[];
  pendingJoinRequests: GymJoinRequest[];
  analyticsKpi: typeof ANALYTICS_KPI;
  revenueTrend: typeof REVENUE_TREND;
  weeklyActivity: typeof GYM_WEEKLY_ACTIVITY;
  membershipPlanMix: ReturnType<typeof deriveMembershipPlanMix>;
  trainerUtilization: ReturnType<typeof deriveTrainerUtilization>;
  membershipPlanDefinitions: MembershipPlanDefinition[];
  updateMembershipPlanDefinition: (plan: MembershipPlanDefinition['plan'], updates: Partial<MembershipPlanDefinition>) => void;
  inviteMember: (email: string, branchId: string | null) => Promise<void>;
  inviteTrainer: (email: string, branchId: string | null) => Promise<void>;
  revokeInvitation: (invitationId: string) => Promise<void>;
  approveJoinRequest: (joinRequestId: string) => Promise<void>;
  rejectJoinRequest: (joinRequestId: string, reason?: string) => Promise<void>;
  suspendMember: (membershipId: string, reason?: string) => Promise<void>;
  reactivateMember: (membershipId: string) => Promise<void>;
  removeMember: (membershipId: string, reason?: string) => Promise<void>;
  assignTrainer: (memberMembershipId: string, trainerMembershipId: string | null) => Promise<void>;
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
  const [membersLoading, setMembersLoading] = useState(true);
  const [membershipPlanDefinitions, setMembershipPlanDefinitions] = useState<MembershipPlanDefinition[]>(
    INITIAL_MEMBERSHIP_PLAN_DEFINITIONS,
  );
  const [gymProfile, setGymProfile] = useState<Gym | null>(initialGym);
  const [gymProfileLoading, setGymProfileLoading] = useState(!initialGym);

  const refreshGymProfile = async () => {
    const data = await api.getGyms();
    const gyms: Gym[] = data?.results || data || [];
    setGymProfile(gyms[0] ?? null);
  };

  const refreshMembers = useCallback(async () => {
    if (!gymProfile) return;
    setMembersLoading(true);
    try {
      const [membershipsRes, trainerClientsRes, invitationsRes, joinRequestsRes] = await Promise.all([
        api.getMembers(gymProfile.id),
        api.getTrainerClients(gymProfile.id),
        api.getInvitations(gymProfile.id),
        api.getJoinRequests(gymProfile.id),
      ]);
      setRawMemberships(membershipsRes?.results || membershipsRes || []);
      setRawTrainerClients(trainerClientsRes?.results || trainerClientsRes || []);
      setInvitations(invitationsRes?.results || invitationsRes || []);
      setJoinRequests(joinRequestsRes?.results || joinRequestsRes || []);
    } finally {
      setMembersLoading(false);
    }
  }, [gymProfile]);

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
    const refs = new Map<string, GymOwnerTrainerLite>();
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

  // Real-data-derived dashboard overview (see compute* helpers above).
  const kpi = useMemo(() => computeKpiSnapshot(rawMemberships, invitations), [rawMemberships, invitations]);
  const memberGrowth = useMemo(() => computeMemberGrowth(rawMemberships), [rawMemberships]);
  const membershipStatusBreakdown = useMemo(() => computeMembershipStatusBreakdown(rawMemberships), [rawMemberships]);
  const recentActivity = useMemo(
    () => computeRecentActivity(rawMemberships, invitations, joinRequests),
    [rawMemberships, invitations, joinRequests],
  );
  const pendingJoinRequests = useMemo(
    () => joinRequests.filter((r) => r.status === 'PENDING').sort((a, b) => (b.created_at > a.created_at ? 1 : -1)),
    [joinRequests],
  );

  // Mock-derived (see MOCK_MEMBERS/MOCK_TRAINERS import note above) — still
  // feeds the Analytics page, which remains out of scope.
  const membershipPlanMix = useMemo(() => deriveMembershipPlanMix(MOCK_MEMBERS), []);
  const trainerUtilization = useMemo(() => deriveTrainerUtilization(MOCK_TRAINERS), []);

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

  const updateMembershipPlanDefinition = (plan: MembershipPlanDefinition['plan'], updates: Partial<MembershipPlanDefinition>) => {
    setMembershipPlanDefinitions((prev) => prev.map((p) => (p.plan === plan ? { ...p, ...updates } : p)));
  };

  return (
    <GymOwnerContext.Provider
      value={{
        gymProfile,
        gymProfileLoading,
        refreshGymProfile,
        updateGymProfile,
        members,
        trainers,
        membersLoading,
        invitations,
        joinRequests,
        refreshMembers,
        kpi,
        memberGrowth,
        recentActivity,
        membershipStatusBreakdown,
        pendingJoinRequests,
        analyticsKpi: ANALYTICS_KPI,
        revenueTrend: REVENUE_TREND,
        weeklyActivity: GYM_WEEKLY_ACTIVITY,
        membershipPlanMix,
        trainerUtilization,
        membershipPlanDefinitions,
        updateMembershipPlanDefinition,
        inviteMember,
        inviteTrainer,
        revokeInvitation,
        approveJoinRequest,
        rejectJoinRequest,
        suspendMember,
        reactivateMember,
        removeMember,
        assignTrainer,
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
