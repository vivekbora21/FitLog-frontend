export type GymStatus = 'Active' | 'Trial' | 'Past due' | 'Suspended';
export type UserStatus = 'Active' | 'Inactive' | 'Suspended';
export type UserRole = 'Member' | 'Trainer' | 'Gym Owner' | 'Super Admin';
export type PlanTierName = 'Starter' | 'Growth' | 'Pro';
export type BillingCycle = 'Monthly' | 'Annual';

export interface AdminGymBranch {
  id: string;
  name: string;
  city: string;
  address: string;
  isMain: boolean;
  isActive: boolean;
}

export interface AdminGym {
  id: string;
  name: string;
  slug?: string;
  city: string;
  ownerName: string;
  ownerEmail?: string;
  plan: PlanTierName;
  planCode?: string;
  membersCount: number;
  trainersCount?: number;
  branchesCount?: number;
  status: GymStatus;
  statusCode?: string;
  nextRenewal: string;
  nextRenewalIso?: string;
  amountMonthly: number;
  billingCycle?: string;
  address?: string;
  phone?: string;
  email?: string;
  allowOpenJoin?: boolean;
  createdAt?: string;
  branches?: AdminGymBranch[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: UserRole;
  dbRole?: string;
  gymName: string;
  gymId?: string | null;
  isPremium: boolean;
  status: UserStatus;
  joinedDate?: string;
  avatarUrl?: string;
}

export interface AdminSubscription {
  id: string;
  gymId?: string;
  gymName: string;
  plan: PlanTierName;
  amount: number;
  status: GymStatus;
  billingCycle: BillingCycle;
  nextRenewal: string;
  lastPaymentDate?: string;
  invoiceId?: string;
}

export interface PlanFeatureEntitlement {
  id: string;
  name: string;
  code: string;
  description: string;
  starter: boolean | string;
  growth: boolean | string;
  pro: boolean | string;
}

export interface AdminPlanTier {
  id: string;
  code?: string;
  name: PlanTierName | string;
  priceMonthly: number;
  subtitle: string;
  popular?: boolean;
  features: string[];
  unsupportedFeatures: string[];
  maxMembers: number | 'Unlimited';
  maxBranches: number | 'Unlimited';
  supportTier: string;
  brandingTier: string;
  customIntegrations: boolean;
}

export interface AdminAuditLog {
  id: string;
  timestamp: string;
  createdAtIso?: string;
  adminName: string;
  adminEmail: string;
  action: string;
  actionCode?: string;
  details: string;
  ipAddress: string;
  resourceType?: string;
  resourceId?: string;
  gymName?: string | null;
  rawPayload?: Record<string, unknown>;
}

export interface AdminExerciseItem {
  id: string;
  name: string;
  slug?: string;
  category: string;
  muscleGroup: string;
  primaryMuscleId?: string;
  primaryMuscleSlug?: string;
  equipment: string;
  equipmentId?: string;
  instructions?: string;
  videoUrl?: string;
  metValue?: number | null;
  status: 'Active' | 'Inactive';
  difficulty?: string;
}

export interface AdminFoodItem {
  id: string;
  name: string;
  servingLabel: string;
  servingGrams?: number | null;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  status: 'Active' | 'Inactive';
}

export interface PlatformSettingsData {
  platformName: string;
  supportEmail: string;
  defaultCurrency: string;
  timezone: string;
  maintenanceMode: boolean;
  allowRegistrations: boolean;
  enforceMFA: boolean;
  sessionTimeoutMinutes: number;
  brandPrimaryColor?: string;
  emailFromName?: string;
  razorpayWebhookUrl?: string;
}

export interface AdminOverviewData {
  range: string;
  kpis: {
    mrr: number;
    arr: number;
    activeGyms: number;
    totalGyms: number;
    trialGyms: number;
    suspendedGyms: number;
    totalUsers: number;
    activeUsers: number;
    premiumUsers: number;
    freeUsers: number;
    newUsersInRange: number;
    newGymsInRange: number;
    workoutsInRange: number;
    totalWorkouts: number;
    totalMeals: number;
    totalExercises: number;
    totalFoods: number;
  };
  planDistribution: Array<{ name: string; count: number; color: string }>;
  growthSeries: Array<{ label: string; users: number; gyms: number; workouts: number }>;
  recentActivity: AdminAuditLog[];
}

export interface AdminUserDetail {
  id: string;
  name: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phone?: string;
  status: 'Active' | 'Inactive' | 'Suspended';
  platformRole: string;
  dbRole?: string;
  createdAt: string;
  createdAtTime?: string;
  lastActive: string;
  avatarUrl?: string;
  isAuthorizedPlatformAdmin: boolean;
  profileMetrics?: {
    hasProfile: boolean;
    dateOfBirth: string | null;
    heightCm: number | null;
    weightKg: number | null;
    sex: string | null;
    activityLevel: string | null;
    fitnessGoal: string | null;
    dietPreference: string | null;
    unitPreference: string;
    timezone: string;
    bio: string;
    workoutCount: number;
    routineCount: number;
    prCount: number;
    activeProgramName: string | null;
  };
  subscription: {
    isPremium: boolean;
    plan: string;
    tier: string;
    status: 'Active' | 'Inactive' | 'Cancelled';
    nextRenewal: string;
    billingCycle: string;
    paymentMethod: string | null;
    invoices: Array<{
      id: string;
      date: string;
      amount: string;
      plan: string;
      status: string;
      paymentMethod?: string;
    }>;
  };
  memberships: Array<{
    id: string;
    gymId: string;
    gymName: string;
    gymCity: string;
    gymAddress?: string;
    gymPhone?: string;
    gymEmail?: string;
    role: string;
    roleCode: string;
    status: 'Active' | 'Inactive' | 'Suspended';
    statusCode: string;
    joinedDate: string;
    privacy?: {
      shareWorkouts: boolean;
      shareProgress: boolean;
      shareNutrition: boolean;
      shareMeasurements: boolean;
    };
  }>;
  recentActivity: Array<{
    id: string;
    title: string;
    timestamp: string;
    category: string;
    type: string;
  }>;
  security: {
    twoFactorEnabled: boolean;
    passwordUpdated: string;
    activeSessions: number;
    signInLogs: Array<{
      id: string;
      timestamp: string;
      event: string;
      device: string;
      ipAddress: string;
      location: string;
      status: string;
      isValid?: boolean;
    }>;
    restrictedNotice: string | null;
  };
  auditHistory: Array<{
    id: string;
    timestamp: string;
    adminName: string;
    adminEmail: string;
    action: string;
    details: string;
    ipAddress: string;
  }>;
}
