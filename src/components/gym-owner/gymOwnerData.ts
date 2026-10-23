// ---------------------------------------------------------------------------
// MOCK DATA LAYER — Gym Owner module
//
// Everything in this file is deterministic, locally-generated sample data.
// Nothing here is connected to the backend. When the Django REST API is
// ready, replace the exported INITIAL_* arrays and the derive* helpers with
// real fetches (see gymOwnerContext.tsx, which is the single place that
// currently reads this file — presentation components only ever call
// useGymOwner() and never import from here directly).
// ---------------------------------------------------------------------------

import {
  GymOwnerMember,
  GymOwnerTrainer,
  MembershipPlanName,
  MembershipDuration,
  MembershipStatus,
  MemberProfileData,
  GymOwnerTrainerRef,
  NutritionAdherenceSlice,
  RevenuePoint,
  MembershipPlanMixSlice,
  TrainerUtilizationPoint,
  AnalyticsKpiSnapshot,
  WorkoutCompletionPoint,
  MembershipPlanDefinition,
  WeightTrendPoint,
} from './gymOwnerTypes';

export function deriveOnTrackPct(slices: NutritionAdherenceSlice[]): number {
  return slices.find((s) => s.label === 'On Track')?.value ?? 0;
}

const AVATAR_COLORS = ['#0F766E', '#0E7490', '#7C3AED', '#B45309', '#BE123C', '#4D7C0F', '#1D4ED8', '#C026D3'];

function colorForSeed(seed: number): string {
  return AVATAR_COLORS[seed % AVATAR_COLORS.length];
}

const FIRST_NAMES = [
  'Priya', 'Rahul', 'Neha', 'Karan', 'Ananya', 'Vikram', 'Meera', 'Arjun', 'Sanya', 'Devansh',
  'Ishita', 'Rohan', 'Kavya', 'Aditya', 'Pooja', 'Nikhil', 'Riya', 'Siddharth', 'Tanvi', 'Yash',
  'Simran', 'Varun', 'Aditi', 'Manish', 'Shreya', 'Abhinav', 'Juhi', 'Kunal', 'Divya', 'Harsh',
];

const LAST_NAMES = [
  'Sharma', 'Mehta', 'Kapoor', 'Singh', 'Desai', 'Joshi', 'Iyer', 'Reddy', 'Gupta', 'Verma',
  'Nair', 'Patel', 'Malhotra', 'Shah', 'Rao', 'Bansal', 'Chopra', 'Khanna', 'Agarwal', 'Pillai',
];

const PLANS: { plan: MembershipPlanName; duration: MembershipDuration }[] = [
  { plan: 'Basic', duration: '3 months' },
  { plan: 'Standard', duration: '6 months' },
  { plan: 'Premium', duration: '12 months' },
];

function nameForSeed(seed: number): string {
  const first = FIRST_NAMES[seed % FIRST_NAMES.length];
  const last = LAST_NAMES[(seed * 7 + 3) % LAST_NAMES.length];
  return `${first} ${last}`;
}

function emailForName(name: string): string {
  return `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`;
}

function phoneForSeed(seed: number): string {
  const n = 7000000000 + ((seed * 9301 + 49297) % 999999999);
  return `+91 ${String(n).slice(0, 5)} ${String(n).slice(5, 10)}`;
}

const JOIN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'];

function joinDateForSeed(seed: number): string {
  const month = JOIN_MONTHS[seed % JOIN_MONTHS.length];
  const day = (seed % 27) + 1;
  return `${month} ${day}, 2026`;
}

export const TRAINER_REFS: GymOwnerTrainerRef[] = [
  { id: 'tr-1', name: 'Aarav Patel' },
  { id: 'tr-2', name: 'Sneha Kapoor' },
  { id: 'tr-3', name: 'Rohit Verma' },
  { id: 'tr-4', name: 'Pooja Nair' },
  { id: 'tr-5', name: 'Karan Malhotra' },
  { id: 'tr-6', name: 'Divya Shah' },
];

