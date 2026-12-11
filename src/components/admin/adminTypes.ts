export type GymStatus = 'Active' | 'Trial' | 'Past due' | 'Suspended';
export type UserStatus = 'Active' | 'Inactive' | 'Suspended';
export type UserRole = 'Member' | 'Trainer' | 'Gym Owner' | 'Super Admin';
export type PlanTierName = 'Starter' | 'Growth' | 'Pro';
export type BillingCycle = 'Monthly' | 'Annual';

export interface AdminGym {
  id: string;
  name: string;
  city: string;
  ownerName: string;
  ownerEmail?: string;
  plan: PlanTierName;
  membersCount: number;
  status: GymStatus;
  nextRenewal: string;
  amountMonthly: number;
  address?: string;
  phone?: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  dbRole?: string;
  gymName: string;
  gymId?: string;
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
  name: PlanTierName;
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
  adminName: string;
  adminEmail: string;
  action: string;
  details: string;
  ipAddress: string;
  resourceType?: string;
  resourceId?: string;
  rawPayload?: Record<string, unknown>;
}

export interface AdminExerciseItem {
  id: string;
  name: string;
  category: string;
  muscleGroup: string;
  equipment: string;
  status: 'Active' | 'Inactive';
  difficulty?: string;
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
