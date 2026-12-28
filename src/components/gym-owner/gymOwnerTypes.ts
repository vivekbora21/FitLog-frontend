// Typed models for the Gym Owner module.
// MOCK DATA SEAM: these types describe the shape gymOwnerData.ts currently
// fabricates locally. When the Django REST API is wired up, keep these types
// (or thin wrappers around the real serializer output) and replace the
// functions in gymOwnerContext.tsx that read from gymOwnerData.ts with calls
// to lib/api.ts — components never import gymOwnerData.ts directly, so no
// presentation component should need to change.

// Mock-only statuses ('Expiring Soon' / 'Paused') describe a billing-plan
// lifecycle that has no backend model — see gymOwnerData.ts header. Real
// members (fetched via the Django API, see gymOwnerContext.tsx) use the
// GymMembership status values instead: Pending / Active / Suspended /
// Inactive / Removed.
export type MembershipStatus = 'Active' | 'Expiring Soon' | 'Paused' | 'Inactive' | 'Pending' | 'Suspended' | 'Removed';
export type MembershipPlanName = 'Basic' | 'Standard' | 'Premium';
export type MembershipDuration = '3 months' | '6 months' | '12 months';
export type TrainerStatus = 'Active' | 'Pending' | 'Inactive' | 'Suspended' | 'Removed';

export interface GymOwnerTrainerRef {
  id: string;
  name: string;
  notes?: string;
}

export interface GymOwnerMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarColor: string;
  // Mock-only membership-plan/billing display — absent on real members
  // fetched from the API (no backend billing model; see skip-billing
  // decision). Real rows show branch/joinMethod instead.
  membershipPlan?: MembershipPlanName;
  membershipDuration?: MembershipDuration;
  expiresOn?: string;
  daysRemaining?: number;
  status: MembershipStatus;
  trainer: GymOwnerTrainerRef | null;
  joinDate: string;
  // Real-data-only fields (undefined for mock members).
  isReal?: boolean;
  branchId?: string | null;
  branchName?: string | null;
  membershipPlanId?: string | null;
  membershipPlanName?: string | null;
  membershipPlanPriceInr?: number | null;
  joinMethod?: string;
  suspendedAt?: string | null;
  removalReason?: string;
  shareWorkouts?: boolean;
  shareProgress?: boolean;
  shareNutrition?: boolean;
  shareMeasurements?: boolean;
}

export interface GymOwnerTrainer {
  id: string;
  userId?: string | number;
  name: string;
  email: string;
  avatarColor: string;
  clients: number;
  specialization: string;
  secondaryFocus: string;
  status: TrainerStatus;
  joinDate: string;
  branchId?: string | null;
  branchName?: string | null;
  isReal?: boolean;
  isInvitation?: boolean;
  invitationId?: string;
}

// Real-data-backed events only (gym check-in/attendance has no backend
// model, so there is no 'checkin'/'workout' kind here — see
// gymOwnerContext.tsx computeRecentActivity).
export interface ActivityItem {
  id: string;
  kind: 'signup' | 'suspended' | 'removed' | 'joinRequest' | 'invitation';
  memberName: string;
  description: string;
  timestamp: string;
}

export interface KpiMetric {
  value: number;
  change: string;
  supporting: string;
}

export interface KpiSnapshot {
  totalMembers: KpiMetric;
  activeMemberships: KpiMetric;
  trainers: KpiMetric;
  // Replaces a mock "today's check-ins" metric — there's no gym
  // check-in/attendance model in the backend, so this is a real metric
  // (new member+trainer signups in the trailing 7 days) instead.
  newSignups: KpiMetric;
}

export interface MemberGrowthPoint {
  month: string;
  newMembers: number;
  activeMembers: number;
}

export interface MembershipStatusSlice {
  status: MembershipStatus;
  count: number;
  color: string;
}

export interface WorkoutCompletionPoint {
  label: string;
  count: number;
}

export interface RevenuePoint {
  month: string;
  revenue: number;
}

