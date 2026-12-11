'use client';

import React from 'react';
import { AlertTriangle, CreditCard, Crown, Download, ShieldCheck } from 'lucide-react';
import type { AdminUserDetail } from '@/components/admin/adminTypes';
import { Button } from '@/components/ui/Button';
import styles from '@/app/admin/users/[id]/profile.module.css';

interface UserSubscriptionsTabProps {
  subscription: AdminUserDetail['subscription'];
  isPlatformAdmin: boolean;
  onManageSubscription: () => void;
}

export function UserSubscriptionsTab({
  subscription,
  isPlatformAdmin,
  onManageSubscription,
}: UserSubscriptionsTabProps) {
  return (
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

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitleWrap}>
            <Crown size={18} className={styles.cardTitleIcon} />
            <span>Personal Premium Status</span>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button
              variant={subscription.isPremium ? 'danger' : 'primary'}
              size="sm"
              onClick={onManageSubscription}
              id="btn-manage-personal-subscription"
            >
              {subscription.isPremium ? 'Cancel Subscription' : 'Grant Premium Access'}
            </Button>
          </div>
        </div>

        {!subscription.isPremium ? (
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
              onClick={onManageSubscription}
              style={{ marginTop: '0.85rem' }}
            >
              Activate Personal Pro
            </Button>
          </div>
        ) : (
          <div className={styles.dataList}>
            <div className={styles.dataRow}>
              <span className={styles.dataLabelWrap}>Plan Tier</span>
              <span className={styles.dataValue}>{subscription.plan}</span>
            </div>
            <div className={styles.dataRow}>
              <span className={styles.dataLabelWrap}>Status</span>
              <span className={styles.badgeSmallGreen}>{subscription.status}</span>
            </div>
            <div className={styles.dataRow}>
              <span className={styles.dataLabelWrap}>Billing Cycle</span>
              <span className={styles.dataValue}>{subscription.billingCycle}</span>
            </div>
            <div className={styles.dataRow}>
              <span className={styles.dataLabelWrap}>Next Renewal</span>
              <span className={styles.dataValue}>{subscription.nextRenewal}</span>
            </div>
            <div className={styles.dataRow}>
              <span className={styles.dataLabelWrap}>Payment Method</span>
              <span className={styles.dataValue}>
                {subscription.paymentMethod || '•••• •••• •••• [Restricted]'}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitleWrap}>
            <CreditCard size={18} className={styles.cardTitleIcon} />
            <span>Billing History & Invoices</span>
          </div>
        </div>

        {subscription.invoices.length === 0 ? (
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
                {subscription.invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 600 }}>{inv.id}</td>
                    <td style={{ color: '#64748B' }}>{inv.date}</td>
                    <td>{inv.plan}</td>
                    <td style={{ fontWeight: 700 }}>{inv.amount}</td>
                    <td style={{ color: '#64748B' }}>{inv.paymentMethod || 'Unavailable'}</td>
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
  );
}
