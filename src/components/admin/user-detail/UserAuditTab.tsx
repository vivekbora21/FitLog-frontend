'use client';

import React from 'react';
import type { AdminUserDetail } from '@/components/admin/adminTypes';
import styles from '@/app/admin/users/[id]/profile.module.css';

interface UserAuditTabProps {
  userName: string;
  auditFilter: string;
  onChangeFilter: (value: string) => void;
  logs: AdminUserDetail['auditHistory'];
}

export function UserAuditTab({
  userName,
  auditFilter,
  onChangeFilter,
  logs,
}: UserAuditTabProps) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div>
          <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
            Audit History
          </h3>
          <p style={{ fontSize: '0.8125rem', color: '#64748B', margin: '0.2rem 0 0 0' }}>
            Administrative actions and security events relating specifically to {userName}.
          </p>
        </div>

        <div>
          <select
            value={auditFilter}
            onChange={(e) => onChangeFilter(e.target.value)}
            style={{
              padding: '0.45rem 0.75rem',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
              fontSize: '0.8125rem',
              fontWeight: 500,
              color: '#334155',
              background: '#FFFFFF',
            }}
          >
            <option value="ALL">All Actions</option>
            <option value="STATUS">Account Status</option>
            <option value="ROLE">Role &amp; Profile</option>
            <option value="MEMBERSHIP">Gym Memberships</option>
            <option value="SUBSCRIPTION">Subscriptions</option>
          </select>
        </div>
      </div>

      <div className={styles.tabTableWrap}>
        <table className={styles.tabTable}>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action</th>
              <th>Admin Actor</th>
              <th>Details / Reason</th>
              <th>IP Address</th>
            </tr>
          </thead>
          <tbody>
            {logs.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', color: '#64748B', padding: '1.75rem 1rem' }}>
                  No audit events recorded for this user matching the selected filter.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <tr key={log.id}>
                  <td style={{ color: '#64748B', fontSize: '0.8125rem', whiteSpace: 'nowrap' }}>
                    {log.timestamp}
                  </td>
                  <td style={{ fontWeight: 600 }}>{log.action}</td>
                  <td>
                    <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: '#0F172A' }}>
                      {log.adminName}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#64748B' }}>{log.adminEmail}</div>
                  </td>
                  <td style={{ color: '#334155', fontSize: '0.8125rem' }}>{log.details}</td>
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
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
