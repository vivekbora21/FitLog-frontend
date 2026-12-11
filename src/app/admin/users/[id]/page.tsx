'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  Calendar,
  ChevronRight,
  CircleSlash,
  Clock,
  Crown,
  Edit,
  FileText,
  MoreVertical,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import type { AdminUserDetail } from '@/components/admin/adminTypes';
import { UserOverviewTab, type UserDetailTab } from '@/components/admin/user-detail/UserOverviewTab';
import { UserMembershipsTab } from '@/components/admin/user-detail/UserMembershipsTab';
import { UserSubscriptionsTab } from '@/components/admin/user-detail/UserSubscriptionsTab';
import { UserSecurityTab } from '@/components/admin/user-detail/UserSecurityTab';
import { UserAuditTab } from '@/components/admin/user-detail/UserAuditTab';
import { UserDetailModals } from '@/components/admin/user-detail/UserDetailModals';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import styles from './profile.module.css';

function formatAuditTimestamp(): string {
  const now = new Date();
  return (
    now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) +
    ', ' +
    now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  );
}

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = String(params?.id || '');

  const { gyms, updateUserStatus, addAuditLog } = useAdmin();
  const { user: currentAuthUser } = useAuth();

  const isPlatformAdmin = Boolean(
    currentAuthUser &&
      (currentAuthUser.role === 'SUPER_ADMIN' ||
        Boolean((currentAuthUser as unknown as Record<string, unknown>).is_superuser)),
  );

  const [activeTab, setActiveTab] = useState<UserDetailTab>('overview');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<AdminUserDetail | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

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
  const [assignGymForm, setAssignGymForm] = useState({ gymId: '', role: 'MEMBER' });
  const [auditFilter, setAuditFilter] = useState('ALL');

  const createLocalAuditEntry = (action: string, details: string) => ({
    id: `audit-${Date.now()}`,
    timestamp: formatAuditTimestamp(),
    adminName: currentAuthUser?.first_name
      ? `${currentAuthUser.first_name} ${currentAuthUser.last_name}`
      : 'Super Admin',
    adminEmail: currentAuthUser?.email || '—',
    action,
    details,
    ipAddress: '—',
  });

  const loadUserDetail = React.useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.getAdminUserDetail(userId);
      setProfileData(data);
      setEditForm({
        name: data.name || '',
        email: data.email || '',
        phone: data.phone === '— Not provided' ? '' : data.phone || '',
        platformRole: data.platformRole || 'Member',
      });
    } catch (err) {
      console.error('Failed to load user detail:', err);
      setProfileData(null);
      setLoadError(err instanceof Error ? err.message : 'Could not load user details.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    void Promise.resolve().then(() => loadUserDetail());
  }, [loadUserDetail]);

  const userInitial = useMemo(() => {
    if (!profileData?.name) return 'U';
    return profileData.name.trim().charAt(0).toUpperCase();
  }, [profileData]);

  const handleToggleAccountStatus = async () => {
    if (!profileData) return;
    const targetStatus = profileData.status === 'Active' ? 'Inactive' : 'Active';
    const reasonText =
      deactivateReason ||
      (targetStatus === 'Inactive' ? 'Deactivated by Super Admin' : 'Reactivated by Super Admin');

    try {
      await api.updateAdminUser(profileData.id, { status: targetStatus, reason: reasonText });
    } catch (e) {
      console.warn('API updateAdminUser error, updating locally:', e);
    }

    updateUserStatus(profileData.id, targetStatus, reasonText);
    setProfileData((prev) =>
      prev
        ? {
            ...prev,
            status: targetStatus,
            auditHistory: [
              createLocalAuditEntry(
                targetStatus === 'Active' ? 'Reactivate User Account' : 'Deactivate User Account',
                `${prev.email}: ${reasonText}`,
              ),
              ...prev.auditHistory,
            ],
          }
        : prev,
    );
    setDeactivateModalOpen(false);
    setDeactivateReason('');
  };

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

    setProfileData((prev) =>
      prev
        ? {
            ...prev,
            name: editForm.name,
            email: editForm.email,
            phone: editForm.phone || '— Not provided',
            platformRole: editForm.platformRole,
            auditHistory: [
              createLocalAuditEntry(
                'Edit Account Details',
                `Updated name and contact information for ${editForm.email}`,
              ),
              ...prev.auditHistory,
            ],
          }
        : prev,
    );

    addAuditLog('Edit user profile', `Updated profile for ${editForm.email}`, 'User', profileData.id);
    setEditModalOpen(false);
  };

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

    setProfileData((prev) =>
      prev
        ? {
            ...prev,
            memberships: prev.memberships.map((m) =>
              m.id === suspendMemModal.membershipId
                ? { ...m, status: newMemStatus as 'Active' | 'Suspended', statusCode: newMemStatusCode }
                : m,
            ),
            auditHistory: [
              createLocalAuditEntry(
                newMemStatus === 'Suspended' ? 'Gym Membership Suspended' : 'Gym Membership Reactivated',
                `Membership for ${suspendMemModal.gymName} updated to ${newMemStatus}. User account remains active.`,
              ),
              ...prev.auditHistory,
            ],
          }
        : prev,
    );

    addAuditLog(
      newMemStatus === 'Suspended' ? 'Suspend gym membership' : 'Reactivate gym membership',
      `${profileData.email} at ${suspendMemModal.gymName}`,
      'GymMembership',
      suspendMemModal.membershipId,
    );
    setSuspendMemModal({ isOpen: false, membershipId: '', gymName: '', currentStatus: 'Active' });
  };

  const handleToggleSubscription = async () => {
    if (!profileData) return;
    const newPremium = !profileData.subscription.isPremium;

    try {
      await api.updateAdminUser(profileData.id, {
        isPremium: newPremium,
        subscriptionStatus: newPremium ? 'Active' : 'Cancelled',
      });
    } catch (err) {
      console.warn('API subscription update error:', err);
    }

    setProfileData((prev) =>
      prev
        ? {
            ...prev,
            subscription: {
              ...prev.subscription,
              isPremium: newPremium,
              plan: newPremium ? 'Personal Pro' : 'Not subscribed',
              tier: newPremium ? 'Pro' : 'Free',
              status: newPremium ? 'Active' : 'Inactive',
              nextRenewal: '—',
              billingCycle: newPremium ? 'Monthly' : '—',
              paymentMethod: null,
            },
            auditHistory: [
              createLocalAuditEntry(
                newPremium ? 'Personal Subscription Granted' : 'Personal Subscription Cancelled',
                newPremium
                  ? `Personal Pro granted to ${prev.email}`
                  : `Personal Pro cancelled for ${prev.email}. User account and gym memberships remain active.`,
              ),
              ...prev.auditHistory,
            ],
          }
        : prev,
    );

    addAuditLog(
      newPremium ? 'Grant personal premium' : 'Cancel personal subscription',
      `Personal Pro for ${profileData.email}`,
      'Subscription',
      profileData.id,
    );
    setCancelSubModalOpen(false);
  };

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
      joinedDate: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      privacy: {
        shareWorkouts: true,
        shareProgress: true,
        shareNutrition: true,
        shareMeasurements: true,
      },
    };

    setProfileData((prev) =>
      prev
        ? {
            ...prev,
            memberships: [newMembership, ...prev.memberships],
            auditHistory: [
              createLocalAuditEntry(
                'Add Gym Membership',
                `Linked to ${targetGym.name} as ${newMembership.role}`,
              ),
              ...prev.auditHistory,
            ],
          }
        : prev,
    );

    addAuditLog(
      'Add gym membership',
      `${profileData.email} joined ${targetGym.name}`,
      'GymMembership',
      newMembership.id,
    );
    setAssignGymModalOpen(false);
  };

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
            {loadError ? 'Could Not Load User' : 'User Not Found'}
          </h2>
          <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>
            {loadError || 'The requested user profile does not exist or has been removed.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem' }}>
            {loadError && (
              <Button variant="primary" onClick={loadUserDetail}>
                Retry
              </Button>
            )}
            <Button variant="secondary" onClick={() => router.push('/admin/users')}>
              Back to Users Table
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link href="/admin/users" className={styles.breadcrumbLink}>
          Users
        </Link>
        <span className={styles.breadcrumbSeparator}>/</span>
        <span className={styles.breadcrumbCurrent}>{profileData.name}</span>
      </nav>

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

      <div className={styles.heroCard}>
        <div className={styles.heroLeft}>
          <div className={styles.avatarCircle}>{userInitial}</div>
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
              <span className={styles.rolePill}>{profileData.platformRole}</span>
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

      <div className={styles.statGrid}>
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
              {profileData.subscription.isPremium
                ? `${profileData.subscription.billingCycle} billing`
                : 'Free platform access'}
            </span>
          </div>
        </div>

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
            <div
              className={styles.statTextBig}
              style={{
                fontSize: '1rem',
                color: profileData.status === 'Active' ? '#047857' : '#DC2626',
              }}
            >
              {profileData.status === 'Active' ? 'Enabled' : 'Disabled'}
            </div>
            <span className={styles.statSubtext}>
              {profileData.status === 'Active'
                ? 'Platform access enabled'
                : 'Platform login restricted'}
            </span>
          </div>
        </div>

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
          Subscriptions &amp; Payments
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'security' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('security')}
          id="tab-security"
        >
          Security &amp; Activity
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'audit' ? styles.tabBtnActive : ''}`}
          onClick={() => setActiveTab('audit')}
          id="tab-audit"
        >
          Audit History ({profileData.auditHistory.length})
        </button>
      </div>

      {activeTab === 'overview' && (
        <UserOverviewTab
          profileData={profileData}
          onEdit={() => setEditModalOpen(true)}
          onDeactivateToggle={() => setDeactivateModalOpen(true)}
          onAssignGym={() => setAssignGymModalOpen(true)}
          onSelectTab={setActiveTab}
        />
      )}

      {activeTab === 'memberships' && (
        <UserMembershipsTab
          memberships={profileData.memberships}
          onOpenAssignGym={() => setAssignGymModalOpen(true)}
          onSelectMembershipAction={(payload) =>
            setSuspendMemModal({ isOpen: true, ...payload })
          }
        />
      )}

      {activeTab === 'subscriptions' && (
        <UserSubscriptionsTab
          subscription={profileData.subscription}
          isPlatformAdmin={isPlatformAdmin}
          onManageSubscription={() => setCancelSubModalOpen(true)}
        />
      )}

      {activeTab === 'security' && (
        <UserSecurityTab
          email={profileData.email}
          lastActive={profileData.lastActive}
          security={profileData.security}
        />
      )}

      {activeTab === 'audit' && (
        <UserAuditTab
          userName={profileData.name}
          auditFilter={auditFilter}
          onChangeFilter={setAuditFilter}
          logs={filteredAuditLogs}
        />
      )}

      <UserDetailModals
        profileData={profileData}
        gyms={gyms}
        editModalOpen={editModalOpen}
        onCloseEdit={() => setEditModalOpen(false)}
        editForm={editForm}
        setEditForm={setEditForm}
        onSaveEdit={handleSaveEditProfile}
        deactivateModalOpen={deactivateModalOpen}
        onCloseDeactivate={() => setDeactivateModalOpen(false)}
        deactivateReason={deactivateReason}
        setDeactivateReason={setDeactivateReason}
        onConfirmDeactivate={handleToggleAccountStatus}
        suspendMemModal={suspendMemModal}
        onCloseSuspendMem={() => setSuspendMemModal((s) => ({ ...s, isOpen: false }))}
        onConfirmSuspendMem={handleToggleGymMembership}
        cancelSubModalOpen={cancelSubModalOpen}
        onCloseCancelSub={() => setCancelSubModalOpen(false)}
        onConfirmToggleSub={handleToggleSubscription}
        assignGymModalOpen={assignGymModalOpen}
        onCloseAssignGym={() => setAssignGymModalOpen(false)}
        assignGymForm={assignGymForm}
        setAssignGymForm={setAssignGymForm}
        onConfirmAssignGym={handleAssignGym}
      />
    </div>
  );
}
