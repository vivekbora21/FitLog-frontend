'use client';

import React, { useState } from 'react';
import { Plus, Check, X } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { AdminPlanTier } from '@/components/admin/adminTypes';
import styles from './plans.module.css';
import adminStyles from '../admin.module.css';

export default function PlansFeaturesPage() {
  const { plans, updatePlanTier } = useAdmin();
  const [activeTab, setActiveTab] = useState<'gym' | 'user' | 'entitlements' | 'limits'>('gym');

  // Edit Plan Modal state
  const [editingPlan, setEditingPlan] = useState<AdminPlanTier | null>(null);
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editMaxMembers, setEditMaxMembers] = useState<string>('Unlimited');
  const [editMaxBranches, setEditMaxBranches] = useState<string>('1');
  const [editSubtitle, setEditSubtitle] = useState<string>('');

  const handleOpenEdit = (plan: AdminPlanTier) => {
    setEditingPlan(plan);
    setEditPrice(plan.priceMonthly);
    setEditMaxMembers(String(plan.maxMembers));
    setEditMaxBranches(String(plan.maxBranches));
    setEditSubtitle(plan.subtitle);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;

    updatePlanTier(editingPlan.id, {
      priceMonthly: Number(editPrice),
      maxMembers: editMaxMembers === 'Unlimited' ? 'Unlimited' : Number(editMaxMembers),
      maxBranches: editMaxBranches === 'Unlimited' ? 'Unlimited' : Number(editMaxBranches),
      subtitle: editSubtitle,
    });

    setEditingPlan(null);
  };

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Plans & Features</h1>
          <p className={adminStyles.pageSubtitle}>
            Configure subscription plans and feature access.
          </p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <Button
            variant="primary"
            onClick={() => alert('Add Custom Plan tier form')}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Plus size={16} />
            <span>Add Plan</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className={adminStyles.pageTabs}>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'gym' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('gym')}
        >
          Gym Plans
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'user' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('user')}
        >
          User Plans
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'entitlements' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('entitlements')}
        >
          Feature Entitlements
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'limits' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('limits')}
        >
          Usage Limits
        </button>
      </div>

      {/* Gym Plans Tab (Mockup Screen 5) */}
      {activeTab === 'gym' && (
        <div className={styles.plansGrid}>
          {plans.map((plan) => {
            const isPopular = plan.popular;

            return (
              <div
                key={plan.id}
                className={`${styles.planCard} ${isPopular ? styles.popularCard : ''}`}
              >
                {isPopular && <div className={styles.popularBadge}>Popular</div>}

                <h3 className={styles.planName}>{plan.name}</h3>

                <div className={styles.priceRow}>
                  <span className={styles.priceValue}>
                    {plan.priceMonthly === 0
                      ? 'Free'
                      : `₹${plan.priceMonthly.toLocaleString('en-IN')}`}
                  </span>
                  {plan.priceMonthly > 0 && (
                    <span className={styles.pricePeriod}>/ month</span>
                  )}
                </div>

                <p className={styles.planSubtitle}>{plan.subtitle}</p>

                {/* Features List */}
                <div className={styles.featureList}>
                  {plan.features.map((feat, idx) => (
                    <div key={idx} className={styles.featureItem}>
                      <Check size={16} className={styles.checkIcon} />
                      <span>{feat}</span>
                    </div>
                  ))}

                  {plan.unsupportedFeatures.map((ufeat, idx) => (
                    <div
                      key={`un-${idx}`}
                      className={`${styles.featureItem} ${styles.featureItemUnsupported}`}
                    >
                      <X size={16} className={styles.crossIcon} />
                      <span>{ufeat}</span>
                    </div>
                  ))}
                </div>

                <button
                  className={styles.editButton}
                  onClick={() => handleOpenEdit(plan)}
                >
                  Edit Plan
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Feature Entitlements Tab */}
      {activeTab === 'entitlements' && (
        <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', fontWeight: 700 }}>
            Configurable Feature Entitlements
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
            Toggle feature entitlement access per tier. Changes are published dynamically to gym tenants.
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-subtle)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Capability</th>
                <th style={{ padding: '0.75rem 1rem' }}>Starter</th>
                <th style={{ padding: '0.75rem 1rem' }}>Growth</th>
                <th style={{ padding: '0.75rem 1rem' }}>Pro</th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'Multi-branch chain support', starter: '1 Branch', growth: 'Up to 3 Branches', pro: 'Unlimited' },
                { name: 'Custom Branding & App Whitelabel', starter: 'FitLog Brand', growth: 'Partial Co-brand', pro: 'Full White-label' },
                { name: 'Trainer Assignment Engine', starter: 'Up to 2 Trainers', growth: 'Up to 10 Trainers', pro: 'Unlimited Trainers' },
                { name: 'Advanced Cohort & Retention Analytics', starter: 'Basic Stats', growth: 'Included', pro: 'Included + CSV/API' },
                { name: 'Support SLA', starter: 'Email (48h)', growth: 'Priority (12h)', pro: '24/7 Dedicated Manager' },
              ].map((row, i) => (
                <tr key={i} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{row.name}</td>
                  <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)' }}>{row.starter}</td>
                  <td style={{ padding: '0.875rem 1rem', color: '#0F766E', fontWeight: 600 }}>{row.growth}</td>
                  <td style={{ padding: '0.875rem 1rem', color: '#7C3AED', fontWeight: 600 }}>{row.pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* User Plans Tab */}
      {activeTab === 'user' && (
        <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', fontWeight: 700 }}>
            Athlete Pro Subscription Tier
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Configured at ₹499/month or ₹4,499/year. Unlocks smart volume auto-regulation, photo progress tracking, and full macro diary.
          </p>
        </div>
      )}

      {/* Usage Limits Tab */}
      {activeTab === 'limits' && (
        <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', fontWeight: 700 }}>
            Platform Tenant Quotas
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Manage monthly API rate limits, photo storage quotas, and member threshold alerts across gym tiers.
          </p>
        </div>
      )}

      {/* Edit Plan Modal */}
      {editingPlan && (
        <Modal
          isOpen={true}
          onClose={() => setEditingPlan(null)}
          title={`Edit ${editingPlan.name} Plan`}
          size="md"
        >
          <form onSubmit={handleSavePlan} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                Plan Subtitle
              </label>
              <input
                type="text"
                value={editSubtitle}
                onChange={(e) => setEditSubtitle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                  Monthly Price (INR ₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={editPrice}
                  onChange={(e) => setEditPrice(Number(e.target.value))}
                  style={{
                    width: '100%',
                    padding: '0.625rem 0.875rem',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                  Max Members Entitlement
                </label>
                <input
                  type="text"
                  placeholder="e.g. 50 or Unlimited"
                  value={editMaxMembers}
                  onChange={(e) => setEditMaxMembers(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.625rem 0.875rem',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
              <Button variant="secondary" type="button" onClick={() => setEditingPlan(null)}>
                Cancel
              </Button>
              <Button variant="primary" type="submit">
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
