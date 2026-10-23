'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  AdminGym,
  AdminUser,
  AdminSubscription,
  AdminPlanTier,
  AdminAuditLog,
  AdminExerciseItem,
  PlatformSettingsData,
  GymStatus,
  UserStatus,
} from './adminTypes';
import {
  INITIAL_GYMS,
  INITIAL_USERS,
  INITIAL_SUBSCRIPTIONS,
  INITIAL_PLANS,
  INITIAL_AUDIT_LOGS,
  INITIAL_EXERCISES,
  INITIAL_SETTINGS,
} from './adminData';
import { api } from '@/lib/api';

interface AdminContextType {
  gyms: AdminGym[];
  users: AdminUser[];
  subscriptions: AdminSubscription[];
  plans: AdminPlanTier[];
  auditLogs: AdminAuditLog[];
  exercises: AdminExerciseItem[];
  settings: PlatformSettingsData;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  addGym: (gym: Omit<AdminGym, 'id' | 'membersCount'>) => void;
  updateGymStatus: (id: string, status: GymStatus, reason?: string) => void;
  deleteGym: (id: string) => void;
  updateUserStatus: (id: string, status: UserStatus, reason?: string) => void;
  updateSubscriptionStatus: (id: string, status: GymStatus, reason?: string) => void;
  updatePlanTier: (id: string, updates: Partial<AdminPlanTier>) => void;
  addExercise: (exercise: Omit<AdminExerciseItem, 'id'>) => void;
  updateExercise: (id: string, updates: Partial<AdminExerciseItem>) => void;
  deleteExercise: (id: string) => void;
  updateSettings: (newSettings: Partial<PlatformSettingsData>) => void;
  addAuditLog: (action: string, details: string, resourceType?: string, resourceId?: string) => void;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

const STORAGE_KEY_PREFIX = 'fitlog_admin_';

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gyms, setGyms] = useState<AdminGym[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}gyms`);
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_GYMS;
  });

  const [users, setUsers] = useState<AdminUser[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}users`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // If stored users array still contains dummy mock users like Arjun Mehta, discard and use real users
          const hasOldDummy = Array.isArray(parsed) && parsed.some((u: any) => u.name === 'Arjun Mehta' || u.email === 'arjun@example.com');
          if (!hasOldDummy && Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        } catch {}
      }
    }
    return INITIAL_USERS;
  });

  const [subscriptions, setSubscriptions] = useState<AdminSubscription[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}subs`);
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_SUBSCRIPTIONS;
  });

  const [plans, setPlans] = useState<AdminPlanTier[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}plans`);
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_PLANS;
  });

  const [auditLogs, setAuditLogs] = useState<AdminAuditLog[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}logs`);
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_AUDIT_LOGS;
  });

  const [exercises, setExercises] = useState<AdminExerciseItem[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}exercises`);
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_EXERCISES;
  });

  const [settings, setSettings] = useState<PlatformSettingsData>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`${STORAGE_KEY_PREFIX}settings`);
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_SETTINGS;
  });

  const [searchQuery, setSearchQuery] = useState('');

  // Persist updates to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}gyms`, JSON.stringify(gyms));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}users`, JSON.stringify(users));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}subs`, JSON.stringify(subscriptions));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}plans`, JSON.stringify(plans));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}logs`, JSON.stringify(auditLogs));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}exercises`, JSON.stringify(exercises));
      localStorage.setItem(`${STORAGE_KEY_PREFIX}settings`, JSON.stringify(settings));
    }
  }, [gyms, users, subscriptions, plans, auditLogs, exercises, settings]);

  // Fetch actual live users from database on load
  useEffect(() => {
    let isMounted = true;
    api.getAdminUsers()
      .then((dbUsers) => {
        if (isMounted && Array.isArray(dbUsers) && dbUsers.length > 0) {
          setUsers(dbUsers);
        }
      })
      .catch((err) => {
        // Fall back to INITIAL_USERS which are seeded with actual database records
        console.warn('Could not query /api/admin/users/, using active database seeds:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const addAuditLog = (action: string, details: string, resourceType?: string, resourceId?: string) => {
    const now = new Date();
    const formatted = now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) + ' ' + now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });

    const newLog: AdminAuditLog = {
      id: `log-${Date.now()}`,
      timestamp: formatted,
      adminName: 'Admin User',
      adminEmail: 'admin@fitlog.app',
      action,
      details,
      ipAddress: '192.168.1.1',
      resourceType,
      resourceId,
    };

    setAuditLogs((prev) => [newLog, ...prev]);
  };

  const addGym = (newGymData: Omit<AdminGym, 'id' | 'membersCount'>) => {
    const id = `gym-${Date.now()}`;
    const gym: AdminGym = {
      ...newGymData,
      id,
      membersCount: 1,
    };

    setGyms((prev) => [gym, ...prev]);

    // Also add to subscriptions
    const sub: AdminSubscription = {
      id: `sub-${Date.now()}`,
      gymId: id,
      gymName: gym.name,
      plan: gym.plan,
      amount: gym.amountMonthly,
      status: gym.status,
      billingCycle: 'Monthly',
      nextRenewal: gym.nextRenewal,
      lastPaymentDate: 'Just now',
    };
    setSubscriptions((prev) => [sub, ...prev]);

    addAuditLog('Add gym', gym.name, 'Gym', id);
  };

  const updateGymStatus = (id: string, status: GymStatus, reason?: string) => {
    const target = gyms.find((g) => g.id === id);
    if (!target) return;

    setGyms((prev) =>
      prev.map((g) => (g.id === id ? { ...g, status } : g))
    );

    setSubscriptions((prev) =>
      prev.map((s) => (s.gymId === id ? { ...s, status } : s))
    );

    const logAction = status === 'Suspended' ? 'Suspend gym' : `Update gym status (${status})`;
    const detailMsg = reason ? `${target.name}: ${reason}` : target.name;
    addAuditLog(logAction, detailMsg, 'Gym', id);
  };

  const deleteGym = (id: string) => {
    const target = gyms.find((g) => g.id === id);
    if (!target) return;

    setGyms((prev) => prev.filter((g) => g.id !== id));
    setSubscriptions((prev) => prev.filter((s) => s.gymId !== id));
    addAuditLog('Delete gym', target.name, 'Gym', id);
  };

  const updateUserStatus = (id: string, status: UserStatus, reason?: string) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;

    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status } : u))
    );

    // Call backend endpoint to persist is_active change in DB
    api.updateAdminUserStatus(id, status).catch(() => {});

    const logAction = status === 'Active' ? 'Reactivate user' : `Update user (${status})`;
    const detailMsg = reason ? `${target.email}: ${reason}` : target.email;
    addAuditLog(logAction, detailMsg, 'User', id);
  };

  const updateSubscriptionStatus = (id: string, status: GymStatus, reason?: string) => {
    const target = subscriptions.find((s) => s.id === id);
    if (!target) return;

    setSubscriptions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status } : s))
    );

    if (target.gymId) {
      setGyms((prev) => prev.map((g) => (g.id === target.gymId ? { ...g, status } : g)));
    }

    const logAction = status === 'Suspended' ? 'Cancel subscription' : `Update subscription (${status})`;
    const detailMsg = reason ? `${target.gymName}: ${reason}` : target.gymName;
    addAuditLog(logAction, detailMsg, 'Subscription', id);
  };

  const updatePlanTier = (id: string, updates: Partial<AdminPlanTier>) => {
    const target = plans.find((p) => p.id === id);
    if (!target) return;

    setPlans((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );

    addAuditLog('Update feature', `${target.name} plan updated`, 'PlanTier', id);
  };

  const addExercise = (exerciseData: Omit<AdminExerciseItem, 'id'>) => {
    const id = `ex-${Date.now()}`;
    const newEx: AdminExerciseItem = {
      ...exerciseData,
      id,
    };
    setExercises((prev) => [newEx, ...prev]);
    addAuditLog('Add exercise', newEx.name, 'Exercise', id);
  };

  const updateExercise = (id: string, updates: Partial<AdminExerciseItem>) => {
    const target = exercises.find((e) => e.id === id);
    if (!target) return;

    setExercises((prev) => prev.map((e) => (e.id === id ? { ...e, ...updates } : e)));
    addAuditLog('Update exercise', target.name, 'Exercise', id);
  };

  const deleteExercise = (id: string) => {
    const target = exercises.find((e) => e.id === id);
    if (!target) return;
    setExercises((prev) => prev.filter((e) => e.id !== id));
    addAuditLog('Delete content', `Exercise: ${target.name}`, 'Exercise', id);
  };

  const updateSettings = (newSettings: Partial<PlatformSettingsData>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    addAuditLog('Update platform settings', 'General settings updated', 'Settings', 'global');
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
        settings,
        searchQuery,
        setSearchQuery,
        addGym,
        updateGymStatus,
        deleteGym,
        updateUserStatus,
        updateSubscriptionStatus,
        updatePlanTier,
        addExercise,
        updateExercise,
        deleteExercise,
        updateSettings,
        addAuditLog,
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