export interface MembershipPlanMixSlice {
  plan: string;
  count: number;
  color: string;
  monthlyRevenueInr?: number;
}

export interface TrainerUtilizationPoint {
  trainerId: string;
  trainerName: string;
  clients: number;
  capacity: number;
  assignedWorkouts?: number;
  completedWorkouts?: number;
}

export interface AnalyticsKpiSnapshot {
  revenue: KpiMetric;
  retentionRate: KpiMetric;
  trainerUtilization: KpiMetric;
  churnRate: KpiMetric;
}

// Membership plan pricing/features are mock-only — there is no backend model
// for per-gym membership tiers (see gymOwnerData.ts header). Workout Programs,
// by contrast, read/write the real Routine/AssignedWorkout API (see
// CreateWorkoutPlanModal.tsx and AssignProgramModal.tsx).
export interface MembershipPlanDefinition {
  plan: MembershipPlanName;
  price: number;
  billingPeriod: MembershipDuration;
  features: string[];
  color: string;
}

export interface NutritionAdherenceSlice {
  label: 'On Track' | 'Over Target' | 'Under Target';
  value: number;
  color: string;
}

export interface MemberProgressOverview {
  workoutsCompleted: number;
  currentStreakDays: number;
  bestStreakDays: number;
  weightChangeKg: number;
  planAdherencePct: number;
  latestWeightKg: number;
  latestWeightDate: string;
  bodyFatPct: number | null;
}

export interface MemberActivityLogItem {
  id: string;
  description: string;
  timestamp: string;
}

export interface WeightTrendPoint {
  label: string;
  weightKg: number;
}

export interface AuditTrailItem {
  id: string;
  dateTime: string;
  event: string;
  details: string;
  actor: string;
  source: string;
}

export interface MemberProfileData {
  memberCode: string;
  branch: string;
  emergencyContactAdded: boolean;
  appAccessEnabled: boolean;
  accountCreated: string;
  lastActive: string;
  progress: MemberProgressOverview;
  recentActivity: MemberActivityLogItem[];
  workoutCompletion: WorkoutCompletionPoint[];
  weightTrend: WeightTrendPoint[];
  nutritionAdherence: NutritionAdherenceSlice[];
  notes: string[];
  auditTrail: AuditTrailItem[];
}

export interface TrainerInviteDraft {
  fullName: string;
  email: string;
  specialization: string;
  note: string;
}

export interface NewMemberDraft {
  name: string;
  email: string;
  phone: string;
  membershipPlan: MembershipPlanName;
  trainerId: string | null;
}

// CreateWorkoutPlanModal: wired to the real Django API (workouts/routines +
// assigned-workouts via POST /workouts/plans/), unlike the rest of this module
// which is still mock data behind gymOwnerContext.tsx — see that file's header.
export interface WorkoutPlanExerciseDraft {
  exerciseId: string;
  exerciseName: string;
  primaryMuscle: string;
  targetSets: number;
  targetReps: string;
  restSeconds: number;
}

export interface NewWorkoutPlanDraft {
  name: string;
  description: string;
  clientUserId: string;
  trainerUserId: string | null;
  scheduledDate: string;
  exercises: WorkoutPlanExerciseDraft[];
}

// ---------------------------------------------------------------------------
// Gym Settings — redesigned tabs (Gym Profile / Branches / Opening Hours /
// Facilities). All of it is backed by real Django models now: Gym carries
// business_type/website/country/state/postal_code/facilities, GymBranch
// carries email/manager_name/is_active/is_main/city/state/country/postal_code,
// and GymOpeningHours/GymHoliday are their own tables (see backend/gyms).
// FacilityGroup/FacilityItem/Gym/GymBranchData live in shared/types.ts since
// they're part of the real API shape, not UI-only.
// ---------------------------------------------------------------------------

export interface BranchFormDraft {
  name: string;
  address: string;
  phone: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  email: string;
  managerName: string;
  isActive: boolean;
}
