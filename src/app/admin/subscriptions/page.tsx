'use client';

import React, { useState } from 'react';
import { Download, RefreshCw, FileText, XCircle } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, StatusBadge, Column, TableFilter } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { AdminSubscription } from '@/components/admin/adminTypes';
import adminStyles from '../admin.module.css';

export default function SubscriptionsBillingPage() {
  const { subscriptions, updateSubscriptionStatus } = useAdmin();
  const [activeTab, setActiveTab] = useState<'gym' | 'user' | 'payments' | 'invoices'>('gym');
  const [cancelTarget, setCancelTarget] = useState<AdminSubscription | null>(null);

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    updateSubscriptionStatus(cancelTarget.id, 'Suspended', 'Cancelled by Super Admin');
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
          <h1 className={adminStyles.pageTitle}>Subscriptions & Billing</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage gym and user subscriptions, payments, and invoices.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className={adminStyles.pageTabs}>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'gym' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('gym')}
        >
          Gym Subscriptions
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'user' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('user')}
        >
          User Subscriptions
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'payments' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('payments')}
        >
          Payments
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'invoices' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('invoices')}
        >
          Invoices
        </button>
      </div>

      {activeTab === 'gym' && (
        <AdminTable<AdminSubscription>
          data={subscriptions}
          columns={columns}
          filters={filters}
          searchPlaceholder="Search gyms..."
          itemNoun="subscriptions"
          pageSize={6}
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
              label: 'View Invoices',
              icon: FileText,
              onClick: () => alert('Invoice history is not available yet.'),
            },
            {
              label: 'Retry Payment',
              icon: RefreshCw,
              onClick: () => alert('Payment retry is not available yet.'),
            },
            {
              label: 'Cancel Subscription',
              icon: XCircle,
              danger: true,
              onClick: (s) => setCancelTarget(s),
            },
          ]}
        />
      )}

      <ConfirmModal
        isOpen={cancelTarget !== null}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Subscription"
        description={`Are you sure you want to cancel the subscription for "${cancelTarget?.gymName}"? This gym will lose access to paid features immediately, and this action will be logged in the audit trail.`}
        confirmLabel="Cancel Subscription"
        variant="danger"
      />

      {activeTab === 'user' && (
        <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>Individual Athlete Subscriptions</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            328 platform athletes currently hold active standalone Premium subscriptions (₹499/month).
          </p>
        </div>
      )}

      {activeTab === 'payments' && (
        <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>Transaction History</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Payment processing powered by Razorpay / Stripe gateway with automated webhook synchronization.
          </p>
        </div>
      )}

      {activeTab === 'invoices' && (
        <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>GST Tax Invoices</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Compliant B2B GST tax invoices generated automatically upon billing cycle renewal.
          </p>
        </div>
      )}
    </div>
  );
}