export const INITIAL_TRAINERS: GymOwnerTrainer[] = [
  { id: 'tr-1', name: 'Aarav Patel', email: 'aarav@example.com', avatarColor: colorForSeed(1), clients: 32, specialization: 'Strength Training', secondaryFocus: 'Hypertrophy', status: 'Active', joinDate: 'Jan 5, 2026' },
  { id: 'tr-2', name: 'Sneha Kapoor', email: 'sneha@example.com', avatarColor: colorForSeed(2), clients: 28, specialization: 'Weight Loss', secondaryFocus: 'Nutrition', status: 'Active', joinDate: 'Feb 12, 2026' },
  { id: 'tr-3', name: 'Rohit Verma', email: 'rohit@example.com', avatarColor: colorForSeed(3), clients: 24, specialization: 'Functional Training', secondaryFocus: 'Sports Performance', status: 'Active', joinDate: 'Mar 1, 2026' },
  { id: 'tr-4', name: 'Pooja Nair', email: 'pooja@example.com', avatarColor: colorForSeed(4), clients: 18, specialization: 'Yoga', secondaryFocus: 'Mobility', status: 'Active', joinDate: 'Apr 10, 2026' },
  { id: 'tr-5', name: 'Karan Malhotra', email: 'karan@example.com', avatarColor: colorForSeed(5), clients: 15, specialization: 'Strength Training', secondaryFocus: 'Bodybuilding', status: 'Active', joinDate: 'May 5, 2026' },
  { id: 'tr-6', name: 'Divya Shah', email: 'divya@example.com', avatarColor: colorForSeed(6), clients: 12, specialization: 'Weight Loss', secondaryFocus: 'General Fitness', status: 'Active', joinDate: 'Jun 8, 2026' },
  { id: 'tr-7', name: 'Rhea Kulkarni', email: 'rhea.kulkarni@example.com', avatarColor: colorForSeed(7), clients: 9, specialization: 'CrossFit', secondaryFocus: 'HIIT', status: 'Active', joinDate: 'Jul 14, 2026' },
  { id: 'tr-8', name: 'Vivaan Menon', email: 'vivaan.menon@example.com', avatarColor: colorForSeed(8), clients: 11, specialization: 'Bodybuilding', secondaryFocus: 'Strength Training', status: 'Active', joinDate: 'Jul 22, 2026' },
  { id: 'tr-9', name: 'Ira Chandran', email: 'ira.chandran@example.com', avatarColor: colorForSeed(9), clients: 7, specialization: 'Pilates', secondaryFocus: 'Mobility', status: 'Active', joinDate: 'Aug 3, 2026' },
  { id: 'tr-10', name: 'Dev Oberoi', email: 'dev.oberoi@example.com', avatarColor: colorForSeed(10), clients: 6, specialization: 'General Fitness', secondaryFocus: 'Weight Loss', status: 'Active', joinDate: 'Sep 1, 2026' },
  { id: 'tr-11', name: 'Aditya Rao', email: 'aditya@example.com', avatarColor: colorForSeed(11), clients: 0, specialization: 'CrossFit', secondaryFocus: 'HIIT', status: 'Pending', joinDate: 'Oct 18, 2026' },
  { id: 'tr-12', name: 'Neha Bansal', email: 'neha.bansal@example.com', avatarColor: colorForSeed(12), clients: 0, specialization: 'Pilates', secondaryFocus: 'Mobility', status: 'Pending', joinDate: 'Oct 19, 2026' },
];

function makeMember(
  id: string,
  seed: number,
  name: string,
  status: MembershipStatus,
  plan: MembershipPlanName,
  duration: MembershipDuration,
  trainer: { id: string; name: string } | null,
  joinDate: string,
  expiresOn: string,
  daysRemaining: number,
): GymOwnerMember {
  return {
    id,
    name,
    email: emailForName(name),
    phone: phoneForSeed(seed),
    avatarColor: colorForSeed(seed),
    membershipPlan: plan,
    membershipDuration: duration,
    status,
    trainer,
    joinDate,
    expiresOn,
    daysRemaining,
  };
}

