'use client';

import React, { useState } from 'react';
import {
  Sliders,
  Palette,
  Mail,
  Plug,
  Shield,
  Database,
  Check,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import type { PlatformSettingsData } from '@/components/admin/adminTypes';
import { Button } from '@/components/ui/Button';
import styles from './settings.module.css';
import adminStyles from '../admin.module.css';

type SettingsTab =
  | 'general'
  | 'branding'
  | 'email'
  | 'integrations'
  | 'security'
  | 'data';

export default function PlatformSettingsPage() {
  const { settings, overview, updateSettings } = useAdmin();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState<Partial<PlatformSettingsData>>({});

  const platformName = draft.platformName ?? settings.platformName;
  const supportEmail = draft.supportEmail ?? settings.supportEmail;
  const currency = draft.defaultCurrency ?? settings.defaultCurrency;
  const timezone = draft.timezone ?? settings.timezone;
  const brandPrimaryColor = draft.brandPrimaryColor ?? (settings.brandPrimaryColor || '#10B981');
  const emailFromName = draft.emailFromName ?? (settings.emailFromName || 'FitLog');
  const razorpayWebhookUrl = draft.razorpayWebhookUrl ?? (settings.razorpayWebhookUrl || '');
  const maintenanceMode = draft.maintenanceMode ?? settings.maintenanceMode;
  const allowRegistrations = draft.allowRegistrations ?? settings.allowRegistrations;
  const enforceMFA = draft.enforceMFA ?? settings.enforceMFA;
  const sessionTimeoutMinutes = draft.sessionTimeoutMinutes ?? settings.sessionTimeoutMinutes;

  const setField = <K extends keyof PlatformSettingsData>(key: K, value: PlatformSettingsData[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent, payload: Record<string, unknown>) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    try {
      await updateSettings(payload);
      setDraft({});
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const renderSaveFooter = () => (
    <div className={styles.actionsRow}>
      {saveError && (
        <span style={{ color: '#B91C1C', fontSize: '0.875rem', fontWeight: 500, marginRight: 'auto' }}>
          {saveError}
        </span>
      )}
      {saveSuccess && (
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            color: '#059669',
            fontSize: '0.875rem',
            fontWeight: 600,
            marginRight: 'auto',
          }}
        >
          <Check size={16} />
          Settings saved to database!
        </span>
      )}
      <Button variant="primary" type="submit" disabled={saving}>
        {saving ? 'Saving...' : 'Save Changes'}
      </Button>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Platform Settings</h1>
          <p className={adminStyles.pageSubtitle}>
            Configure platform-wide settings and governance controls.
          </p>
        </div>
      </div>

      <div className={styles.settingsContainer}>
        {/* Left Sub-Nav */}
        <div className={styles.navSidebar}>
          <button
            className={`${styles.navBtn} ${activeTab === 'general' ? styles.navBtnActive : ''}`}
            onClick={() => setActiveTab('general')}
          >
            <Sliders size={16} />
            <span>General</span>
          </button>

          <button
            className={`${styles.navBtn} ${activeTab === 'branding' ? styles.navBtnActive : ''}`}
            onClick={() => setActiveTab('branding')}
          >
            <Palette size={16} />
            <span>Branding</span>
          </button>

          <button
            className={`${styles.navBtn} ${activeTab === 'email' ? styles.navBtnActive : ''}`}
            onClick={() => setActiveTab('email')}
          >
            <Mail size={16} />
            <span>Email &amp; Notifications</span>
          </button>

          <button
            className={`${styles.navBtn} ${activeTab === 'integrations' ? styles.navBtnActive : ''}`}
            onClick={() => setActiveTab('integrations')}
          >
            <Plug size={16} />
            <span>Integrations</span>
          </button>

          <button
            className={`${styles.navBtn} ${activeTab === 'security' ? styles.navBtnActive : ''}`}
            onClick={() => setActiveTab('security')}
          >
            <Shield size={16} />
            <span>Security</span>
          </button>

          <button
            className={`${styles.navBtn} ${activeTab === 'data' ? styles.navBtnActive : ''}`}
            onClick={() => setActiveTab('data')}
          >
            <Database size={16} />
            <span>Data Overview</span>
          </button>
        </div>

        {/* Right Form Content */}
        <div className={styles.contentPanel}>
          {activeTab === 'general' && (
            <form
              onSubmit={(e) =>
                handleSave(e, {
                  platformName,
                  supportEmail,
                  defaultCurrency: currency,
                  timezone,
                })
              }
            >
              <h3 className={styles.panelTitle}>General Settings</h3>

              <div className={styles.formGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Platform Name</label>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    value={platformName}
                    onChange={(e) => setField('platformName', e.target.value)}
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Support Email</label>
                  <input
                    type="email"
                    className={styles.fieldInput}
                    value={supportEmail}
                    onChange={(e) => setField('supportEmail', e.target.value)}
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Default Currency</label>
                  <select
                    className={styles.fieldSelect}
                    value={currency}
                    onChange={(e) => setField('defaultCurrency', e.target.value)}
                  >
                    <option value="INR (₹)">INR (₹)</option>
                    <option value="USD ($)">USD ($)</option>
                    <option value="EUR (€)">EUR (€)</option>
                    <option value="GBP (£)">GBP (£)</option>
                  </select>
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Timezone</label>
                  <select
                    className={styles.fieldSelect}
                    value={timezone}
                    onChange={(e) => setField('timezone', e.target.value)}
                  >
                    <option value="Asia/Kolkata (GMT+5:30)">Asia/Kolkata (GMT+5:30)</option>
                    <option value="UTC (GMT+0:00)">UTC (GMT+0:00)</option>
                    <option value="America/New_York (EST)">America/New_York (EST)</option>
                    <option value="Europe/London (GMT+1:00)">Europe/London (GMT+1:00)</option>
                  </select>
                </div>
              </div>

              {renderSaveFooter()}
            </form>
          )}

          {activeTab === 'branding' && (
            <form onSubmit={(e) => handleSave(e, { brandPrimaryColor })}>
              <h3 className={styles.panelTitle}>Brand &amp; Appearance</h3>
              <div className={styles.formGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Primary Brand Color</label>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    value={brandPrimaryColor}
                    onChange={(e) => setField('brandPrimaryColor', e.target.value)}
                    placeholder="#10B981"
                  />
                </div>
              </div>
              {renderSaveFooter()}
            </form>
          )}

          {activeTab === 'email' && (
            <form onSubmit={(e) => handleSave(e, { emailFromName, supportEmail })}>
              <h3 className={styles.panelTitle}>Email &amp; Notifications</h3>
              <div className={styles.formGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Sender Display Name</label>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    value={emailFromName}
                    onChange={(e) => setField('emailFromName', e.target.value)}
                  />
                </div>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Reply-To / Support Email</label>
                  <input
                    type="email"
                    className={styles.fieldInput}
                    value={supportEmail}
                    onChange={(e) => setField('supportEmail', e.target.value)}
                  />
                </div>
              </div>
              {renderSaveFooter()}
            </form>
          )}

          {activeTab === 'integrations' && (
            <form onSubmit={(e) => handleSave(e, { razorpayWebhookUrl })}>
              <h3 className={styles.panelTitle}>Connected Integrations</h3>
              <div className={styles.formGrid}>
                <div className={styles.fieldGroup} style={{ gridColumn: '1 / -1' }}>
                  <label className={styles.fieldLabel}>Payment Webhook Endpoint</label>
                  <input
                    type="url"
                    className={styles.fieldInput}
                    placeholder="https://api.fitlog.app/api/webhooks/razorpay/"
                    value={razorpayWebhookUrl}
                    onChange={(e) => setField('razorpayWebhookUrl', e.target.value)}
                  />
                </div>
              </div>
              {renderSaveFooter()}
            </form>
          )}

          {activeTab === 'security' && (
            <form
              onSubmit={(e) =>
                handleSave(e, {
                  allowRegistrations,
                  maintenanceMode,
                  enforceMFA,
                  sessionTimeoutMinutes: Number(sessionTimeoutMinutes) || 60,
                })
              }
            >
              <h3 className={styles.panelTitle}>Platform Security &amp; Access</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1rem' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={allowRegistrations}
                    onChange={(e) => setField('allowRegistrations', e.target.checked)}
                  />
                  <span>Allow new public account registrations (`/api/auth/register/`)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={maintenanceMode}
                    onChange={(e) => setField('maintenanceMode', e.target.checked)}
                  />
                  <span>Maintenance mode flag</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.875rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={enforceMFA}
                    onChange={(e) => setField('enforceMFA', e.target.checked)}
                  />
                  <span>Require MFA policy for privileged roles</span>
                </label>

                <div className={styles.fieldGroup} style={{ maxWidth: 260 }}>
                  <label className={styles.fieldLabel}>Session Timeout (minutes)</label>
                  <input
                    type="number"
                    min="5"
                    max="1440"
                    className={styles.fieldInput}
                    value={sessionTimeoutMinutes}
                    onChange={(e) => setField('sessionTimeoutMinutes', Number(e.target.value))}
                  />
                </div>
              </div>
              {renderSaveFooter()}
            </form>
          )}

          {activeTab === 'data' && (
            <div>
              <h3 className={styles.panelTitle}>Database Entity Summary</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1rem' }}>
                Live record counts stored in PostgreSQL:
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '0.75rem' }}>
                <div style={{ padding: '0.85rem', borderRadius: 8, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Users</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{overview?.kpis.totalUsers ?? '—'}</div>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: 8, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Gyms</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{overview?.kpis.totalGyms ?? '—'}</div>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: 8, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Workouts</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{overview?.kpis.totalWorkouts ?? '—'}</div>
                </div>
                <div style={{ padding: '0.85rem', borderRadius: 8, background: '#F8FAFC', border: '1px solid #E2E8F0' }}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Global Exercises</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{overview?.kpis.totalExercises ?? '—'}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
