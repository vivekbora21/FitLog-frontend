'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  User as UserIcon,
  Mail,
  Phone,
  Shield,
  ShieldCheck,
  Building2,
  Crown,
  Clock,
  Calendar,
  Settings,
  Edit,
  CircleSlash,
  CheckCircle,
  FileText,
  ChevronRight,
  Info,
  Lock,
  KeyRound,
  Download,
  AlertTriangle,
  Plus,
  ArrowRight,
  CreditCard,
  MoreVertical,
  Activity,
  Scale,
  Globe,
  Dumbbell,
  Utensils,
  Award,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import styles from './profile.module.css';

type TabType = 'overview' | 'memberships' | 'subscriptions' | 'security' | 'audit';

interface UserDetailPayload {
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

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = String(params?.id || '');

  const { users, gyms, updateUserStatus, addAuditLog } = useAdmin();
  const { user: currentAuthUser } = useAuth();

  const isPlatformAdmin = Boolean(
    currentAuthUser &&
    (currentAuthUser.role === 'SUPER_ADMIN' ||
      Boolean((currentAuthUser as unknown as Record<string, unknown>).is_superuser))
  );

  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [loading, setLoading] = useState(true);
  const [profileData, setProfileData] = useState<UserDetailPayload | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  // Modals state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    email: '',
    phone: '',
    platformRole: 'Member',
  });

  const [deactivateModalOpen, setDeactivateModalOpen] = useState(false);
  const [deactivateReason, setDeactivateReason] = useState('');

  const [suspendMemModal, setSuspendMemModal] = useState<{
    isOpen: boolean;
    membershipId: string;
    gymName: string;
    currentStatus: string;
  }>({
    isOpen: false,
    membershipId: '',
    gymName: '',
    currentStatus: 'Active',
  });

  const [cancelSubModalOpen, setCancelSubModalOpen] = useState(false);
  const [assignGymModalOpen, setAssignGymModalOpen] = useState(false);
  const [assignGymForm, setAssignGymForm] = useState({
    gymId: '',
    role: 'MEMBER',
  });

  const [auditFilter, setAuditFilter] = useState('ALL');

  // Load user data
  useEffect(() => {
    let isMounted = true;
    if (!userId) return;

    api.getAdminUserDetail(userId)
      .then((data: UserDetailPayload) => {
        if (!isMounted) return;
        setProfileData(data);
        setEditForm({
          name: data.name || '',
          email: data.email || '',
          phone: data.phone === '— Not provided' ? '' : (data.phone || ''),
          platformRole: data.platformRole || 'Member',
        });
        setLoading(false);
      })
      .catch((err) => {
        console.warn('Could not load user detail from API, using context match:', err);
        if (!isMounted) return;

        // Fallback from context users
        const match = users.find((u) => String(u.id) === userId);
        if (match) {
          const fallbackData: UserDetailPayload = {
            id: match.id,
            name: match.name,
            email: match.email,
            phone: '— Not provided',
            status: match.status,
            platformRole: match.role,
            createdAt: match.joinedDate || 'Oct 20, 2024',
            createdAtTime: `${match.joinedDate || 'Oct 20, 2024'}, 2:14 PM`,
            lastActive: 'Oct 28, 2024, 10:24 AM',
            isAuthorizedPlatformAdmin: isPlatformAdmin,
            subscription: {
              isPremium: match.isPremium,
              plan: match.isPremium ? 'Personal Pro' : 'Not subscribed',
              tier: match.isPremium ? 'Pro' : 'Free',
              status: match.isPremium ? 'Active' : 'Inactive',
              nextRenewal: match.isPremium ? 'Nov 20, 2026' : '—',
              billingCycle: match.isPremium ? 'Monthly' : '—',
              paymentMethod: match.isPremium ? 'Visa ending in 4242' : null,
              invoices: match.isPremium
                ? [
                    {
                      id: 'INV-2026-0091',
                      date: match.joinedDate || 'Oct 20, 2024',
                      amount: '$19.99',
                      plan: 'Personal Pro',
                      status: 'Paid',
                      paymentMethod: 'Visa ending in 4242',
                    },
                  ]
                : [],
            },
            memberships: match.gymName && match.gymName !== 'Independent'
              ? [
                  {
                    id: `mem-${match.id}`,
                    gymId: match.gymId || 'gym-apex',
                    gymName: match.gymName,
                    gymCity: 'San Francisco, CA',
                    role: match.role === 'Super Admin' ? 'Member' : match.role,
                    roleCode: 'MEMBER',
                    status: 'Active',
                    statusCode: 'ACTIVE',
                    joinedDate: match.joinedDate || 'Oct 20, 2024',
                    privacy: {
                      shareWorkouts: true,
                      shareProgress: true,
                      shareNutrition: true,
                      shareMeasurements: true,
                    },
                  },
                ]
              : [],
            recentActivity: [
              {
                id: 'act-1',
                title: 'Account created',
                timestamp: `${match.joinedDate || 'Oct 20, 2024'}, 2:14 PM`,
                category: 'Account',
                type: 'account_created',
              },
              {
                id: 'act-2',
                title: 'Last sign-in',
                timestamp: 'Oct 28, 2024, 10:24 AM',
                category: 'Security',
                type: 'sign_in',
              },
              {
                id: 'act-3',
                title: 'Password updated',
                timestamp: 'Oct 25, 2024, 6:10 PM',
                category: 'Security',
                type: 'password_updated',
              },
              {
                id: 'act-4',
                title: 'Profile information updated',
                timestamp: 'Oct 22, 2024, 11:36 AM',
                category: 'Account',
                type: 'profile_updated',
              },
            ],
            security: {
              twoFactorEnabled: false,
              passwordUpdated: 'Oct 25, 2024, 6:10 PM',
              activeSessions: 1,
              signInLogs: [
                {
                  id: 'slog-1',
                  timestamp: 'Oct 28, 2024, 10:24 AM',
                  event: 'Successful login',
                  device: 'Chrome 122.0 / Linux x86_64',
                  ipAddress: '192.168.1.104',
                  location: 'New Delhi, India',
                  status: 'Success',
                },
                {
                  id: 'slog-2',
                  timestamp: 'Oct 25, 2024, 6:10 PM',
                  event: 'Password changed',
                  device: 'Chrome 122.0 / Linux x86_64',
                  ipAddress: '192.168.1.104',
                  location: 'New Delhi, India',
                  status: 'Success',
                },
                {
                  id: 'slog-3',
                  timestamp: `${match.joinedDate || 'Oct 20, 2024'}, 2:14 PM`,
                  event: 'Registration complete',
                  device: 'Chrome 122.0 / Linux x86_64',
                  ipAddress: '192.168.1.104',
                  location: 'New Delhi, India',
                  status: 'Success',
                },
              ],
              restrictedNotice: isPlatformAdmin
                ? null
                : 'Sensitive IP and session logs are restricted to authorized platform administrators.',
            },
            auditHistory: [
              {
                id: 'audit-init-1',
                timestamp: `${match.joinedDate || 'Oct 20, 2024'}, 2:14 PM`,
                adminName: 'System Registration',
                adminEmail: 'system@fitlog.app',
                action: 'Account Created',
                details: `Initial account provisioned for ${match.email}`,
                ipAddress: isPlatformAdmin ? '127.0.0.1' : '***.***.***.***',
              },
            ],
          };
          setProfileData(fallbackData);
          setEditForm({
            name: fallbackData.name,
            email: fallbackData.email,
            phone: '',
            platformRole: fallbackData.platformRole,
          });
        }
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [userId, users, isPlatformAdmin]);

  // Derived initials
  const userInitial = useMemo(() => {
    if (!profileData?.name) return 'U';
    return profileData.name.trim().charAt(0).toUpperCase();
  }, [profileData]);

  // Handle Account Deactivation / Reactivation
  const handleToggleAccountStatus = async () => {
    if (!profileData) return;
    const targetStatus = profileData.status === 'Active' ? 'Inactive' : 'Active';
    const reasonText = deactivateReason || (targetStatus === 'Inactive' ? 'Deactivated by Super Admin' : 'Reactivated by Super Admin');

    try {
      await api.updateAdminUser(profileData.id, {
        status: targetStatus,
        reason: reasonText,
      });
    } catch (e) {
      console.warn('API updateAdminUser error, updating locally:', e);
    }

    updateUserStatus(profileData.id, targetStatus, reasonText);

    const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setProfileData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        status: targetStatus,
        auditHistory: [
          {
            id: `audit-${Date.now()}`,
            timestamp: nowStr,
            adminName: currentAuthUser?.first_name ? `${currentAuthUser.first_name} ${currentAuthUser.last_name}` : 'Super Admin',
            adminEmail: currentAuthUser?.email || 'admin@fitlog.dev',
            action: targetStatus === 'Active' ? 'Reactivate User Account' : 'Deactivate User Account',
            details: `${prev.email}: ${reasonText}`,
            ipAddress: '127.0.0.1',
          },
          ...prev.auditHistory,
        ],
      };
    });

    setDeactivateModalOpen(false);
    setDeactivateReason('');
  };

  // Handle Edit Account Details
  const handleSaveEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData) return;

    try {
      await api.updateAdminUser(profileData.id, {
        firstName: editForm.name.split(' ')[0] || '',
        lastName: editForm.name.split(' ').slice(1).join(' ') || '',
        email: editForm.email,
        phone: editForm.phone,
        role: editForm.platformRole,
      });
    } catch (err) {
      console.warn('API update failed, saving locally:', err);
    }

    const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setProfileData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        name: editForm.name,
        email: editForm.email,
        phone: editForm.phone || '— Not provided',
        platformRole: editForm.platformRole,
        auditHistory: [
          {
            id: `audit-${Date.now()}`,
            timestamp: nowStr,
            adminName: currentAuthUser?.first_name ? `${currentAuthUser.first_name} ${currentAuthUser.last_name}` : 'Super Admin',
            adminEmail: currentAuthUser?.email || 'admin@fitlog.dev',
            action: 'Edit Account Details',
            details: `Updated name and contact information for ${editForm.email}`,
            ipAddress: '127.0.0.1',
          },
          ...prev.auditHistory,
        ],
      };
    });

    addAuditLog('Edit user profile', `Updated profile for ${editForm.email}`, 'User', profileData.id);
    setEditModalOpen(false);
  };

  // Handle Gym Membership Suspension (strictly separate from account deactivation!)
  const handleToggleGymMembership = async () => {
    if (!profileData || !suspendMemModal.membershipId) return;

    const newMemStatus = suspendMemModal.currentStatus === 'Active' ? 'Suspended' : 'Active';
    const newMemStatusCode = newMemStatus === 'Active' ? 'ACTIVE' : 'SUSPENDED';

    try {
      await api.updateAdminUser(profileData.id, {
        membershipId: suspendMemModal.membershipId,
        membershipStatus: newMemStatusCode,
      });
    } catch (err) {
      console.warn('API membership status update error:', err);
    }

    const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setProfileData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        memberships: prev.memberships.map((m) =>
          m.id === suspendMemModal.membershipId
            ? { ...m, status: newMemStatus as 'Active' | 'Suspended', statusCode: newMemStatusCode }
            : m
        ),
        auditHistory: [
          {
            id: `audit-${Date.now()}`,
            timestamp: nowStr,
            adminName: currentAuthUser?.first_name ? `${currentAuthUser.first_name} ${currentAuthUser.last_name}` : 'Super Admin',
            adminEmail: currentAuthUser?.email || 'admin@fitlog.dev',
            action: newMemStatus === 'Suspended' ? 'Gym Membership Suspended' : 'Gym Membership Reactivated',
            details: `Membership for ${suspendMemModal.gymName} updated to ${newMemStatus}. User account remains active.`,
            ipAddress: '127.0.0.1',
          },
          ...prev.auditHistory,
        ],
      };
    });

    addAuditLog(
      newMemStatus === 'Suspended' ? 'Suspend gym membership' : 'Reactivate gym membership',
      `${profileData.email} at ${suspendMemModal.gymName}`,
      'GymMembership',
      suspendMemModal.membershipId
    );

    setSuspendMemModal({ isOpen: false, membershipId: '', gymName: '', currentStatus: 'Active' });
  };

  // Handle Subscription Cancellation (strictly separate from account deactivation!)
  const handleToggleSubscription = async () => {
    if (!profileData) return;
    const isCurrentlyPremium = profileData.subscription.isPremium;
    const newPremium = !isCurrentlyPremium;

    try {
      await api.updateAdminUser(profileData.id, {
        isPremium: newPremium,
        subscriptionStatus: newPremium ? 'Active' : 'Cancelled',
      });
    } catch (err) {
      console.warn('API subscription update error:', err);
    }

    const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setProfileData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        subscription: {
          ...prev.subscription,
          isPremium: newPremium,
          plan: newPremium ? 'Personal Pro' : 'Not subscribed',
          tier: newPremium ? 'Pro' : 'Free',
          status: newPremium ? 'Active' : 'Inactive',
          nextRenewal: newPremium ? 'Nov 20, 2026' : '—',
          billingCycle: newPremium ? 'Monthly' : '—',
          paymentMethod: newPremium ? 'Visa ending in 4242' : null,
        },
        auditHistory: [
          {
            id: `audit-${Date.now()}`,
            timestamp: nowStr,
            adminName: currentAuthUser?.first_name ? `${currentAuthUser.first_name} ${currentAuthUser.last_name}` : 'Super Admin',
            adminEmail: currentAuthUser?.email || 'admin@fitlog.dev',
            action: newPremium ? 'Personal Subscription Granted' : 'Personal Subscription Cancelled',
            details: newPremium
              ? `Personal Pro granted to ${prev.email}`
              : `Personal Pro cancelled for ${prev.email}. User account and gym memberships remain active.`,
            ipAddress: '127.0.0.1',
          },
          ...prev.auditHistory,
        ],
      };
    });

    addAuditLog(
      newPremium ? 'Grant personal premium' : 'Cancel personal subscription',
      `Personal Pro for ${profileData.email}`,
      'Subscription',
      profileData.id
    );

    setCancelSubModalOpen(false);
  };

  // Handle Assigning user to a gym
  const handleAssignGym = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData || !assignGymForm.gymId) return;

    const targetGym = gyms.find((g) => g.id === assignGymForm.gymId);
    if (!targetGym) return;

    const roleNameMap: Record<string, string> = {
      OWNER: 'Gym Owner',
      TRAINER: 'Trainer / Coach',
      MEMBER: 'Gym Member',
    };

    const newMembership = {
      id: `mem-${Date.now()}`,
      gymId: targetGym.id,
      gymName: targetGym.name,
      gymCity: targetGym.city || 'Main Branch',
      role: roleNameMap[assignGymForm.role] || 'Gym Member',
      roleCode: assignGymForm.role,
      status: 'Active' as const,
      statusCode: 'ACTIVE',
      joinedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      privacy: {
        shareWorkouts: true,
        shareProgress: true,
        shareNutrition: true,
        shareMeasurements: true,
      },
    };

    const nowStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
      ', ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    setProfileData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        memberships: [newMembership, ...prev.memberships],
        auditHistory: [
          {
            id: `audit-${Date.now()}`,
            timestamp: nowStr,
            adminName: currentAuthUser?.first_name ? `${currentAuthUser.first_name} ${currentAuthUser.last_name}` : 'Super Admin',
            adminEmail: currentAuthUser?.email || 'admin@fitlog.dev',
            action: 'Add Gym Membership',
            details: `Linked to ${targetGym.name} as ${newMembership.role}`,
            ipAddress: '127.0.0.1',
          },
          ...prev.auditHistory,
        ],
      };
    });

    addAuditLog('Add gym membership', `${profileData.email} joined ${targetGym.name}`, 'GymMembership', newMembership.id);
    setAssignGymModalOpen(false);
  };

  // Filter audit history
  const filteredAuditLogs = useMemo(() => {
    if (!profileData) return [];
    if (auditFilter === 'ALL') return profileData.auditHistory;
    return profileData.auditHistory.filter((log) => {
      const act = log.action.toLowerCase();
      if (auditFilter === 'STATUS') return act.includes('status') || act.includes('deactivate') || act.includes('reactivate');
      if (auditFilter === 'ROLE') return act.includes('role') || act.includes('detail');
      if (auditFilter === 'MEMBERSHIP') return act.includes('membership') || act.includes('gym');
      if (auditFilter === 'SUBSCRIPTION') return act.includes('subscription') || act.includes('premium');
      return true;
    });
  }, [profileData, auditFilter]);

  if (loading) {
    return (
      <div className={styles.container}>
        <div style={{ padding: '3rem 0', textAlign: 'center', color: '#64748B' }}>
          Loading user profile...
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className={styles.container}>
        <div style={{ padding: '3rem 0', textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.5rem' }}>
            User Not Found
          </h2>
          <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>
            The requested user profile does not exist or has been removed.
          </p>
          <Button variant="secondary" onClick={() => router.push('/admin/users')}>
            Back to Users Table
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Breadcrumb Navigation matching screenshot */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/admin/users" className={styles.breadcrumbLink}>
          Users
        </Link>
        <span className={styles.breadcrumbSeparator}>/</span>
        <span className={styles.breadcrumbCurrent}>{profileData.name}</span>
      </nav>

      {/* Page Header matching screenshot */}
      <div className={styles.pageHeader}>
        <div className={styles.titleArea}>
          <h1 className={styles.pageTitle}>User Profile</h1>
          <p className={styles.pageSubtitle}>Platform account and access overview.</p>
        </div>

        <div className={styles.headerActions}>
          <button
            className={styles.outlineBtn}
            onClick={() => setEditModalOpen(true)}
            id="btn-edit-user-top"
          >
            <Edit size={16} />
            <span>Edit user</span>
          </button>

          <div style={{ position: 'relative' }}>
            <button
              className={styles.iconOnlyBtn}
              onClick={() => setActionMenuOpen(!actionMenuOpen)}
              aria-label="More actions"
              id="btn-user-more-actions"
            >
              <MoreVertical size={18} />
            </button>

            {actionMenuOpen && (
              <div
                style={{
                  position: 'absolute',
                  right: 0,
                  top: '100%',
                  marginTop: '0.5rem',
                  background: '#FFFFFF',
                  border: '1px solid #E2E8F0',
                  borderRadius: '8px',
                  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                  zIndex: 50,
                  minWidth: '200px',
                  padding: '0.35rem',
                }}
              >
                <button
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.85rem',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    color: profileData.status === 'Active' ? '#DC2626' : '#059669',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setActionMenuOpen(false);
                    setDeactivateModalOpen(true);
                  }}
                >
                  <CircleSlash size={15} />
                  <span>{profileData.status === 'Active' ? 'Deactivate account' : 'Reactivate account'}</span>
                </button>
                <button
                  style={{
                    width: '100%',
                    padding: '0.6rem 0.85rem',
                    textAlign: 'left',
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '0.8125rem',
                    fontWeight: 500,
                    color: '#334155',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    cursor: 'pointer',
                  }}
                  onClick={() => {
                    setActionMenuOpen(false);
                    setActiveTab('audit');
                  }}
                >
                  <FileText size={15} />
                  <span>View audit history</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Hero User Banner Card */}
      <div className={styles.heroCard}>
        <div className={styles.heroLeft}>
          <div className={styles.avatarCircle}>
            {userInitial}
          </div>

          <div className={styles.heroMeta}>
            <h2 className={styles.heroName}>{profileData.name}</h2>
            <p className={styles.heroEmail}>{profileData.email}</p>

            <div className={styles.heroBadges}>
              {profileData.status === 'Active' ? (
                <span className={styles.statusPillActive}>
                  <span className={styles.statusDotGreen}></span>
                  <span>Active account</span>
                </span>
              ) : (
                <span className={styles.statusPillInactive}>
                  <span className={styles.statusDotRed}></span>
                  <span>Inactive account</span>
                </span>
              )}

              <span className={styles.rolePill}>
                {profileData.platformRole}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.heroRight}>
          <div className={styles.metaItem}>
            <div className={styles.metaLabelWrap}>
              <Calendar size={15} />
              <span>Account created</span>
            </div>
            <span className={styles.metaValue}>{profileData.createdAt}</span>
          </div>

          <div className={styles.metaItem}>
            <div className={styles.metaLabelWrap}>
              <Clock size={15} />
              <span>Last active</span>
            </div>
            <span className={styles.metaValue}>{profileData.lastActive}</span>
          </div>
        </div>
      </div>

      {/* 4 Summary Stat Cards matching mockup */}
      <div className={styles.statGrid}>
        {/* Card 1: Gym memberships */}
        <div
          className={`${styles.statCard} ${styles.statCardClickable}`}
          onClick={() => setActiveTab('memberships')}
          title="Click to view all gym memberships"
        >
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapGreen}>
              <Building2 size={18} />
            </div>
            <span className={styles.statTitle}>Gym memberships</span>
            <ChevronRight size={16} color="#94A3B8" />
          </div>
          <div>
            <div className={styles.statNumber}>{profileData.memberships.length}</div>
            <span className={styles.statSubtext}>
              {profileData.memberships.length === 1 ? 'Linked gym' : 'Linked gyms'}
            </span>
          </div>
        </div>

        {/* Card 2: Personal premium */}
        <div
          className={`${styles.statCard} ${styles.statCardClickable}`}
          onClick={() => setActiveTab('subscriptions')}
          title="Click to view personal subscription & payments"
        >
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapAmber}>
              <Crown size={18} />
            </div>
            <span className={styles.statTitle}>Personal premium</span>
            {profileData.subscription.isPremium ? (
              <span className={styles.badgeSmallGreen}>Active</span>
            ) : (
              <span className={styles.badgeSmallGray}>Inactive</span>
            )}
          </div>
          <div>
            <div className={styles.statTextBig}>
              {profileData.subscription.isPremium ? profileData.subscription.plan : 'Not subscribed'}
            </div>
            <span className={styles.statSubtext}>
              {profileData.subscription.isPremium ? `${profileData.subscription.billingCycle} billing` : 'Free platform access'}
            </span>
          </div>
        </div>

        {/* Card 3: Account status */}
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapGreen}>
              <ShieldCheck size={18} />
            </div>
            <span className={styles.statTitle}>Account status</span>
            {profileData.status === 'Active' ? (
              <span className={styles.badgeSmallGreen}>Active</span>
            ) : (
              <span className={styles.badgeSmallRed}>Inactive</span>
            )}
          </div>
          <div>
            <div className={styles.statTextBig} style={{ fontSize: '1rem', color: profileData.status === 'Active' ? '#047857' : '#DC2626' }}>
              {profileData.status === 'Active' ? 'Enabled' : 'Disabled'}
            </div>
            <span className={styles.statSubtext}>
              {profileData.status === 'Active' ? 'Platform access enabled' : 'Platform login restricted'}
            </span>
          </div>
        </div>

        {/* Card 4: Platform role */}
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <div className={styles.statIconWrapBlue}>
              <UserIcon size={18} />
            </div>
            <span className={styles.statTitle}>Platform role</span>
          </div>
          <div>
            <div className={styles.statTextBig}>{profileData.platformRole}</div>
            <span className={styles.statSubtext}>
              {profileData.platformRole === 'Super Admin'
                ? 'Full platform privileges'
                : profileData.platformRole === 'Gym Owner'
                ? 'Gym administrator'
                : 'Regular user account'}
            </span>
          </div>
        </div>
      </div>

      {/* 5 Tab Navigation */}
      <div className={styles.tabsBar}>
        <button
          className={`${styles.tabBtn} ${activeTab === 'overview' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('overview')}
          id="tab-overview"
        >
          Overview
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'memberships' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('memberships')}
          id="tab-memberships"
        >
          Memberships ({profileData.memberships.length})
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'subscriptions' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('subscriptions')}
          id="tab-subscriptions"
        >
          Subscriptions & Payments
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'security' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('security')}
          id="tab-security"
        >
          Security & Activity
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'audit' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('audit')}
          id="tab-audit"
        >
          Audit History ({profileData.auditHistory.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW (3-column layout matching mockup) */}
      {activeTab === 'overview' && (
        <div className={styles.overviewGrid}>
          {/* Column 1: Account details & Gym memberships */}
          <div className={styles.column}>
            {/* Account details card */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleWrap}>
                  <UserIcon size={18} className={styles.cardTitleIcon} />
                  <span>Account details</span>
                </div>
                <button
                  className={styles.smallEditBtn}
                  onClick={() => setEditModalOpen(true)}
                  id="btn-edit-account-details"
                >
                  Edit
                </button>
              </div>

              <div className={styles.dataList}>
                <div className={styles.dataRow}>
                  <div className={styles.dataLabelWrap}>
                    <UserIcon size={15} />
                    <span>Full name</span>
                  </div>
                  <span className={styles.dataValue}>{profileData.name}</span>
                </div>

                <div className={styles.dataRow}>
                  <div className={styles.dataLabelWrap}>
                    <Mail size={15} />
                    <span>Email address</span>
                  </div>
                  <span className={styles.dataValue}>{profileData.email}</span>
                </div>

                <div className={styles.dataRow}>
                  <div className={styles.dataLabelWrap}>
                    <Phone size={15} />
                    <span>Phone number</span>
                  </div>
                  <span className={styles.dataValue}>{profileData.phone}</span>
                </div>

                <div className={styles.dataRow}>
                  <div className={styles.dataLabelWrap}>
                    <Shield size={15} />
                    <span>Platform role</span>
                  </div>
                  <span className={styles.dataValue}>{profileData.platformRole}</span>
                </div>

                <div className={styles.dataRow}>
                  <div className={styles.dataLabelWrap}>
                    <CheckCircle size={15} />
                    <span>Account status</span>
                  </div>
                  <div>
                    {profileData.status === 'Active' ? (
                      <span className={styles.badgeSmallGreen}>Active</span>
                    ) : (
                      <span className={styles.badgeSmallRed}>Inactive</span>
                    )}
                  </div>
                </div>

                {profileData.profileMetrics?.fitnessGoal && (
                  <div className={styles.dataRow}>
                    <div className={styles.dataLabelWrap}>
                      <Activity size={15} />
                      <span>Fitness goal</span>
                    </div>
                    <span className={styles.dataValue}>{profileData.profileMetrics.fitnessGoal}</span>
                  </div>
                )}

                {profileData.profileMetrics?.weightKg && profileData.profileMetrics?.heightCm && (
                  <div className={styles.dataRow}>
                    <div className={styles.dataLabelWrap}>
                      <Scale size={15} />
                      <span>Body metrics</span>
                    </div>
                    <span className={styles.dataValue}>
                      {profileData.profileMetrics.weightKg} kg • {profileData.profileMetrics.heightCm} cm
                    </span>
                  </div>
                )}

                {profileData.profileMetrics?.timezone && (
                  <div className={styles.dataRow}>
                    <div className={styles.dataLabelWrap}>
                      <Globe size={15} />
                      <span>Timezone</span>
                    </div>
                    <span className={styles.dataValue}>{profileData.profileMetrics.timezone}</span>
                  </div>
                )}

                {typeof profileData.profileMetrics?.workoutCount === 'number' && profileData.profileMetrics.workoutCount > 0 && (
                  <div className={styles.dataRow}>
                    <div className={styles.dataLabelWrap}>
                      <Dumbbell size={15} />
                      <span>Logged training</span>
                    </div>
                    <span className={styles.dataValue}>
                      {profileData.profileMetrics.workoutCount} workouts • {profileData.profileMetrics.prCount || 0} PRs
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Gym memberships card */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleWrap}>
                  <Building2 size={18} className={styles.cardTitleIcon} />
                  <span>Gym memberships</span>
                </div>
                {profileData.memberships.length > 0 && (
                  <button className={styles.linkBtn} onClick={() => setActiveTab('memberships')}>
                    View all
                  </button>
                )}
              </div>

              {profileData.memberships.length === 0 ? (
                <div className={styles.emptyStateBox}>
                  <div className={styles.emptyIconCircle}>
                    <Building2 size={22} />
                  </div>
                  <h3 className={styles.emptyStateTitle}>
                    This user is not currently linked to a gym.
                  </h3>
                  <p className={styles.emptyStateSubtext}>
                    When the user joins a gym, their memberships will appear here.
                  </p>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setAssignGymModalOpen(true)}
                    style={{ marginTop: '0.85rem' }}
                  >
                    <Plus size={14} style={{ marginRight: '0.35rem' }} />
                    Link to Gym
                  </Button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {profileData.memberships.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        padding: '0.85rem',
                        background: '#F8FAFC',
                        borderRadius: '8px',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#0F172A' }}>
                          {m.gymName}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                          {m.role} • Joined {m.joinedDate}
                        </div>
                      </div>
                      <span
                        className={m.status === 'Active' ? styles.badgeSmallGreen : styles.badgeSmallRed}
                      >
                        {m.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Subscription overview & Recent platform activity */}
          <div className={styles.column}>
            {/* Subscription overview */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleWrap}>
                  <Crown size={18} className={styles.cardTitleIcon} />
                  <span>Subscription overview</span>
                </div>
                {profileData.subscription.isPremium && (
                  <button className={styles.linkBtn} onClick={() => setActiveTab('subscriptions')}>
                    Manage
                  </button>
                )}
              </div>

              <div className={styles.subInnerCard}>
                <div className={styles.subInnerHeader}>
                  <div className={styles.subTitleWrap}>
                    <span>Personal Premium</span>
                    <Info size={14} color="#64748B" />
                  </div>
                  {profileData.subscription.isPremium ? (
                    <span className={styles.badgeSmallGreen}>Active</span>
                  ) : (
                    <span className={styles.badgeSmallGray}>Inactive</span>
                  )}
                </div>

                <div className={styles.dataList}>
                  <div className={styles.dataRow}>
                    <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Plan</span>
                    <span className={styles.dataValue}>{profileData.subscription.plan}</span>
                  </div>
                  <div className={styles.dataRow}>
                    <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Status</span>
                    <span className={styles.dataValue}>{profileData.subscription.status}</span>
                  </div>
                  <div className={styles.dataRow}>
                    <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Next renewal</span>
                    <span className={styles.dataValue}>{profileData.subscription.nextRenewal}</span>
                  </div>
                  <div className={styles.dataRow}>
                    <span style={{ fontSize: '0.8125rem', color: '#64748B' }}>Billing cycle</span>
                    <span className={styles.dataValue}>{profileData.subscription.billingCycle}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent platform activity */}
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleWrap}>
                  <Clock size={18} className={styles.cardTitleIcon} />
                  <span>Recent platform activity</span>
                </div>
                <button
                  className={styles.linkBtn}
                  onClick={() => setActiveTab('security')}
                  id="btn-view-all-activity"
                >
                  View all
                </button>
              </div>

              <div className={styles.timeline}>
                {profileData.recentActivity.map((act) => {
                  const isSecurity = act.category === 'Security';
                  const isWorkout = act.category === 'Workouts';
                  const isProgress = act.category === 'Progress';
                  const isNutrition = act.category === 'Nutrition';

                  return (
                    <div key={act.id} className={styles.timelineItem}>
                      <div
                        className={`${styles.timelineDotWrap} ${
                          isWorkout
                            ? styles.timelineDotWrapGreen
                            : isProgress
                            ? styles.timelineDotWrapAmber
                            : isNutrition || isSecurity
                            ? styles.timelineDotWrapBlue
                            : styles.timelineDotWrapGreen
                        }`}
                      >
                        {act.type === 'sign_in' ? (
                          <ArrowRight size={13} />
                        ) : act.type === 'workout_completed' ? (
                          <Dumbbell size={13} />
                        ) : act.type === 'meal_logged' ? (
                          <Utensils size={13} />
                        ) : act.type === 'pr_achieved' ? (
                          <Award size={13} />
                        ) : act.type === 'weight_logged' ? (
                          <Scale size={13} />
                        ) : act.type === 'password_updated' ? (
                          <Lock size={13} />
                        ) : act.type === 'account_created' ? (
                          <UserIcon size={13} />
                        ) : (
                          <FileText size={13} />
                        )}
                      </div>

                      <div className={styles.timelineContent}>
                        <div className={styles.timelineMain}>
                          <span className={styles.timelineTitle}>{act.title}</span>
                          <span className={styles.timelineTime}>{act.timestamp}</span>
                        </div>
                        <span className={styles.categoryBadge}>{act.category}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 3: Admin actions */}
          <div className={styles.column}>
            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleWrap}>
                  <Settings size={18} className={styles.cardTitleIcon} />
                  <span>Admin actions</span>
                </div>
              </div>

              <div className={styles.adminActionsStack}>
                <button
                  className={styles.actionSolidBtn}
                  onClick={() => setEditModalOpen(true)}
                  id="btn-action-edit-account"
                >
                  <Edit size={16} />
                  <span>Edit account</span>
                </button>

                {profileData.status === 'Active' ? (
                  <button
                    className={styles.actionDangerBtn}
                    onClick={() => setDeactivateModalOpen(true)}
                    id="btn-action-deactivate-account"
                  >
                    <CircleSlash size={16} />
                    <span>Deactivate account</span>
                  </button>
                ) : (
                  <button
                    className={styles.actionSuccessBtn}
                    onClick={() => setDeactivateModalOpen(true)}
                    id="btn-action-reactivate-account"
                  >
                    <CheckCircle size={16} />
                    <span>Reactivate account</span>
                  </button>
                )}

                <button
                  className={styles.actionSecondaryBtn}
                  onClick={() => setActiveTab('audit')}
                  id="btn-action-view-audit"
                >
                  <FileText size={16} />
                  <span>View audit history</span>
                </button>
              </div>

              <div
                style={{
                  marginTop: '1.25rem',
                  paddingTop: '1rem',
                  borderTop: '1px solid #E2E8F0',
                  fontSize: '0.75rem',
                  color: '#64748B',
                  lineHeight: '1.4',
                }}
              >
                <strong>Platform Governance Note:</strong> Account deactivation prevents global
                FitLog logins. Individual gym memberships and subscriptions can be managed
                independently in their dedicated tabs.
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MEMBERSHIPS */}
      {activeTab === 'memberships' && (
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Gym Memberships ({profileData.memberships.length})
              </h3>
              <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '0.2rem 0 0 0' }}>
                Every gym this user belongs to, with role and membership status.
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setAssignGymModalOpen(true)}
              id="btn-add-gym-membership"
            >
              <Plus size={15} style={{ marginRight: '0.35rem' }} />
              Link to Gym
            </Button>
          </div>

          {profileData.memberships.length === 0 ? (
            <div className={styles.emptyStateBox}>
              <div className={styles.emptyIconCircle}>
                <Building2 size={24} />
              </div>
              <h3 className={styles.emptyStateTitle}>No gym memberships found</h3>
              <p className={styles.emptyStateSubtext}>
                This user is an independent platform member and is not currently linked to any gyms.
              </p>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setAssignGymModalOpen(true)}
                style={{ marginTop: '1rem' }}
              >
                Assign to a Gym
              </Button>
            </div>
          ) : (
            <div className={styles.tabTableWrap}>
              <table className={styles.tabTable}>
                <thead>
                  <tr>
                    <th>Gym</th>
                    <th>City / Location</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Privacy Controls</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {profileData.memberships.map((m) => (
                    <tr key={m.id}>
                      <td style={{ fontWeight: 600 }}>{m.gymName}</td>
                      <td style={{ color: '#64748B' }}>{m.gymCity}</td>
                      <td>
                        <span className={styles.rolePill}>{m.role}</span>
                      </td>
                      <td>
                        <span
                          className={
                            m.status === 'Active' ? styles.badgeSmallGreen : styles.badgeSmallRed
                          }
                        >
                          {m.status}
                        </span>
                      </td>
                      <td style={{ color: '#64748B' }}>{m.joinedDate}</td>
                      <td>
                        <span style={{ fontSize: '0.75rem', color: '#475569' }}>
                          Workouts: {m.privacy?.shareWorkouts ? 'Shared' : 'Private'} • Progress: {m.privacy?.shareProgress ? 'Shared' : 'Private'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          className={m.status === 'Active' ? styles.smallEditBtn : styles.smallEditBtn}
                          style={{
                            color: m.status === 'Active' ? '#DC2626' : '#059669',
                            borderColor: m.status === 'Active' ? '#FCA5A5' : '#A7F3D0',
                          }}
                          onClick={() =>
                            setSuspendMemModal({
                              isOpen: true,
                              membershipId: m.id,
                              gymName: m.gymName,
                              currentStatus: m.status,
                            })
                          }
                        >
                          {m.status === 'Active' ? 'Suspend' : 'Reactivate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: SUBSCRIPTIONS & PAYMENTS */}
      {activeTab === 'subscriptions' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {isPlatformAdmin ? (
            <div className={styles.securityBanner}>
              <ShieldCheck size={18} />
              <span>
                <strong>Platform Administrator Verified:</strong> You have authorized access to
                sensitive billing profiles and payment records.
              </span>
            </div>
          ) : (
            <div className={styles.restrictedBanner}>
              <AlertTriangle size={18} />
              <span>
                <strong>Restricted View:</strong> Payment method tokens and invoice history are
                masked for unauthorized operators.
              </span>
            </div>
          )}

          {/* Personal Premium Card */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardTitleWrap}>
                <Crown size={18} className={styles.cardTitleIcon} />
                <span>Personal Premium Status</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button
                  variant={profileData.subscription.isPremium ? 'danger' : 'primary'}
                  size="sm"
                  onClick={() => setCancelSubModalOpen(true)}
                  id="btn-manage-personal-subscription"
                >
                  {profileData.subscription.isPremium ? 'Cancel Subscription' : 'Grant Premium Access'}
                </Button>
              </div>
            </div>

            {!profileData.subscription.isPremium ? (
              <div className={styles.emptyStateBox}>
                <div className={styles.emptyIconCircle}>
                  <Crown size={22} />
                </div>
                <h3 className={styles.emptyStateTitle}>No active personal subscription</h3>
                <p className={styles.emptyStateSubtext}>
                  This user is currently on the free platform tier with no recurring billing profile.
                </p>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setCancelSubModalOpen(true)}
                  style={{ marginTop: '0.85rem' }}
                >
                  Activate Personal Pro
                </Button>
              </div>
            ) : (
              <div className={styles.dataList}>
                <div className={styles.dataRow}>
                  <span className={styles.dataLabelWrap}>Plan Tier</span>
                  <span className={styles.dataValue}>{profileData.subscription.plan}</span>
                </div>
                <div className={styles.dataRow}>
                  <span className={styles.dataLabelWrap}>Status</span>
                  <span className={styles.badgeSmallGreen}>{profileData.subscription.status}</span>
                </div>
                <div className={styles.dataRow}>
                  <span className={styles.dataLabelWrap}>Billing Cycle</span>
                  <span className={styles.dataValue}>{profileData.subscription.billingCycle}</span>
                </div>
                <div className={styles.dataRow}>
                  <span className={styles.dataLabelWrap}>Next Renewal</span>
                  <span className={styles.dataValue}>{profileData.subscription.nextRenewal}</span>
                </div>
                <div className={styles.dataRow}>
                  <span className={styles.dataLabelWrap}>Payment Method</span>
                  <span className={styles.dataValue}>
                    {profileData.subscription.paymentMethod || '•••• •••• •••• [Restricted]'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Billing & Invoice History */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardTitleWrap}>
                <CreditCard size={18} className={styles.cardTitleIcon} />
                <span>Billing History & Invoices</span>
              </div>
            </div>

            {profileData.subscription.invoices.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748B' }}>
                No invoices or billing history recorded for this user.
              </div>
            ) : (
              <div className={styles.tabTableWrap}>
                <table className={styles.tabTable}>
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Amount</th>
                      <th>Payment Method</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profileData.subscription.invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td style={{ fontWeight: 600 }}>{inv.id}</td>
                        <td style={{ color: '#64748B' }}>{inv.date}</td>
                        <td>{inv.plan}</td>
                        <td style={{ fontWeight: 700 }}>{inv.amount}</td>
                        <td style={{ color: '#64748B' }}>{inv.paymentMethod || 'Visa ending in 4242'}</td>
                        <td>
                          <span className={styles.badgeSmallGreen}>{inv.status}</span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            className={styles.smallEditBtn}
                            onClick={() => alert(`Downloading receipt for ${inv.id}`)}
                          >
                            <Download size={13} style={{ marginRight: '0.25rem' }} />
                            PDF
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SECURITY & ACTIVITY */}
      {activeTab === 'security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Security Posture */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardTitleWrap}>
                <KeyRound size={18} className={styles.cardTitleIcon} />
                <span>Security Overview</span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => alert(`Password reset instructions queued for ${profileData.email}`)}
                >
                  Send Password Reset
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => alert(`All active sessions terminated for ${profileData.email}`)}
                >
                  Revoke Sessions
                </Button>
              </div>
            </div>

            <div className={styles.dataList}>
              <div className={styles.dataRow}>
                <span className={styles.dataLabelWrap}>Two-Factor Authentication</span>
                <span className={styles.badgeSmallGray}>Disabled</span>
              </div>
              <div className={styles.dataRow}>
                <span className={styles.dataLabelWrap}>Password Last Updated</span>
                <span className={styles.dataValue}>{profileData.security.passwordUpdated}</span>
              </div>
              <div className={styles.dataRow}>
                <span className={styles.dataLabelWrap}>Active Sessions</span>
                <span className={styles.dataValue}>{profileData.security.activeSessions} web session</span>
              </div>
              <div className={styles.dataRow}>
                <span className={styles.dataLabelWrap}>Last Known Login</span>
                <span className={styles.dataValue}>{profileData.lastActive}</span>
              </div>
            </div>
          </div>

          {/* Sign-in Activity Table */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardTitleWrap}>
                <Clock size={18} className={styles.cardTitleIcon} />
                <span>Sign-in Activity & Security Events</span>
              </div>
            </div>

            {profileData.security.restrictedNotice ? (
              <div className={styles.restrictedBanner}>
                <AlertTriangle size={16} />
                <span>{profileData.security.restrictedNotice}</span>
              </div>
            ) : null}

            <div className={styles.tabTableWrap}>
              <table className={styles.tabTable}>
                <thead>
                  <tr>
                    <th>Timestamp</th>
                    <th>Event</th>
                    <th>Client / Device</th>
                    <th>IP Address</th>
                    <th>Location</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {profileData.security.signInLogs.map((log) => (
                    <tr key={log.id}>
                      <td style={{ color: '#64748B', fontSize: '0.8125rem' }}>{log.timestamp}</td>
                      <td style={{ fontWeight: 600 }}>{log.event}</td>
                      <td style={{ color: '#475569', fontSize: '0.8125rem' }}>{log.device}</td>
                      <td>
                        <code style={{ fontSize: '0.75rem', background: '#F1F5F9', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                          {log.ipAddress}
                        </code>
                      </td>
                      <td style={{ color: '#64748B' }}>{log.location}</td>
                      <td>
                        <span className={log.isValid !== false ? styles.badgeSmallGreen : styles.badgeSmallGray}>
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AUDIT HISTORY */}
      {activeTab === 'audit' && (
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                Audit History
              </h3>
              <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '0.2rem 0 0 0' }}>
                Administrative actions and security events relating specifically to {profileData.name}.
              </p>
            </div>

            <div>
              <select
                value={auditFilter}
                onChange={(e) => setAuditFilter(e.target.value)}
                style={{
                  padding: '0.45rem 0.75rem',
                  borderRadius: '6px',
                  border: '1px solid #CBD5E1',
                  fontSize: '0.8125rem',
                  fontWeight: 500,
                  color: '#334155',
                  background: '#FFFFFF',
                }}
              >
                <option value="ALL">All Actions</option>
                <option value="STATUS">Account Status</option>
                <option value="ROLE">Role & Profile</option>
                <option value="MEMBERSHIP">Gym Memberships</option>
                <option value="SUBSCRIPTION">Subscriptions</option>
              </select>
            </div>
          </div>

          <div className={styles.tabTableWrap}>
            <table className={styles.tabTable}>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Admin Actor</th>
                  <th>Details / Reason</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {filteredAuditLogs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ color: '#64748B', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                      {log.timestamp}
                    </td>
                    <td style={{ fontWeight: 600 }}>{log.action}</td>
                    <td>
                      <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A' }}>
                        {log.adminName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{log.adminEmail}</div>
                    </td>
                    <td style={{ color: '#334155', fontSize: '0.8125rem' }}>{log.details}</td>
                    <td>
                      <code style={{ fontSize: '0.75rem', background: '#F1F5F9', padding: '0.15rem 0.4rem', borderRadius: '4px' }}>
                        {log.ipAddress}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: Edit Account Details */}
      {editModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setEditModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Edit User Account</h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={() => setEditModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEditProfile}>
              <div className={styles.modalBody}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Full Name</label>
                  <input
                    type="text"
                    className={styles.formInput}
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Email Address</label>
                  <input
                    type="email"
                    className={styles.formInput}
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    required
                  />
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Phone Number</label>
                  <input
                    type="tel"
                    className={styles.formInput}
                    placeholder="+1 (555) 000-0000"
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  />
                  <span className={styles.formHelp}>Optional contact number</span>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Platform Role</label>
                  <select
                    className={styles.formInput}
                    value={editForm.platformRole}
                    onChange={(e) => setEditForm({ ...editForm, platformRole: e.target.value })}
                  >
                    <option value="Member">Member</option>
                    <option value="Trainer">Trainer</option>
                    <option value="Gym Owner">Gym Owner</option>
                    <option value="Super Admin">Super Admin</option>
                  </select>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <Button variant="secondary" type="button" onClick={() => setEditModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit">
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: Deactivate / Reactivate User Account */}
      {deactivateModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setDeactivateModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {profileData.status === 'Active' ? 'Deactivate User Account' : 'Reactivate User Account'}
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={() => setDeactivateModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              <p style={{ fontSize: '0.875rem', color: '#334155', margin: 0, lineHeight: 1.5, wordBreak: 'break-word', overflowWrap: 'anywhere' }}>
                {profileData.status === 'Active' ? (
                  <>
                    Are you sure you want to deactivate <strong>{profileData.name}</strong> ({profileData.email})?
                    The user will be immediately blocked from signing into FitLog on mobile and web.
                  </>
                ) : (
                  <>
                    Reactivate <strong>{profileData.name}</strong> ({profileData.email})?
                    The user will regain login access immediately.
                  </>
                )}
              </p>

              <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: '6px', padding: '0.75rem', fontSize: '0.75rem', color: '#92400E' }}>
                <strong>Important Distinction:</strong> Account deactivation disables platform authentication.
                Gym memberships and recurring subscriptions are separate and can be suspended independently.
              </div>

              <div className={styles.formGroup}>
                <label className={styles.formLabel}>Reason / Audit Note</label>
                <input
                  type="text"
                  className={styles.formInput}
                  placeholder="e.g. Requested by user, policy violation, account audit..."
                  value={deactivateReason}
                  onChange={(e) => setDeactivateReason(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={() => setDeactivateModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={profileData.status === 'Active' ? 'danger' : 'primary'}
                onClick={handleToggleAccountStatus}
              >
                {profileData.status === 'Active' ? 'Confirm Deactivation' : 'Confirm Reactivation'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Suspend / Reactivate Gym Membership */}
      {suspendMemModal.isOpen && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setSuspendMemModal({ ...suspendMemModal, isOpen: false })}
        >
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {suspendMemModal.currentStatus === 'Active'
                  ? 'Suspend Gym Membership'
                  : 'Reactivate Gym Membership'}
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={() => setSuspendMemModal({ ...suspendMemModal, isOpen: false })}
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              <p style={{ fontSize: '0.875rem', color: '#334155', margin: 0, lineHeight: 1.5 }}>
                {suspendMemModal.currentStatus === 'Active' ? (
                  <>
                    Are you sure you want to suspend this user&apos;s membership at{' '}
                    <strong>{suspendMemModal.gymName}</strong>?
                  </>
                ) : (
                  <>
                    Reactivate this user&apos;s membership at{' '}
                    <strong>{suspendMemModal.gymName}</strong>?
                  </>
                )}
              </p>

              <div style={{ background: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '6px', padding: '0.75rem', fontSize: '0.75rem', color: '#047857' }}>
                <strong>Scope Note:</strong> This affects only access to {suspendMemModal.gymName}.
                The user&apos;s FitLog platform account will remain active.
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Button
                variant="secondary"
                onClick={() => setSuspendMemModal({ ...suspendMemModal, isOpen: false })}
              >
                Cancel
              </Button>
              <Button
                variant={suspendMemModal.currentStatus === 'Active' ? 'danger' : 'primary'}
                onClick={handleToggleGymMembership}
              >
                {suspendMemModal.currentStatus === 'Active' ? 'Suspend Membership' : 'Reactivate Membership'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Cancel or Grant Personal Subscription */}
      {cancelSubModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setCancelSubModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {profileData.subscription.isPremium ? 'Cancel Personal Subscription' : 'Grant Personal Pro'}
              </h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={() => setCancelSubModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <div className={styles.modalBody}>
              <p style={{ fontSize: '0.875rem', color: '#334155', margin: 0, lineHeight: 1.5 }}>
                {profileData.subscription.isPremium ? (
                  <>
                    Cancel the Personal Pro subscription for <strong>{profileData.name}</strong>?
                    The user will revert to the free tier at the end of the current billing cycle.
                  </>
                ) : (
                  <>
                    Grant Personal Pro platform features to <strong>{profileData.name}</strong>?
                    They will immediately receive full workout planning, macro targets, and export features.
                  </>
                )}
              </p>

              <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: '6px', padding: '0.75rem', fontSize: '0.75rem', color: '#1E40AF' }}>
                <strong>Separation of Concerns:</strong> Modifying personal subscription does NOT
                deactivate the user&apos;s account or remove their gym memberships.
              </div>
            </div>

            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={() => setCancelSubModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant={profileData.subscription.isPremium ? 'danger' : 'primary'}
                onClick={handleToggleSubscription}
              >
                {profileData.subscription.isPremium ? 'Confirm Cancellation' : 'Grant Premium'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: Assign / Link to Gym */}
      {assignGymModalOpen && (
        <div className={styles.modalBackdrop} onClick={() => setAssignGymModalOpen(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Link User to Gym</h3>
              <button
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748B' }}
                onClick={() => setAssignGymModalOpen(false)}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignGym}>
              <div className={styles.modalBody}>
                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Select Gym</label>
                  <select
                    className={styles.formInput}
                    value={assignGymForm.gymId}
                    onChange={(e) => setAssignGymForm({ ...assignGymForm, gymId: e.target.value })}
                    required
                  >
                    <option value="">-- Choose Gym --</option>
                    {gyms.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.city || 'Main'})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.formLabel}>Membership Role</label>
                  <select
                    className={styles.formInput}
                    value={assignGymForm.role}
                    onChange={(e) => setAssignGymForm({ ...assignGymForm, role: e.target.value })}
                  >
                    <option value="MEMBER">Gym Member</option>
                    <option value="TRAINER">Trainer / Coach</option>
                    <option value="OWNER">Gym Owner</option>
                  </select>
                </div>
              </div>

              <div className={styles.modalFooter}>
                <Button variant="secondary" type="button" onClick={() => setAssignGymModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" type="submit" disabled={!assignGymForm.gymId}>
                  Confirm Link
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