const HANDWRITTEN_MEMBERS: GymOwnerMember[] = [
  makeMember('mem-1', 1, 'Priya Sharma', 'Active', 'Premium', '12 months', { id: 'tr-1', name: 'Aarav Patel' }, 'Jan 10, 2026', 'Jan 10, 2027', 82),
  makeMember('mem-2', 2, 'Rahul Mehta', 'Active', 'Standard', '6 months', { id: 'tr-2', name: 'Sneha Kapoor' }, 'Feb 5, 2026', 'Aug 5, 2027', 120),
  makeMember('mem-3', 3, 'Neha Kapoor', 'Expiring Soon', 'Premium', '12 months', { id: 'tr-3', name: 'Rohit Verma' }, 'Oct 22, 2025', 'Oct 25, 2026', 3),
  makeMember('mem-4', 4, 'Karan Singh', 'Active', 'Standard', '6 months', { id: 'tr-1', name: 'Aarav Patel' }, 'Mar 15, 2026', 'Sep 15, 2026', 61),
  makeMember('mem-5', 5, 'Ananya Desai', 'Active', 'Premium', '12 months', { id: 'tr-4', name: 'Pooja Nair' }, 'Apr 2, 2026', 'Apr 2, 2027', 95),
  makeMember('mem-6', 6, 'Vikram Joshi', 'Inactive', 'Basic', '3 months', null, 'May 18, 2026', 'Aug 18, 2026', -10),
  makeMember('mem-7', 7, 'Meera Iyer', 'Active', 'Standard', '6 months', { id: 'tr-2', name: 'Sneha Kapoor' }, 'Jun 1, 2026', 'Dec 1, 2026', 70),
  makeMember('mem-8', 8, 'Arjun Reddy', 'Active', 'Premium', '12 months', { id: 'tr-3', name: 'Rohit Verma' }, 'Jun 20, 2026', 'Jun 20, 2027', 110),
];

const MEMBER_COUNT_TARGET = 246;
const STATUS_BUCKETS: { status: MembershipStatus; target: number }[] = [
  { status: 'Active', target: 213 },
  { status: 'Expiring Soon', target: 18 },
  { status: 'Paused', target: 9 },
  { status: 'Inactive', target: 6 },
];

function statusCountsSoFar(members: GymOwnerMember[]) {
  // This mock-only module only ever generates the four legacy statuses
  // (Pending/Suspended/Removed are real-data-only, see gymOwnerContext.tsx).
  const counts: Record<MembershipStatus, number> = {
    Active: 0, 'Expiring Soon': 0, Paused: 0, Inactive: 0, Pending: 0, Suspended: 0, Removed: 0,
  };
  members.forEach((m) => {
    counts[m.status] += 1;
  });
  return counts;
}

function generateRemainingMembers(): GymOwnerMember[] {
  const existingCounts = statusCountsSoFar(HANDWRITTEN_MEMBERS);
  const queue: MembershipStatus[] = [];
  STATUS_BUCKETS.forEach(({ status, target }) => {
    const remaining = target - existingCounts[status];
    for (let i = 0; i < remaining; i += 1) {
      queue.push(status);
    }
  });

  const generated: GymOwnerMember[] = [];
  let seed = 100;
  for (let i = 0; i < queue.length; i += 1) {
    seed += 1;
    const status = queue[i];
    const name = nameForSeed(seed);
    const planInfo = PLANS[seed % PLANS.length];
    const hasTrainer = seed % 5 !== 0;
    const trainerRef = hasTrainer ? TRAINER_REFS[seed % TRAINER_REFS.length] : null;
    const join = joinDateForSeed(seed);
    let expiresOn = 'Jan 1, 2027';
    let daysRemaining = 180;
    if (status === 'Expiring Soon') {
      daysRemaining = 1 + (seed % 10);
      expiresOn = `Nov ${(seed % 20) + 1}, 2026`;
    } else if (status === 'Inactive') {
      daysRemaining = -1 - (seed % 60);
      expiresOn = `Sep ${(seed % 20) + 1}, 2026`;
    } else if (status === 'Paused') {
      daysRemaining = 30 + (seed % 90);
      expiresOn = `Dec ${(seed % 20) + 1}, 2026`;
    } else {
      daysRemaining = 100 + (seed % 200);
      expiresOn = `Mar ${(seed % 20) + 1}, 2027`;
    }

    generated.push(
      makeMember(
        `mem-gen-${i + 1}`,
        seed,
        name,
        status,
        planInfo.plan,
        planInfo.duration,
        trainerRef,
        join,
        expiresOn,
        daysRemaining,
      ),
    );
  }
  return generated;
}

// Disambiguate generated names that collide (keeps emails unique-ish without
// looking obviously templated in the table).
function dedupeNames(members: GymOwnerMember[]): GymOwnerMember[] {
  const seen = new Map<string, number>();
  return members.map((m) => {
    const count = seen.get(m.name) || 0;
    seen.set(m.name, count + 1);
    if (count === 0) return m;
    const suffixed = `${m.name} ${String.fromCharCode(65 + (count % 26))}`;
    return { ...m, name: suffixed, email: emailForName(suffixed) };
  });
}

