'use client';

import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, Column, TableFilter } from '@/components/admin/AdminTable';
import { Modal } from '@/components/ui/Modal';
import { AdminAuditLog } from '@/components/admin/adminTypes';
import adminStyles from '../admin.module.css';

export default function AuditLogsPage() {
  const { auditLogs } = useAdmin();
  const [inspectingLog, setInspectingLog] = useState<AdminAuditLog | null>(null);

  const columns: Column<AdminAuditLog>[] = [
    {
      key: 'timestamp',
      header: 'Date & Time',
      render: (log) => (
        <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
          {log.timestamp}
        </span>
      ),
    },
    {
      key: 'adminName',
      header: 'Admin',
      render: (log) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: '#0B2521',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.6875rem',
              fontWeight: 700,
            }}
          >
            {log.adminName.charAt(0)}
          </div>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {log.adminName}
          </span>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      render: (log) => {
        const isDestructive =
          log.action.toLowerCase().includes('suspend') ||
          log.action.toLowerCase().includes('delete');
        return (
          <span
            style={{
              display: 'inline-flex',
              padding: '0.2rem 0.55rem',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              fontWeight: 600,
              background: isDestructive ? '#FFF1F2' : '#F1F5F9',
              color: isDestructive ? '#E11D48' : '#0F766E',
            }}
          >
            {log.action}
          </span>
        );
      },
    },
    {
      key: 'details',
      header: 'Details',
      render: (log) => (
        <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
          {log.details}
        </span>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      render: (log) => (
        <code
          style={{
            fontSize: '0.75rem',
            background: 'var(--bg-surface-elevated)',
            padding: '0.2rem 0.4rem',
            borderRadius: '4px',
            color: 'var(--text-muted)',
          }}
        >
          {log.ipAddress}
        </code>
      ),
    },
  ];

  const filters: TableFilter[] = [
    {
      id: 'action',
      placeholder: 'All actions',
      options: [
        { label: 'Suspend gym', value: 'Suspend gym' },
        { label: 'Update plan', value: 'Update plan' },
        { label: 'Reactivate user', value: 'Reactivate user' },
        { label: 'Update feature', value: 'Update feature' },
        { label: 'Add gym', value: 'Add gym' },
        { label: 'Delete content', value: 'Delete content' },
      ],
    },
    {
      id: 'adminName',
      placeholder: 'All admins',
      options: [
        { label: 'Admin User', value: 'Admin User' },
        { label: 'Super Admin', value: 'Super Admin' },
      ],
    },
    {
      id: 'dateRange',
      placeholder: 'Last 30 days',
      options: [
        { label: 'Last 7 days', value: '7d' },
        { label: 'Last 30 days', value: '30d' },
        { label: 'Last 90 days', value: '90d' },
      ],
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Audit Logs</h1>
          <p className={adminStyles.pageSubtitle}>
            Track administrative actions and system events.
          </p>
        </div>
      </div>

      {/* Table */}
      <AdminTable<AdminAuditLog>
        data={auditLogs}
        columns={columns}
        filters={filters}
        searchPlaceholder="Search logs..."
        itemNoun="logs"
        pageSize={6}
        rowActions={[
          {
            label: 'Inspect Event Payload',
            icon: Eye,
            onClick: (log) => setInspectingLog(log),
          },
        ]}
      />

      {/* Payload Modal */}
      {inspectingLog && (
        <Modal
          isOpen={true}
          onClose={() => setInspectingLog(null)}
          title="Audit Log Event Details"
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '0.5rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Event ID:</span>
              <code style={{ fontWeight: 600 }}>{inspectingLog.id}</code>

              <span style={{ color: 'var(--text-muted)' }}>Timestamp:</span>
              <span>{inspectingLog.timestamp}</span>

              <span style={{ color: 'var(--text-muted)' }}>Actor:</span>
              <span>{inspectingLog.adminName} ({inspectingLog.adminEmail})</span>

              <span style={{ color: 'var(--text-muted)' }}>Action:</span>
              <span style={{ fontWeight: 700, color: '#0F766E' }}>{inspectingLog.action}</span>

              <span style={{ color: 'var(--text-muted)' }}>Resource:</span>
              <span>{inspectingLog.resourceType || 'Entity'} ({inspectingLog.resourceId || 'N/A'})</span>

              <span style={{ color: 'var(--text-muted)' }}>Client IP:</span>
              <code>{inspectingLog.ipAddress}</code>
            </div>

            <div style={{ marginTop: '0.5rem' }}>
              <span style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
                Event Payload:
              </span>
              <pre
                style={{
                  background: '#0F172A',
                  color: '#F8FAFC',
                  padding: '1rem',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '0.75rem',
                  overflowX: 'auto',
                }}
              >
                {JSON.stringify(
                  {
                    action: inspectingLog.action,
                    details: inspectingLog.details,
                    resourceType: inspectingLog.resourceType,
                    resourceId: inspectingLog.resourceId,
                    ip: inspectingLog.ipAddress,
                    timestamp: inspectingLog.timestamp,
                    user_agent: 'FitLog-SuperAdmin-Web/1.0',
                  },
                  null,
                  2
                )}
              </pre>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
