'use client';

import React from 'react';
import { AlertTriangle, Clock, KeyRound } from 'lucide-react';
import type { AdminUserDetail } from '@/components/admin/adminTypes';
import { Button } from '@/components/ui/Button';
import styles from '@/app/admin/users/[id]/profile.module.css';

interface UserSecurityTabProps {
  lastActive: string;
  security: AdminUserDetail['security'];
  isActiveAccount: boolean;
  busy?: boolean;
  onSendPasswordReset: () => void;
  onRevokeSessions: () => void;
}

export function UserSecurityTab({
  lastActive,
  security,
  isActiveAccount,
  busy = false,
  onSendPasswordReset,
  onRevokeSessions,
}: UserSecurityTabProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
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
              disabled={busy || !isActiveAccount}
              onClick={onSendPasswordReset}
            >
              Send Password Reset
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={busy || security.activeSessions === 0}
              onClick={onRevokeSessions}
            >
              Revoke Sessions
            </Button>
          </div>
        </div>

        <div className={styles.dataList}>
          <div className={styles.dataRow}>
            <span className={styles.dataLabelWrap}>Two-Factor Authentication</span>
            <span className={styles.badgeSmallGray}>
              {security.twoFactorEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
          <div className={styles.dataRow}>
            <span className={styles.dataLabelWrap}>Password / Profile Last Updated</span>
            <span className={styles.dataValue}>{security.passwordUpdated}</span>
          </div>
          <div className={styles.dataRow}>
            <span className={styles.dataLabelWrap}>Active Sessions</span>
            <span className={styles.dataValue}>
              {security.activeSessions} {security.activeSessions === 1 ? 'active session' : 'active sessions'}
            </span>
          </div>
          <div className={styles.dataRow}>
            <span className={styles.dataLabelWrap}>Last Known Activity</span>
            <span className={styles.dataValue}>{lastActive}</span>
          </div>
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardTitleWrap}>
            <Clock size={18} className={styles.cardTitleIcon} />
            <span>Sign-in Activity &amp; Security Events</span>
          </div>
        </div>

        {security.restrictedNotice ? (
          <div className={styles.restrictedBanner}>
            <AlertTriangle size={16} />
            <span>{security.restrictedNotice}</span>
          </div>
        ) : null}

        {security.signInLogs.length === 0 ? (
          <div style={{ padding: '2rem 1rem', textAlign: 'center', color: '#64748B', fontSize: '0.875rem' }}>
            No authentication tokens or sign-in logs recorded for this user yet.
          </div>
        ) : (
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
                {security.signInLogs.map((log) => (
                  <tr key={log.id}>
                    <td style={{ color: '#64748B', fontSize: '0.8125rem' }}>{log.timestamp}</td>
                    <td style={{ fontWeight: 600 }}>{log.event}</td>
                    <td style={{ color: '#475569', fontSize: '0.8125rem' }}>{log.device}</td>
                    <td>
                      <code
                        style={{
                          fontSize: '0.75rem',
                          background: '#F1F5F9',
                          padding: '0.15rem 0.4rem',
                          borderRadius: '4px',
                        }}
                      >
                        {log.ipAddress || '—'}
                      </code>
                    </td>
                    <td style={{ color: '#64748B' }}>{log.location || '—'}</td>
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
        )}
      </div>
    </div>
  );
}
