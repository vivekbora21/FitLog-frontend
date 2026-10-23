'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Download, CheckCircle, Eye, UserX } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, StatusBadge, Column, TableFilter, FilterOption } from '@/components/admin/AdminTable';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Button } from '@/components/ui/Button';
import { AdminUser } from '@/components/admin/adminTypes';
import { api } from '@/lib/api';
import adminStyles from '../admin.module.css';

export default function UserManagementPage() {
  const router = useRouter();
  const { users, updateUserStatus } = useAdmin();

  const [roleOptions, setRoleOptions] = useState<FilterOption[]>([
    { label: 'Super Admin', value: 'Super Admin' },
    { label: 'Gym Owner', value: 'Gym Owner' },
    { label: 'Trainer', value: 'Trainer' },
    { label: 'Member', value: 'Member' },
  ]);

  useEffect(() => {
    let isMounted = true;
    api.getAdminRoles()
      .then((roles) => {
        if (isMounted && Array.isArray(roles) && roles.length > 0) {
          setRoleOptions(roles.map((r) => ({ label: r.label, value: r.value })));
        }
      })
      .catch((err) => {
        console.warn('Could not query /api/admin/roles/, using fallback roles:', err);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    user: AdminUser | null;
    action: 'deactivate' | 'activate';
  }>({
    isOpen: false,
    user: null,
    action: 'deactivate',
  });

  const handleExportCSV = () => {
    const headers = ['Name', 'Email', 'Role', 'Gym', 'Premium', 'Status', 'Joined Date'];
    const rows = users.map((u) => [
      `"${u.name}"`,
      `"${u.email}"`,
      `"${u.role}"`,
      `"${u.gymName}"`,
      u.isPremium ? 'Active' : 'Inactive',
      u.status,
      `"${u.joinedDate || ''}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `fitlog_users_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmAction = () => {
    if (!confirmModal.user) return;
    const { user, action } = confirmModal;

    if (action === 'deactivate') {
      updateUserStatus(user.id, 'Inactive', 'Deactivated by Super Admin');
    } else {
      updateUserStatus(user.id, 'Active', 'Reactivated by Super Admin');
    }
  };

  const columns: Column<AdminUser>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (u) => (
        <div
          onClick={() => router.push(`/admin/users/${u.id}`)}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
          title={`View profile for ${u.name}`}
        >
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: '#0B2521',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.75rem',
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {u.name.charAt(0)}
          </div>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{u.name}</span>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (u) => (
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          {u.email}
        </span>
      ),
    },
    {
      key: 'role',
      header: 'Role',
      render: (u) => {
        if (u.role === 'Super Admin') {
          return (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.2rem 0.55rem',
                borderRadius: '9999px',
                fontSize: '0.75rem',
                fontWeight: 600,
                background: '#ECFDF5',
                color: '#047857',
                border: '1px solid #A7F3D0',
              }}
            >
              Super Admin
            </span>
          );
        }
        return (
          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
            {u.role}
          </span>
        );
      },
    },
    {
      key: 'gymName',
      header: 'Gym',
      render: (u) => (
        <span style={{ color: 'var(--text-primary)' }}>{u.gymName}</span>
      ),
    },
    {
      key: 'isPremium',
      header: 'Premium',
      render: (u) => (
        <span
          style={{
            display: 'inline-flex',
            padding: '0.2rem 0.55rem',
            borderRadius: '9999px',
            fontSize: '0.75rem',
            fontWeight: 600,
            background: u.isPremium ? '#ECFDF5' : '#F1F5F9',
            color: u.isPremium ? '#059669' : '#64748B',
            border: `1px solid ${u.isPremium ? '#A7F3D0' : '#CBD5E1'}`,
          }}
        >
          {u.isPremium ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (u) => <StatusBadge status={u.status} />,
    },
  ];

  const filters: TableFilter[] = [
    {
      id: 'role',
      placeholder: 'All roles',
      options: roleOptions,
      filterFn: (row: unknown, val: string) => {
        const u = row as AdminUser;
        const target = val.toLowerCase().trim();
        const roleStr = (u.role || '').toLowerCase().trim();
        const dbRoleStr = (u.dbRole || '').toLowerCase().trim();

        if (target === 'super admin' || target === 'super_admin') {
          return roleStr.includes('admin') || dbRoleStr === 'super_admin';
        }
        if (target === 'gym owner' || target === 'owner') {
          return roleStr.includes('owner') || dbRoleStr === 'owner';
        }
        if (target === 'trainer') {
          return roleStr.includes('trainer') || dbRoleStr === 'trainer';
        }
        if (target === 'member' || target === 'user') {
          return (
            roleStr.includes('member') ||
            roleStr.includes('user') ||
            dbRoleStr === 'member' ||
            dbRoleStr === 'user'
          );
        }
        return roleStr === target || dbRoleStr === target;
      },
    },
    {
      id: 'status',
      placeholder: 'All statuses',
      options: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' },
        { label: 'Suspended', value: 'Suspended' },
      ],
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Users</h1>
          <p className={adminStyles.pageSubtitle}>Search and manage platform users.</p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <Button
            variant="secondary"
            onClick={handleExportCSV}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Download size={16} />
            <span>Export</span>
          </Button>
        </div>
      </div>

      {/* Table */}
      <AdminTable<AdminUser>
        data={users}
        columns={columns}
        filters={filters}
        searchPlaceholder="Search users by name, email, or phone..."
        itemNoun="users"
        pageSize={8}
        rowActions={[
          {
            label: 'View Profile',
            icon: Eye,
            onClick: (u) => router.push(`/admin/users/${u.id}`),
          },
          {
            label: 'Deactivate Account',
            icon: UserX,
            danger: true,
            onClick: (u) =>
              setConfirmModal({
                isOpen: true,
                user: u,
                action: 'deactivate',
              }),
          },
          {
            label: 'Reactivate Account',
            icon: CheckCircle,
            onClick: (u) =>
              setConfirmModal({
                isOpen: true,
                user: u,
                action: 'activate',
              }),
          },
        ]}
      />

      {/* Confirm Deactivation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmAction}
        title={
          confirmModal.action === 'deactivate'
            ? 'Deactivate User Account'
            : 'Reactivate User Account'
        }
        description={
          confirmModal.action === 'deactivate' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              <div>
                Are you sure you want to deactivate{' '}
                <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  {confirmModal.user?.name}
                </strong>
                ?
              </div>
              {confirmModal.user?.email && (
                <div
                  style={{
                    fontSize: '0.8125rem',
                    color: 'var(--text-secondary)',
                    background: 'var(--bg-canvas, #F1F5F9)',
                    padding: '0.375rem 0.625rem',
                    borderRadius: '6px',
                    fontFamily: 'monospace',
                    wordBreak: 'break-all',
                    display: 'inline-block',
                    width: 'fit-content',
                    maxWidth: '100%',
                  }}
                >
                  {confirmModal.user?.email}
                </div>
              )}
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                They will lose access to FitLog workouts and records, and an audit entry will be generated.
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
              <div>
                Reactivate account for{' '}
                <strong style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                  {confirmModal.user?.name}
                </strong>
                ?
              </div>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                The user will be able to log in immediately.
              </div>
            </div>
          )
        }
        confirmLabel={
          confirmModal.action === 'deactivate' ? 'Deactivate Account' : 'Reactivate'
        }
        variant={confirmModal.action === 'deactivate' ? 'danger' : 'primary'}
      />
    </div>
  );
}