export const INITIAL_MEMBERS: GymOwnerMember[] = dedupeNames([
  ...HANDWRITTEN_MEMBERS,
  ...generateRemainingMembers(),
]).slice(0, MEMBER_COUNT_TARGET);

export const ANALYTICS_KPI: AnalyticsKpiSnapshot = {
  revenue: { value: 842000, change: '+9%', supporting: 'This month' },
  retentionRate: { value: 91, change: '+2%', supporting: 'vs. last month' },
  trainerUtilization: { value: 78, change: '+4%', supporting: 'Avg. capacity used' },
  churnRate: { value: 4.2, change: '-0.6%', supporting: 'Members lost this month' },
};

export const REVENUE_TREND: RevenuePoint[] = [
  { month: 'Apr', revenue: 612000 },
  { month: 'May', revenue: 658000 },
  { month: 'Jun', revenue: 691000 },
  { month: 'Jul', revenue: 734000 },
  { month: 'Aug', revenue: 779000 },
  { month: 'Sep', revenue: 805000 },
  { month: 'Oct', revenue: 842000 },
];

export const GYM_WEEKLY_ACTIVITY: WorkoutCompletionPoint[] = [
  { label: 'Oct 1', count: 142 },
  { label: 'Oct 8', count: 158 },
  { label: 'Oct 15', count: 171 },
  { label: 'Oct 22', count: 165 },
  { label: 'Oct 29', count: 183 },
];

const PLAN_MIX_COLORS: Record<MembershipPlanName, string> = {
  Basic: '#0284C7',
  Standard: '#7C3AED',
  Premium: '#D97706',
};

export function deriveMembershipPlanMix(members: GymOwnerMember[]): MembershipPlanMixSlice[] {
  const counts: Record<MembershipPlanName, number> = { Basic: 0, Standard: 0, Premium: 0 };
  members.forEach((m) => {
    if (!m.membershipPlan) return;
    counts[m.membershipPlan] += 1;
  });
  return (Object.keys(counts) as MembershipPlanName[]).map((plan) => ({
    plan,
    count: counts[plan],
    color: PLAN_MIX_COLORS[plan],
  }));
}

const TRAINER_CAPACITY = 30;

export function deriveTrainerUtilization(trainers: GymOwnerTrainer[], limit = 6): TrainerUtilizationPoint[] {
  return trainers
    .filter((t) => t.status === 'Active')
    .sort((a, b) => b.clients - a.clients)
    .slice(0, limit)
    .map((t) => ({
      trainerId: t.id,
      trainerName: t.name,
      clients: t.clients,
      capacity: TRAINER_CAPACITY,
    }));
}

export const INITIAL_MEMBERSHIP_PLAN_DEFINITIONS: MembershipPlanDefinition[] = [
  {
    plan: 'Basic',
    price: 1499,
    billingPeriod: '3 months',
    color: '#0284C7',
    features: ['Gym floor access', 'Locker room access', 'Basic equipment orientation'],
  },
  {
    plan: 'Standard',
    price: 2999,
    billingPeriod: '6 months',
    color: '#7C3AED',
    features: ['Everything in Basic', '2 group classes / week', '1 trainer check-in / month', 'Diet consultation'],
  },
  {
    plan: 'Premium',
    price: 5499,
    billingPeriod: '12 months',
    color: '#D97706',
    features: ['Everything in Standard', 'Unlimited group classes', 'Dedicated personal trainer', 'Monthly body composition scan', 'Priority booking'],
  },
];

const WORKOUT_COMPLETION_BASE: WorkoutCompletionPointSeed[] = [
  { label: 'Oct 1', count: 4 }, { label: 'Oct 4', count: 6 }, { label: 'Oct 8', count: 5 },
  { label: 'Oct 11', count: 7 }, { label: 'Oct 15', count: 6 }, { label: 'Oct 18', count: 8 },
  { label: 'Oct 22', count: 7 }, { label: 'Oct 25', count: 9 }, { label: 'Oct 29', count: 8 },
];
type WorkoutCompletionPointSeed = { label: string; count: number };

const BRANCHES = ['Mohali — Phase 7', 'Chandigarh — Sector 17', 'Zirakpur — VIP Road', 'Panchkula — Sector 5'];
const WEIGHT_TREND_LABELS = ['Jul 1', 'Jul 15', 'Aug 1', 'Aug 15', 'Sep 1', 'Sep 15', 'Oct 1', 'Oct 15', 'Oct 22'];

