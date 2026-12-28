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
  const { plans, users, createPlanTier, updatePlanTier } = useAdmin();
  const [activeTab, setActiveTab] = useState<'gym' | 'user' | 'entitlements' | 'limits'>('gym');

  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingPlan, setEditingPlan] = useState<AdminPlanTier | null>(null);
  const [planName, setPlanName] = useState('');
  const [editPrice, setEditPrice] = useState<number>(0);
  const [editMaxMembers, setEditMaxMembers] = useState<string>('Unlimited');
  const [editMaxBranches, setEditMaxBranches] = useState<string>('1');
  const [editSubtitle, setEditSubtitle] = useState<string>('');
  const [editSupportTier, setEditSupportTier] = useState<string>('Email support');
  const [editBrandingTier, setEditBrandingTier] = useState<string>('FitLog badge');
  const [editFeaturesText, setEditFeaturesText] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpenCreate = () => {
    setModalMode('create');
    setEditingPlan(null);
    setPlanName('');
    setEditPrice(999);
    setEditMaxMembers('100');
    setEditMaxBranches('2');
    setEditSubtitle('Custom tenant plan');
    setEditSupportTier('Standard support');
    setEditBrandingTier('Co-branded');
    setEditFeaturesText('Up to 100 members\nStandard analytics\nEmail & chat support');
    setErrorMsg(null);
  };

  const handleOpenEdit = (plan: AdminPlanTier) => {
    setModalMode('edit');
    setEditingPlan(plan);
    setPlanName(String(plan.name));
    setEditPrice(plan.priceMonthly);
    setEditMaxMembers(String(plan.maxMembers));
    setEditMaxBranches(String(plan.maxBranches));
    setEditSubtitle(plan.subtitle);
    setEditSupportTier(plan.supportTier || 'Standard support');
    setEditBrandingTier(plan.brandingTier || 'FitLog badge');
    setEditFeaturesText((plan.features || []).join('\n'));
    setErrorMsg(null);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    const parsedFeatures = editFeaturesText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const maxMembersVal =
      editMaxMembers.trim().toLowerCase() === 'unlimited'
        ? 'Unlimited'
        : Math.max(1, Number(editMaxMembers) || 50);
    const maxBranchesVal =
      editMaxBranches.trim().toLowerCase() === 'unlimited'
        ? 'Unlimited'
        : Math.max(1, Number(editMaxBranches) || 1);

    try {
      if (modalMode === 'create') {
        await createPlanTier({
          name: planName.trim(),
          priceMonthly: Number(editPrice) || 0,
          subtitle: editSubtitle.trim(),
          features: parsedFeatures,
          unsupportedFeatures: [],
          maxMembers: maxMembersVal,
          maxBranches: maxBranchesVal,
          supportTier: editSupportTier.trim(),
          brandingTier: editBrandingTier.trim(),
          customIntegrations: false,
        });
      } else if (editingPlan) {
        await updatePlanTier(editingPlan.id, {
          name: planName.trim(),
          priceMonthly: Number(editPrice) || 0,
          maxMembers: maxMembersVal,
          maxBranches: maxBranchesVal,
          subtitle: editSubtitle.trim(),
          supportTier: editSupportTier.trim(),
          brandingTier: editBrandingTier.trim(),
          features: parsedFeatures,
        });
      }
      setModalMode(null);
      setEditingPlan(null);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save plan.');
    } finally {
      setSaving(false);
    }
  };

  const premiumUsersCount = users.filter((u) => u.isPremium).length;

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Plans &amp; Features</h1>
          <p className={adminStyles.pageSubtitle}>
            Configure subscription plans and feature access.
          </p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <Button
            variant="primary"
            onClick={handleOpenCreate}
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
          Gym Plans ({plans.length})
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

      {/* Gym Plans Tab */}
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
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', fontWeight: 700 }}>
            Configured Tier Entitlements
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem' }}>
            Live capabilities configured across each active gym subscription tier.
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-subtle)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Plan</th>
                <th style={{ padding: '0.75rem 1rem' }}>Support Tier</th>
                <th style={{ padding: '0.75rem 1rem' }}>Branding</th>
                <th style={{ padding: '0.75rem 1rem' }}>Custom Integrations</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{p.name}</td>
                  <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)' }}>{p.supportTier}</td>
                  <td style={{ padding: '0.875rem 1rem', color: 'var(--text-secondary)' }}>{p.brandingTier}</td>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600, color: p.customIntegrations ? '#059669' : '#64748B' }}>
                    {p.customIntegrations ? 'Included' : 'Not included'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* User Plans Tab */}
      {activeTab === 'user' && (
        <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', fontWeight: 700 }}>
            Personal Pro Athlete Access
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
            Currently <strong>{premiumUsersCount}</strong> of <strong>{users.length}</strong> platform users hold active Premium access (via active gym membership, active guided program, or Super Admin grant).
          </p>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.8125rem' }}>
            You can grant or revoke Personal Pro access on any individual user from the Users profile page.
          </p>
        </div>
      )}

      {/* Usage Limits Tab */}
      {activeTab === 'limits' && (
        <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
          <h3 style={{ fontSize: '1.125rem', marginBottom: '1rem', fontWeight: 700 }}>
            Plan Tenant Quotas
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid var(--border-subtle)' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Plan</th>
                <th style={{ padding: '0.75rem 1rem' }}>Monthly Price</th>
                <th style={{ padding: '0.75rem 1rem' }}>Max Members</th>
                <th style={{ padding: '0.75rem 1rem' }}>Max Branches</th>
              </tr>
            </thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <td style={{ padding: '0.875rem 1rem', fontWeight: 600 }}>{p.name}</td>
                  <td style={{ padding: '0.875rem 1rem' }}>
                    {p.priceMonthly === 0 ? 'Free' : `₹${p.priceMonthly.toLocaleString('en-IN')}`}
                  </td>
                  <td style={{ padding: '0.875rem 1rem' }}>{String(p.maxMembers)}</td>
                  <td style={{ padding: '0.875rem 1rem' }}>{String(p.maxBranches)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Plan Modal */}
      {modalMode !== null && (
        <Modal
          isOpen={true}
          onClose={() => {
            setModalMode(null);
            setEditingPlan(null);
          }}
          title={modalMode === 'create' ? 'Create New Plan Tier' : `Edit ${editingPlan?.name} Plan`}
          size="md"
        >
          <form onSubmit={handleSavePlan} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {errorMsg && (
              <div style={{ padding: '0.65rem 0.85rem', borderRadius: '6px', background: '#FEF2F2', color: '#B91C1C', fontSize: '0.8125rem' }}>
                {errorMsg}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                  Plan Name *
                </label>
                <input
                  type="text"
                  required
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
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
            </div>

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
                  Max Members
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

              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                  Max Branches
                </label>
                <input
                  type="text"
                  placeholder="e.g. 3 or Unlimited"
                  value={editMaxBranches}
                  onChange={(e) => setEditMaxBranches(e.target.value)}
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                  Support Tier
                </label>
                <input
                  type="text"
                  value={editSupportTier}
                  onChange={(e) => setEditSupportTier(e.target.value)}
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
                  Branding Tier
                </label>
                <input
                  type="text"
                  value={editBrandingTier}
                  onChange={(e) => setEditBrandingTier(e.target.value)}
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

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                Included Features (one per line)
              </label>
              <textarea
                rows={4}
                value={editFeaturesText}
                onChange={(e) => setEditFeaturesText(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                  fontFamily: 'inherit',
                }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
              <Button variant="secondary" type="button" onClick={() => setModalMode(null)} disabled={saving}>
                Cancel
              </Button>
              <Button variant="primary" type="submit" disabled={saving}>
                {saving ? 'Saving...' : modalMode === 'create' ? 'Create Plan' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
