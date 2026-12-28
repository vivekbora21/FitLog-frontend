'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AdminGym,
  AdminUser,
  AdminSubscription,
  AdminPlanTier,
  AdminAuditLog,
  AdminExerciseItem,
  AdminFoodItem,
  AdminOverviewData,
  PlatformSettingsData,
  GymStatus,
  UserStatus,
  PlanTierName,
} from './adminTypes';
import type { EquipmentType, MuscleGroup } from '@/lib/types';
import { api } from '@/lib/api';

interface AdminContextType {
  gyms: AdminGym[];
  users: AdminUser[];
  subscriptions: AdminSubscription[];
  plans: AdminPlanTier[];
  auditLogs: AdminAuditLog[];
  exercises: AdminExerciseItem[];
  foods: AdminFoodItem[];
  muscleGroups: MuscleGroup[];
  equipmentTypes: EquipmentType[];
  settings: PlatformSettingsData;
  overview: AdminOverviewData | null;
  loading: boolean;
  error: string | null;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  refreshAll: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  refreshGyms: () => Promise<void>;
  refreshAuditLogs: () => Promise<void>;
  refreshOverview: (range?: string) => Promise<void>;
  addGym: (gym: {
    name: string;
    city: string;
    ownerEmail?: string;
    plan: PlanTierName;
    address?: string;
    phone?: string;
    email?: string;
  }) => Promise<AdminGym>;
  updateGymStatus: (id: string, status: GymStatus, reason?: string) => Promise<void>;
  updateGymPlan: (id: string, plan: PlanTierName, reason?: string) => Promise<void>;
  deleteGym: (id: string) => Promise<void>;
  updateUserStatus: (id: string, status: UserStatus, reason?: string) => Promise<void>;
  updateSubscriptionStatus: (id: string, status: GymStatus, reason?: string) => Promise<void>;
  createPlanTier: (payload: Omit<AdminPlanTier, 'id'>) => Promise<AdminPlanTier>;
  updatePlanTier: (id: string, updates: Partial<AdminPlanTier>) => Promise<void>;
  addExercise: (exercise: {
    name: string;
    primaryMuscleId: string;
    equipmentId: string;
    instructions?: string;
    metValue?: number | null;
  }) => Promise<AdminExerciseItem>;
  updateExercise: (
    id: string,
    updates: {
      name?: string;
      primaryMuscleId?: string;
      equipmentId?: string;
      instructions?: string;
      metValue?: number | null;
    },
  ) => Promise<void>;
  deleteExercise: (id: string) => Promise<void>;
  addFood: (food: {
    name: string;
    servingLabel: string;
    servingGrams?: number | null;
    calories: number;
    proteinG: number;
    carbsG: number;
    fatG: number;
  }) => Promise<AdminFoodItem>;
  updateFood: (id: string, updates: Partial<AdminFoodItem>) => Promise<void>;
  deleteFood: (id: string) => Promise<void>;
  updateSettings: (newSettings: Partial<PlatformSettingsData>) => Promise<PlatformSettingsData>;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const DEFAULT_SETTINGS: PlatformSettingsData = {
  platformName: 'FitLog',
  supportEmail: 'support@fitlog.app',
  defaultCurrency: 'INR (₹)',
  timezone: 'Asia/Kolkata (GMT+5:30)',
  maintenanceMode: false,
  allowRegistrations: true,
  enforceMFA: true,
  sessionTimeoutMinutes: 60,
  brandPrimaryColor: '#10B981',
  emailFromName: 'FitLog',
  razorpayWebhookUrl: '',
};

const LEGACY_STORAGE_KEYS = [
  'fitlog_admin_gyms',
  'fitlog_admin_users',
  'fitlog_admin_subs',
  'fitlog_admin_plans',
  'fitlog_admin_logs',
  'fitlog_admin_exercises',
  'fitlog_admin_settings',
];

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gyms, setGyms] = useState<AdminGym[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [plans, setPlans] = useState<AdminPlanTier[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>([]);
  const [exercises, setExercises] = useState<AdminExerciseItem[]>([]);
  const [foods, setFoods] = useState<AdminFoodItem[]>([]);
  const [muscleGroups, setMuscleGroups] = useState<MuscleGroup[]>([]);
  const [equipmentTypes, setEquipmentTypes] = useState<EquipmentType[]>([]);
  const [settings, setSettings] = useState<PlatformSettingsData>(DEFAULT_SETTINGS);
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const subscriptions: AdminSubscription[] = useMemo(
    () =>
      gyms.map((g) => ({
        id: g.id,
        gymId: g.id,
        gymName: g.name,
        plan: g.plan,
        amount: g.amountMonthly,
        status: g.status,
        billingCycle: (g.billingCycle as 'Monthly' | 'Annual') || 'Monthly',
        nextRenewal: g.nextRenewal,
        lastPaymentDate: g.createdAt || '—',
      })),
    [gyms],
  );

  const refreshUsers = useCallback(async () => {
    const dbUsers = await api.getAdminUsers();
    setUsers(dbUsers);
  }, []);

  const refreshGyms = useCallback(async () => {
    const dbGyms = await api.getAdminGyms();
    setGyms(dbGyms);
  }, []);

  const refreshAuditLogs = useCallback(async () => {
    const dbLogs = await api.getAdminAuditLogs();
    setAuditLogs(dbLogs);
  }, []);

  const refreshOverview = useCallback(async (range = '30d') => {
    const ov = await api.getAdminOverview(range);
    setOverview(ov);
  }, []);

  const fetchAdminPayload = useCallback(async () => {
    const [
      ov,
      dbGyms,
      dbUsers,
      dbPlans,
      dbLogs,
      dbExercises,
      dbFoods,
      dbMuscles,
      dbEquipments,
      dbSettings,
    ] = await Promise.all([
      api.getAdminOverview('30d'),
      api.getAdminGyms(),
      api.getAdminUsers(),
      api.getAdminPlans(),
      api.getAdminAuditLogs(),
      api.getAdminExercises(),
      api.getAdminFoods(),
      api.getMuscleGroups(),
      api.getEquipmentTypes(),
      api.getAdminSettings(),
    ]);
    setOverview(ov);
    setGyms(dbGyms);
    setUsers(dbUsers);
    setPlans(dbPlans);
    setAuditLogs(dbLogs);
    setExercises(dbExercises);
    setFoods(dbFoods);
    setMuscleGroups(Array.isArray(dbMuscles) ? dbMuscles : []);
    setEquipmentTypes(Array.isArray(dbEquipments) ? dbEquipments : []);
    setSettings(dbSettings);
  }, []);

  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await fetchAdminPayload();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admin platform data.');
    } finally {
      setLoading(false);
    }
  }, [fetchAdminPayload]);

  useEffect(() => {
    let active = true;
    if (typeof window !== 'undefined') {
      for (const k of LEGACY_STORAGE_KEYS) {
        localStorage.removeItem(k);
      }
    }
    Promise.all([
      api.getAdminOverview('30d'),
      api.getAdminGyms(),
      api.getAdminUsers(),
      api.getAdminPlans(),
      api.getAdminAuditLogs(),
      api.getAdminExercises(),
      api.getAdminFoods(),
      api.getMuscleGroups(),
      api.getEquipmentTypes(),
      api.getAdminSettings(),
    ])
      .then(
        ([
          ov,
          dbGyms,
          dbUsers,
          dbPlans,
          dbLogs,
          dbExercises,
          dbFoods,
          dbMuscles,
          dbEquipments,
          dbSettings,
        ]) => {
          if (!active) return;
          setOverview(ov);
          setGyms(dbGyms);
          setUsers(dbUsers);
          setPlans(dbPlans);
          setAuditLogs(dbLogs);
          setExercises(dbExercises);
          setFoods(dbFoods);
          setMuscleGroups(Array.isArray(dbMuscles) ? dbMuscles : []);
          setEquipmentTypes(Array.isArray(dbEquipments) ? dbEquipments : []);
          setSettings(dbSettings);
        },
      )
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load admin platform data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const addGym: AdminContextType['addGym'] = async (payload) => {
    const created = await api.createAdminGym(payload);
    setGyms((prev) => [created, ...prev]);
    await Promise.all([refreshAuditLogs(), refreshOverview(), refreshUsers()]);
    return created;
  };

  const updateGymStatus = async (id: string, status: GymStatus, reason?: string) => {
    const updated = await api.updateAdminGym(id, { status, reason });
    setGyms((prev) => prev.map((g) => (g.id === id ? updated : g)));
    await Promise.all([refreshAuditLogs(), refreshOverview()]);
  };

  const updateGymPlan = async (id: string, plan: PlanTierName, reason?: string) => {
    const updated = await api.updateAdminGym(id, { plan, reason });
    setGyms((prev) => prev.map((g) => (g.id === id ? updated : g)));
    await Promise.all([refreshAuditLogs(), refreshOverview()]);
  };

  const deleteGym = async (id: string) => {
    await api.deleteAdminGym(id);
    setGyms((prev) => prev.filter((g) => g.id !== id));
    await Promise.all([refreshAuditLogs(), refreshOverview(), refreshUsers()]);
  };

  const updateUserStatus = async (id: string, status: UserStatus, reason?: string) => {
    const updated = await api.updateAdminUserStatus(id, status, reason);
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: updated.status as UserStatus } : u)),
    );
    await Promise.all([refreshAuditLogs(), refreshOverview()]);
  };

  const updateSubscriptionStatus = async (id: string, status: GymStatus, reason?: string) => {
    await updateGymStatus(id, status, reason);
  };

  const createPlanTier: AdminContextType['createPlanTier'] = async (payload) => {
    const created = await api.createAdminPlan(payload as unknown as Record<string, unknown>);
    setPlans((prev) => [...prev, created]);
    await refreshAuditLogs();
    return created;
  };

  const updatePlanTier = async (id: string, updates: Partial<AdminPlanTier>) => {
    const updated = await api.updateAdminPlan(id, updates as Record<string, unknown>);
    setPlans((prev) => prev.map((p) => (p.id === id ? updated : p)));
    await Promise.all([refreshAuditLogs(), refreshGyms(), refreshOverview()]);
  };

  const addExercise: AdminContextType['addExercise'] = async (exerciseData) => {
    const created = await api.createAdminExercise(exerciseData);
    setExercises((prev) => [created, ...prev].sort((a, b) => a.name.localeCompare(b.name)));
    await Promise.all([refreshAuditLogs(), refreshOverview()]);
    return created;
  };

  const updateExercise: AdminContextType['updateExercise'] = async (id, updates) => {
    const updated = await api.updateAdminExercise(id, updates);
    setExercises((prev) => prev.map((e) => (e.id === id ? updated : e)));
    await refreshAuditLogs();
  };

  const deleteExercise = async (id: string) => {
    await api.deleteAdminExercise(id);
    setExercises((prev) => prev.filter((e) => e.id !== id));
    await Promise.all([refreshAuditLogs(), refreshOverview()]);
  };

  const addFood: AdminContextType['addFood'] = async (foodData) => {
    const created = await api.createAdminFood(foodData);
    setFoods((prev) => [created, ...prev].sort((a, b) => a.name.localeCompare(b.name)));
    await Promise.all([refreshAuditLogs(), refreshOverview()]);
    return created;
  };

  const updateFood: AdminContextType['updateFood'] = async (id, updates) => {
    const updated = await api.updateAdminFood(id, updates as Record<string, unknown>);
    setFoods((prev) => prev.map((f) => (f.id === id ? updated : f)));
    await refreshAuditLogs();
  };

  const deleteFood = async (id: string) => {
    await api.deleteAdminFood(id);
    setFoods((prev) => prev.filter((f) => f.id !== id));
    await Promise.all([refreshAuditLogs(), refreshOverview()]);
  };

  const updateSettings = async (newSettings: Partial<PlatformSettingsData>) => {
    const updated = await api.updateAdminSettings(newSettings);
    setSettings(updated);
    await refreshAuditLogs();
    return updated;
  };

  return (
    <AdminContext.Provider
      value={{
        gyms,
        users,
        subscriptions,
        plans,
        auditLogs,
        exercises,
        foods,
        muscleGroups,
        equipmentTypes,
        settings,
        overview,
        loading,
        error,
        searchQuery,
        setSearchQuery,
        refreshAll,
        refreshUsers,
        refreshGyms,
        refreshAuditLogs,
        refreshOverview,
        addGym,
        updateGymStatus,
        updateGymPlan,
        deleteGym,
        updateUserStatus,
        updateSubscriptionStatus,
        createPlanTier,
        updatePlanTier,
        addExercise,
        updateExercise,
        deleteExercise,
        addFood,
        updateFood,
        deleteFood,
        updateSettings,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within an AdminProvider');
  }
  return context;
};
