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

export default function UserProfilePage() {
  const params = useParams();
  const router = useRouter();
  const userId = String(params?.id || '');

  const { gyms, refreshUsers, refreshAuditLogs, refreshOverview } = useAdmin();
  const { user: currentAuthUser } = useAuth();

  const isPlatformAdmin = Boolean(
    currentAuthUser &&
      (currentAuthUser.role === 'SUPER_ADMIN' ||
        Boolean((currentAuthUser as unknown as Record<string, unknown>).is_superuser)),
  );
  const isSelf = Boolean(currentAuthUser && String(currentAuthUser.id) === userId);

  const [activeTab, setActiveTab] = useState<UserDetailTab>('overview');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [profileData, setProfileData] = useState<AdminUserDetail | null>(null);
  const [actionMenuOpen, setActionMenuOpen] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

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

  const syncFormFromProfile = (data: AdminUserDetail) => {
    setProfileData(data);
    setEditForm({
      name: data.name || '',
      email: data.email || '',
      phone: data.phone === '— Not provided' ? '' : data.phone || '',
      platformRole: data.platformRole || 'Member',
    });
  };

  const loadUserDetail = React.useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.getAdminUserDetail(userId);
      syncFormFromProfile(data);
    } catch (err) {
      setProfileData(null);
      setLoadError(err instanceof Error ? err.message : 'Could not load user details.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    if (!userId) return;
    api
      .getAdminUserDetail(userId)
      .then((data) => {
        if (!active) return;
        syncFormFromProfile(data);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        setProfileData(null);
        setLoadError(err instanceof Error ? err.message : 'Could not load user details.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const userInitial = useMemo(() => {
    if (!profileData?.name) return 'U';
    return profileData.name.trim().charAt(0).toUpperCase();
  }, [profileData]);

  const syncGlobalAdminLists = () => {
    void Promise.all([refreshUsers(), refreshAuditLogs(), refreshOverview()]);
  };

  const handleToggleAccountStatus = async () => {
    if (!profileData) return;
    const targetStatus = profileData.status === 'Active' ? 'Inactive' : 'Active';
    const reasonText =
      deactivateReason.trim() ||
      (targetStatus === 'Inactive' ? 'Deactivated by Super Admin' : 'Reactivated by Super Admin');

    setSubmitting(true);
    setBannerMessage(null);
    try {
      const updated = await api.updateAdminUser(profileData.id, {
        status: targetStatus,
        reason: reasonText,
      });
      syncFormFromProfile(updated);
      syncGlobalAdminLists();
      setDeactivateModalOpen(false);
      setDeactivateReason('');
      setBannerMessage({
        type: 'success',
        text: `Account ${targetStatus === 'Active' ? 'reactivated' : 'deactivated'} successfully.`,
      });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not update account status.',
      });
      setDeactivateModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData) return;

    const parts = editForm.name.trim().split(/\s+/);
    const firstName = parts[0] || '';
    const lastName = parts.slice(1).join(' ');

    setSubmitting(true);
    setModalError(null);
    setBannerMessage(null);
    try {
      const updated = await api.updateAdminUser(profileData.id, {
        firstName,
        lastName,
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
        role: editForm.platformRole,
      });
      syncFormFromProfile(updated);
      syncGlobalAdminLists();
      setEditModalOpen(false);
      setBannerMessage({ type: 'success', text: 'Account details updated.' });
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Failed to save account changes.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleGymMembership = async () => {
    if (!profileData || !suspendMemModal.membershipId) return;
    const newMemStatusCode = suspendMemModal.currentStatus === 'Active' ? 'SUSPENDED' : 'ACTIVE';

    setSubmitting(true);
    setBannerMessage(null);
    try {
      const updated = await api.updateAdminUser(profileData.id, {
        membershipId: suspendMemModal.membershipId,
        membershipStatus: newMemStatusCode,
      });
      syncFormFromProfile(updated);
      syncGlobalAdminLists();
      setSuspendMemModal({ isOpen: false, membershipId: '', gymName: '', currentStatus: 'Active' });
      setBannerMessage({
        type: 'success',
        text: `Membership at ${suspendMemModal.gymName} ${newMemStatusCode === 'SUSPENDED' ? 'suspended' : 'reactivated'}.`,
      });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update gym membership.',
      });
      setSuspendMemModal((s) => ({ ...s, isOpen: false }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSubscription = async () => {
    if (!profileData) return;
    const newPremium = !profileData.subscription.isPremium;

    setSubmitting(true);
    setBannerMessage(null);
    try {
      const updated = await api.updateAdminUser(profileData.id, {
        isPremium: newPremium,
        subscriptionStatus: newPremium ? 'Active' : 'Cancelled',
      });
      syncFormFromProfile(updated);
      syncGlobalAdminLists();
      setCancelSubModalOpen(false);
      setBannerMessage({
        type: 'success',
        text: newPremium ? 'Personal Pro granted.' : 'Personal subscription cancelled.',
      });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to update subscription.',
      });
      setCancelSubModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignGym = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData || !assignGymForm.gymId) return;

    setSubmitting(true);
    setModalError(null);
    setBannerMessage(null);
    try {
      const updated = await api.assignAdminUserGym(profileData.id, {
        gymId: assignGymForm.gymId,
        role: assignGymForm.role,
      });
      syncFormFromProfile(updated);
      syncGlobalAdminLists();
      setAssignGymModalOpen(false);
      setAssignGymForm({ gymId: '', role: 'MEMBER' });
      setBannerMessage({ type: 'success', text: 'User linked to gym successfully.' });
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Could not link user to gym.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendPasswordReset = async () => {
    if (!profileData) return;
    setSubmitting(true);
    setBannerMessage(null);
    try {
      const res = await api.sendAdminUserPasswordReset(profileData.id);
      syncFormFromProfile(res.user);
      syncGlobalAdminLists();
      setBannerMessage({ type: 'success', text: res.message });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to send password reset.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeSessions = async () => {
    if (!profileData) return;
    setSubmitting(true);
    setBannerMessage(null);
    try {
      const res = await api.revokeAdminUserSessions(profileData.id);
      syncFormFromProfile(res.user);
      syncGlobalAdminLists();
      setBannerMessage({ type: 'success', text: res.message });
    } catch (err) {
      setBannerMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to revoke sessions.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAuditLogs = useMemo(() => {
    if (!profileData) return [];
    if (auditFilter === 'ALL') return profileData.auditHistory;
    return profileData.auditHistory.filter((log) => {
      const act = log.action.toLowerCase();
      if (auditFilter === 'STATUS') return act.includes('status') || act.includes('deactivate') || act.includes('reactivate');
      if (auditFilter === 'ROLE') return act.includes('role') || act.includes('detail') || act.includes('edit');
      if (auditFilter === 'MEMBERSHIP') return act.includes('membership') || act.includes('gym') || act.includes('member');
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

      {bannerMessage && (
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            background: bannerMessage.type === 'success' ? '#ECFDF5' : '#FEF2F2',
            border: `1px solid ${bannerMessage.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
            color: bannerMessage.type === 'success' ? '#047857' : '#B91C1C',
            fontSize: '0.875rem',
            fontWeight: 500,
          }}
        >
          {bannerMessage.text}
        </div>
      )}

      <div className={styles.pageHeader}>
        <div className={styles.titleArea}>
          <h1 className={styles.pageTitle}>User Profile</h1>
          <p className={styles.pageSubtitle}>Platform account and access overview.</p>
        </div>

        <div className={styles.headerActions}>
          <button
            className={styles.outlineBtn}
            onClick={() => {
              setModalError(null);
              setEditModalOpen(true);
            }}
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
                {!(isSelf && profileData.status === 'Active') && (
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
                )}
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
                ? `${profileData.subscription.billingCycle}`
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
                  : profileData.platformRole === 'Trainer'
                    ? 'Coach / trainer'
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
          onEdit={() => {
            setModalError(null);
            setEditModalOpen(true);
          }}
          onDeactivateToggle={() => {
            if (isSelf && profileData.status === 'Active') {
              setBannerMessage({
                type: 'error',
                text: 'You cannot deactivate your own Super Admin account.',
              });
              return;
            }
            setDeactivateModalOpen(true);
          }}
          onAssignGym={() => {
            setModalError(null);
            setAssignGymModalOpen(true);
          }}
          onSelectTab={setActiveTab}
        />
      )}

      {activeTab === 'memberships' && (
        <UserMembershipsTab
          memberships={profileData.memberships}
          onOpenAssignGym={() => {
            setModalError(null);
            setAssignGymModalOpen(true);
          }}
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
          lastActive={profileData.lastActive}
          security={profileData.security}
          isActiveAccount={profileData.status === 'Active'}
          busy={submitting}
          onSendPasswordReset={handleSendPasswordReset}
          onRevokeSessions={handleRevokeSessions}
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
        isSelf={isSelf}
        submitting={submitting}
        modalError={modalError}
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
