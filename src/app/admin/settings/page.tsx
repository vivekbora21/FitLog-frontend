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
  const { settings, updateSettings } = useAdmin();
  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form states
  const [platformName, setPlatformName] = useState(settings.platformName);
  const [supportEmail, setSupportEmail] = useState(settings.supportEmail);
  const [currency, setCurrency] = useState(settings.defaultCurrency);
  const [timezone, setTimezone] = useState(settings.timezone);

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      platformName,
      supportEmail,
      defaultCurrency: currency,
      timezone,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Platform Settings</h1>
          <p className={adminStyles.pageSubtitle}>
            Configure platform-wide settings and preferences.
          </p>
        </div>
      </div>

      {/* 2-Column Settings Container (Mockup Screen 9) */}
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
            <span>Email & Notifications</span>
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
            <span>Data Management</span>
          </button>
        </div>

        {/* Right Form Content */}
        <div className={styles.contentPanel}>
          {activeTab === 'general' && (
            <form onSubmit={handleSaveGeneral}>
              <h3 className={styles.panelTitle}>General Settings</h3>

              <div className={styles.formGrid}>
                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Platform Name</label>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    value={platformName}
                    onChange={(e) => setPlatformName(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Support Email</label>
                  <input
                    type="email"
                    className={styles.fieldInput}
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    required
                  />
                </div>

                <div className={styles.fieldGroup}>
                  <label className={styles.fieldLabel}>Default Currency</label>
                  <select
                    className={styles.fieldSelect}
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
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
                    onChange={(e) => setTimezone(e.target.value)}
                  >
                    <option value="Asia/Kolkata (GMT+5:30)">
                      Asia/Kolkata (GMT+5:30)
                    </option>
                    <option value="UTC (GMT+0:00)">UTC (GMT+0:00)</option>
                    <option value="America/New_York (EST)">
                      America/New_York (EST)
                    </option>
                    <option value="Europe/London (GMT+1:00)">
                      Europe/London (GMT+1:00)
                    </option>
                  </select>
                </div>
              </div>

              <div className={styles.actionsRow}>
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
                    Settings saved successfully!
                  </span>
                )}
                <Button variant="primary" type="submit">
                  Save Changes
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'branding' && (
            <div>
              <h3 className={styles.panelTitle}>Brand & Appearance</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Configure white-label logo overlays, primary athletic emerald hex codes, and email header branding.
              </p>
            </div>
          )}

          {activeTab === 'email' && (
            <div>
              <h3 className={styles.panelTitle}>Email & Notification Relays</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Transactional email provider: Amazon SES / SendGrid configured via Django SMTP.
              </p>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div>
              <h3 className={styles.panelTitle}>Connected Payment Gateways</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Razorpay Webhook endpoint: <code style={{ background: '#F1F5F9', padding: '0.2rem 0.5rem', borderRadius: 4 }}>https://api.fitlog.app/api/webhooks/razorpay/</code>
              </p>
            </div>
          )}

          {activeTab === 'security' && (
            <div>
              <h3 className={styles.panelTitle}>Platform Security & MFA</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Multi-Factor Authentication enforced on all Super Admin and Gym Owner accounts. Session timeout configured to 60 minutes.
              </p>
            </div>
          )}

          {activeTab === 'data' && (
            <div>
              <h3 className={styles.panelTitle}>Database Backups & Retention</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Automated continuous PostgreSQL WAL archiving + nightly automated S3 snapshots.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