export function deriveMemberProfile(memberId: string, memberName = 'Member'): MemberProfileData {
  const seed = memberId.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const workoutsCompleted = 30 + (seed % 40);
  const currentStreak = 1 + (seed % 10);
  const bestStreak = currentStreak + 2 + (seed % 10);
  const weightChange = -(1 + (seed % 60) / 10);
  const adherence = 60 + (seed % 35);
  const startWeight = 68 + (seed % 15);
  const latestWeightKg = Math.round((startWeight + weightChange) * 10) / 10;
  const bodyFatPct = seed % 3 === 0 ? 14 + (seed % 12) : null;
  const branch = BRANCHES[seed % BRANCHES.length];

  const weightTrend: WeightTrendPoint[] = WEIGHT_TREND_LABELS.map((label, i) => {
    const progress = i / (WEIGHT_TREND_LABELS.length - 1);
    const wobble = Math.sin((seed + i) * 1.3) * 0.3;
    return { label, weightKg: Math.round((startWeight + weightChange * progress + wobble) * 10) / 10 };
  });

  return {
    memberCode: `M-${String(10000 + ((seed * 37) % 89999)).slice(0, 5)}`,
    branch,
    emergencyContactAdded: seed % 4 !== 0,
    appAccessEnabled: seed % 5 !== 0,
    accountCreated: 'Feb 5, 2026, 10:15 AM',
    lastActive: 'Today, 10:15 AM',
    progress: {
      workoutsCompleted,
      currentStreakDays: currentStreak,
      bestStreakDays: bestStreak,
      weightChangeKg: Math.round(weightChange * 10) / 10,
      planAdherencePct: adherence,
      latestWeightKg,
      latestWeightDate: 'Oct 22, 2026',
      bodyFatPct,
    },
    recentActivity: [
      { id: `${memberId}-a1`, description: 'Completed Upper Body Workout', timestamp: '2 hours ago' },
      { id: `${memberId}-a2`, description: 'Logged a meal', timestamp: '3 hours ago' },
      { id: `${memberId}-a3`, description: 'Checked in at gym', timestamp: 'Today, 10:15 AM' },
      { id: `${memberId}-a4`, description: `Updated weight (${latestWeightKg} kg)`, timestamp: 'Yesterday' },
      { id: `${memberId}-a5`, description: 'Added progress photo', timestamp: '2 days ago' },
    ],
    workoutCompletion: WORKOUT_COMPLETION_BASE.map((pt) => ({
      label: pt.label,
      count: Math.max(1, (pt.count + (seed % 3)) % 10),
    })),
    weightTrend,
    nutritionAdherence: [
      { label: 'On Track', value: 78, color: '#10B981' },
      { label: 'Over Target', value: 15, color: '#D97706' },
      { label: 'Under Target', value: 7, color: '#0284C7' },
    ],
    notes: [
      'Prefers morning sessions before 9 AM.',
      'Recovering from a minor shoulder strain — avoid heavy overhead pressing until cleared.',
      'Interested in switching to a strength-focused program next quarter.',
    ],
    auditTrail: [
      { id: `${memberId}-t1`, dateTime: 'Oct 22, 2026, 10:15 AM', event: 'Completed workout', details: 'Upper Body Workout', actor: memberName, source: 'Mobile App' },
      { id: `${memberId}-t2`, dateTime: 'Oct 22, 2026, 8:30 AM', event: 'Logged a meal', details: 'Grilled Chicken Bowl (520 kcal)', actor: memberName, source: 'Mobile App' },
      { id: `${memberId}-t3`, dateTime: 'Oct 21, 2026, 6:45 PM', event: 'Checked in at gym', details: branch, actor: memberName, source: 'Mobile App' },
      { id: `${memberId}-t4`, dateTime: 'Oct 21, 2026, 9:20 AM', event: 'Updated weight', details: `${latestWeightKg} kg (${weightChange < 0 ? '' : '+'}${Math.round((weightChange / 9) * 10) / 10} kg)`, actor: memberName, source: 'Mobile App' },
      { id: `${memberId}-t5`, dateTime: 'Oct 20, 2026, 11:10 AM', event: 'Plan assigned', details: 'Standard Plan (6 months)', actor: 'Sneha Kapoor', source: 'Web App' },
    ],
  };
}
