'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, CheckCircle, Eye, XCircle, Layers } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, StatusBadge, Column, TableFilter } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { AdminSubscription, AdminUser, PlanTierName } from '@/components/admin/adminTypes';
import adminStyles from '../admin.module.css';

export default function SubscriptionsBillingPage() {
  const router = useRouter();
  const {
    subscriptions,
    users,
    plans,
    updateSubscriptionStatus,
    updateGymPlan,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<'gym' | 'user' | 'payments' | 'invoices'>('gym');
  const [cancelTarget, setCancelTarget] = useState<AdminSubscription | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<AdminSubscription | null>(null);
  const [planModalTarget, setPlanModalTarget] = useState<AdminSubscription | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanTierName>('Growth');
  const [detailTarget, setDetailTarget] = useState<AdminSubscription | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const premiumUsers = useMemo(() => users.filter((u) => u.isPremium), [users]);
  const activeGymSubs = useMemo(
    () => subscriptions.filter((s) => s.status === 'Active'),
    [subscriptions],
  );
  const totalMRR = useMemo(
    () => activeGymSubs.reduce((sum, s) => sum + s.amount, 0),
    [activeGymSubs],
  );

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setActionError(null);
    try {
      await updateSubscriptionStatus(cancelTarget.id, 'Suspended', 'Cancelled by Super Admin');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to cancel subscription.');
    }
  };

  const handleConfirmReactivate = async () => {
    if (!reactivateTarget) return;
    setActionError(null);
    try {
      await updateSubscriptionStatus(reactivateTarget.id, 'Active', 'Reactivated by Super Admin');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to reactivate subscription.');
    }
  };

  const handleSavePlanChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planModalTarget) return;
    setSaving(true);
    setActionError(null);
    try {
      await updateGymPlan(planModalTarget.id, selectedPlan, `Plan changed to ${selectedPlan}`);
      setPlanModalTarget(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update gym plan.');
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    const headers = ['Gym', 'Plan', 'Amount (INR)', 'Status', 'Billing Cycle', 'Next Renewal'];
    const rows = subscriptions.map((s) => [
      `"${s.gymName}"`,
      s.plan,
      s.amount,
      s.status,
      s.billingCycle,
      `"${s.nextRenewal}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `fitlog_subscriptions_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const columns: Column<AdminSubscription>[] = [
    {
      key: 'gymName',
      header: 'Gym',
      render: (s) => (
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{s.gymName}</span>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (s) => (
        <span
          style={{
            fontWeight: 600,
            color: s.plan === 'Pro' ? '#7C3AED' : s.plan === 'Growth' ? '#0F766E' : 'var(--text-secondary)',
          }}
        >
          {s.plan}
        </span>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (s) => (
        <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
          ₹{s.amount.toLocaleString('en-IN')}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (s) => <StatusBadge status={s.status} />,
    },
    {
      key: 'billingCycle',
      header: 'Billing cycle',
      render: (s) => <span style={{ color: 'var(--text-secondary)' }}>{s.billingCycle}</span>,
    },
    {
      key: 'nextRenewal',
      header: 'Next renewal',
      render: (s) => (
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          {s.nextRenewal}
        </span>
      ),
    },
  ];

  const userSubColumns: Column<AdminUser>[] = [
    {
      key: 'name',
      header: 'User',
      render: (u) => (
        <span
          onClick={() => router.push(`/admin/users/${u.id}`)}
          style={{ fontWeight: 600, color: 'var(--text-primary)', cursor: 'pointer' }}
        >
          {u.name}
        </span>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (u) => <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>{u.email}</span>,
    },
    {
      key: 'role',
      header: 'Role',
    },
    {
      key: 'gymName',
      header: 'Gym / Source',
    },
    {
      key: 'status',
      header: 'Account Status',
      render: (u) => <StatusBadge status={u.status} />,
    },
  ];

  const filters: TableFilter[] = [
    {
      id: 'plan',
      placeholder: 'All plans',
      options: [
        { label: 'Starter', value: 'Starter' },
        { label: 'Growth', value: 'Growth' },
        { label: 'Pro', value: 'Pro' },
      ],
    },
    {
      id: 'status',
      placeholder: 'All statuses',
      options: [
        { label: 'Active', value: 'Active' },
        { label: 'Trial', value: 'Trial' },
        { label: 'Past due', value: 'Past due' },
        { label: 'Suspended', value: 'Suspended' },
      ],
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Subscriptions &amp; Billing</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage gym and user subscriptions, billing cycles, and plan assignments.
          </p>
        </div>
      </div>

      {actionError && (
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
            fontSize: '0.875rem',
          }}
        >
          {actionError}
        </div>
      )}

      {/* Tabs */}
      <div className={adminStyles.pageTabs}>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'gym' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('gym')}
        >
          Gym Subscriptions ({subscriptions.length})
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'user' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('user')}
        >
          User Subscriptions ({premiumUsers.length})
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'payments' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          Billing Summary
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'invoices' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('invoices')}
        >
          Ledger
        </button>
      </div>

      {activeTab === 'gym' && (
        <AdminTable<AdminSubscription>
          data={subscriptions}
          columns={columns}
          filters={filters}
          searchPlaceholder="Search gyms..."
          itemNoun="subscriptions"
          pageSize={8}
          actionsSlot={
            <Button
              variant="secondary"
              onClick={handleExport}
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Download size={16} />
              <span>Export</span>
            </Button>
          }
          rowActions={[
            {
              label: 'View Summary',
              icon: Eye,
              onClick: (s) => setDetailTarget(s),
            },
            {
              label: 'Change Plan',
              icon: Layers,
              onClick: (s) => {
                setSelectedPlan(s.plan);
                setPlanModalTarget(s);
              },
            },
            {
              label: 'Reactivate Subscription',
              icon: CheckCircle,
              isVisible: (s) => s.status === 'Suspended',
              onClick: (s) => setReactivateTarget(s),
            },
            {
              label: 'Cancel Subscription',
              icon: XCircle,
              danger: true,
              isVisible: (s) => s.status !== 'Suspended',
              onClick: (s) => setCancelTarget(s),
            },
          ]}
        />
      )}

      {activeTab === 'user' && (
        <AdminTable<AdminUser>
          data={premiumUsers}
          columns={userSubColumns}
          searchPlaceholder="Search premium users..."
          itemNoun="premium users"
          pageSize={8}
          rowActions={[
            {
              label: 'Manage User Subscription',
              icon: Eye,
              onClick: (u) => router.push(`/admin/users/${u.id}`),
            },
          ]}
        />
      )}

      {activeTab === 'payments' && (
        <div className={adminStyles.kpiGrid}>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Active Monthly Recurring Revenue</span>
            </div>
            <div className={adminStyles.kpiValue}>₹{totalMRR.toLocaleString('en-IN')}</div>
          </div>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Active Gym Subscriptions</span>
            </div>
            <div className={adminStyles.kpiValue}>{activeGymSubs.length}</div>
          </div>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Suspended / Past Due</span>
            </div>
            <div className={adminStyles.kpiValue}>
              {subscriptions.filter((s) => s.status === 'Suspended' || s.status === 'Past due').length}
            </div>
          </div>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Premium Athletes</span>
            </div>
            <div className={adminStyles.kpiValue}>{premiumUsers.length}</div>
          </div>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
          <h3 style={{ fontSize: '1.05rem', marginBottom: '0.75rem', fontWeight: 700 }}>
            Gym Billing Ledger
          </h3>
          {subscriptions.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No gym billing records available.</p>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', background: '#F8FAFC' }}>
                  <th style={{ padding: '0.75rem 1rem' }}>Gym</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Plan</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Monthly Fee</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Next Renewal</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map((s) => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{s.gymName}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{s.plan}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>₹{s.amount.toLocaleString('en-IN')}</td>
                    <td style={{ padding: '0.75rem 1rem' }}><StatusBadge status={s.status} /></td>
                    <td style={{ padding: '0.75rem 1rem', color: 'var(--text-muted)' }}>{s.nextRenewal}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Detail Modal */}
      {detailTarget && (
        <Modal
          isOpen={true}
          onClose={() => setDetailTarget(null)}
          title={`${detailTarget.gymName} — Subscription`}
          size="sm"
        >
          <div style={{ display: 'grid', gridTemplateColumns: '130px 1fr', gap: '0.65rem', fontSize: '0.875rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Plan:</span>
            <span style={{ fontWeight: 600 }}>{detailTarget.plan}</span>
            <span style={{ color: 'var(--text-muted)' }}>Monthly Rate:</span>
            <span style={{ fontWeight: 600 }}>₹{detailTarget.amount.toLocaleString('en-IN')}</span>
            <span style={{ color: 'var(--text-muted)' }}>Status:</span>
            <div><StatusBadge status={detailTarget.status} /></div>
            <span style={{ color: 'var(--text-muted)' }}>Cycle:</span>
            <span>{detailTarget.billingCycle}</span>
            <span style={{ color: 'var(--text-muted)' }}>Next Renewal:</span>
            <span>{detailTarget.nextRenewal}</span>
          </div>
        </Modal>
      )}

      {/* Change Plan Modal */}
      {planModalTarget && (
        <Modal
          isOpen={true}
          onClose={() => setPlanModalTarget(null)}
          title={`Change Plan — ${planModalTarget.gymName}`}
          size="sm"
        >
          <form onSubmit={handleSavePlanChange} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Select Plan Tier
              </label>
              <select
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value as PlanTierName)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  background: '#FFFFFF',
                }}
              >
                {(plans.length > 0
                  ? plans
                  : [
                      { id: 's', name: 'Starter', priceMonthly: 0 },
                      { id: 'g', name: 'Growth', priceMonthly: 2999 },
                      { id: 'p', name: 'Pro', priceMonthly: 5999 },
                    ]
                ).map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} ({p.priceMonthly === 0 ? 'Free' : `₹${p.priceMonthly.toLocaleString('en-IN')}/mo`})
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
              <Button variant="secondary" type="button" onClick={() => setPlanModalTarget(null)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={saving}>
                {saving ? 'Updating...' : 'Update Plan'}
              </Button>
            </div>
          </form>
        </Modal>
      )}

      <ConfirmModal
        isOpen={cancelTarget !== null}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Subscription"
        description={`Are you sure you want to suspend the subscription for "${cancelTarget?.gymName}"? This action will be logged in the audit trail.`}
        confirmLabel="Cancel Subscription"
        variant="danger"
      />

      <ConfirmModal
        isOpen={reactivateTarget !== null}
        onClose={() => setReactivateTarget(null)}
        onConfirm={handleConfirmReactivate}
        title="Reactivate Subscription"
        description={`Reactivate the subscription for "${reactivateTarget?.gymName}"?`}
        confirmLabel="Reactivate"
        variant="primary"
      />
    </div>
  );
}
