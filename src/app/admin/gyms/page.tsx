'use client';

import React, { useMemo, useState } from 'react';
import { Plus, ShieldAlert, CheckCircle, Trash2, Eye } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, StatusBadge, Column, TableFilter } from '@/components/admin/AdminTable';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { AdminGym, PlanTierName } from '@/components/admin/adminTypes';
import adminStyles from '../admin.module.css';

export default function GymManagementPage() {
  const { gyms, plans, addGym, updateGymStatus, deleteGym } = useAdmin();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newGymName, setNewGymName] = useState('');
  const [newGymCity, setNewGymCity] = useState('');
  const [newGymOwnerEmail, setNewGymOwnerEmail] = useState('');
  const [newGymPlan, setNewGymPlan] = useState<PlanTierName>('Growth');
  const [newGymAddress, setNewGymAddress] = useState('');
  const [newGymPhone, setNewGymPhone] = useState('');
  const [newGymEmail, setNewGymEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const [detailGym, setDetailGym] = useState<AdminGym | null>(null);

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    gym: AdminGym | null;
    action: 'suspend' | 'activate' | 'delete';
  }>({
    isOpen: false,
    gym: null,
    action: 'suspend',
  });

  const handleCreateGym = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGymName.trim()) return;

    setSubmitting(true);
    setActionError(null);
    try {
      await addGym({
        name: newGymName.trim(),
        city: newGymCity.trim(),
        ownerEmail: newGymOwnerEmail.trim() || undefined,
        plan: newGymPlan,
        address: newGymAddress.trim(),
        phone: newGymPhone.trim(),
        email: newGymEmail.trim(),
      });
      setIsAddModalOpen(false);
      setNewGymName('');
      setNewGymCity('');
      setNewGymOwnerEmail('');
      setNewGymAddress('');
      setNewGymPhone('');
      setNewGymEmail('');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to register gym.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!confirmModal.gym) return;
    const { gym, action } = confirmModal;
    setActionError(null);
    try {
      if (action === 'suspend') {
        await updateGymStatus(gym.id, 'Suspended', 'Suspended by Super Admin');
      } else if (action === 'activate') {
        await updateGymStatus(gym.id, 'Active', 'Reactivated by Super Admin');
      } else if (action === 'delete') {
        await deleteGym(gym.id);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Action failed.');
    }
  };

  const cityOptions = useMemo(() => {
    const cities = Array.from(new Set(gyms.map((g) => g.city).filter((c) => c && c !== '—'))).sort();
    return cities.map((c) => ({ label: c, value: c }));
  }, [gyms]);

  const columns: Column<AdminGym>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (gym) => (
        <div
          onClick={() => setDetailGym(gym)}
          style={{ display: 'flex', flexDirection: 'column', cursor: 'pointer' }}
        >
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{gym.name}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{gym.city}</span>
        </div>
      ),
    },
    {
      key: 'ownerName',
      header: 'Owner',
      render: (gym) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{gym.ownerName}</span>
          {gym.ownerEmail && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{gym.ownerEmail}</span>
          )}
        </div>
      ),
    },
    {
      key: 'plan',
      header: 'Plan',
      render: (gym) => (
        <span
          style={{
            fontWeight: 600,
            color: gym.plan === 'Pro' ? '#7C3AED' : gym.plan === 'Growth' ? '#0F766E' : 'var(--text-secondary)',
          }}
        >
          {gym.plan}
        </span>
      ),
    },
    {
      key: 'membersCount',
      header: 'Members',
      align: 'center',
      render: (gym) => <span>{gym.membersCount}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (gym) => <StatusBadge status={gym.status} />,
    },
    {
      key: 'nextRenewal',
      header: 'Next renewal',
      render: (gym) => (
        <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
          {gym.nextRenewal}
        </span>
      ),
    },
  ];

  const filters: TableFilter[] = [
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
    {
      id: 'plan',
      placeholder: 'All plans',
      options: [
        { label: 'Starter', value: 'Starter' },
        { label: 'Growth', value: 'Growth' },
        { label: 'Pro', value: 'Pro' },
      ],
    },
    ...(cityOptions.length > 0
      ? [
          {
            id: 'city',
            placeholder: 'All cities',
            options: cityOptions,
          },
        ]
      : []),
  ];

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Gyms</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage gym accounts, subscriptions, and access.
          </p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <Button
            variant="primary"
            onClick={() => {
              setActionError(null);
              setIsAddModalOpen(true);
            }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Plus size={16} />
            <span>Add Gym</span>
          </Button>
        </div>
      </div>

      {actionError && !isAddModalOpen && (
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
            fontSize: '0.875rem',
          }}
        >
          {actionError}
        </div>
      )}

      {/* Reusable Admin Table */}
      <AdminTable<AdminGym>
        data={gyms}
        columns={columns}
        filters={filters}
        searchPlaceholder="Search gyms by name, city, or owner..."
        itemNoun="gyms"
        pageSize={8}
        rowActions={[
          {
            label: 'View Details',
            icon: Eye,
            onClick: (gym) => setDetailGym(gym),
          },
          {
            label: 'Suspend Gym',
            icon: ShieldAlert,
            danger: true,
            isVisible: (gym) => gym.status !== 'Suspended',
            onClick: (gym) =>
              setConfirmModal({
                isOpen: true,
                gym,
                action: 'suspend',
              }),
          },
          {
            label: 'Reactivate Gym',
            icon: CheckCircle,
            isVisible: (gym) => gym.status === 'Suspended',
            onClick: (gym) =>
              setConfirmModal({
                isOpen: true,
                gym,
                action: 'activate',
              }),
          },
          {
            label: 'Delete Gym',
            icon: Trash2,
            danger: true,
            onClick: (gym) =>
              setConfirmModal({
                isOpen: true,
                gym,
                action: 'delete',
              }),
          },
        ]}
      />

      {/* Gym Detail Modal */}
      {detailGym && (
        <Modal
          isOpen={true}
          onClose={() => setDetailGym(null)}
          title={detailGym.name}
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontSize: '0.875rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '140px 1fr', gap: '0.6rem' }}>
              <span style={{ color: 'var(--text-muted)' }}>Status:</span>
              <div><StatusBadge status={detailGym.status} /></div>

              <span style={{ color: 'var(--text-muted)' }}>Plan Tier:</span>
              <span style={{ fontWeight: 600 }}>{detailGym.plan} (₹{detailGym.amountMonthly.toLocaleString('en-IN')}/mo)</span>

              <span style={{ color: 'var(--text-muted)' }}>Owner:</span>
              <span>{detailGym.ownerName}{detailGym.ownerEmail ? ` (${detailGym.ownerEmail})` : ''}</span>

              <span style={{ color: 'var(--text-muted)' }}>Location:</span>
              <span>{[detailGym.address, detailGym.city].filter(Boolean).join(', ') || '—'}</span>

              <span style={{ color: 'var(--text-muted)' }}>Contact:</span>
              <span>{[detailGym.phone, detailGym.email].filter(Boolean).join(' • ') || '—'}</span>

              <span style={{ color: 'var(--text-muted)' }}>Active Members:</span>
              <span>{detailGym.membersCount} ({detailGym.trainersCount ?? 0} trainers)</span>

              <span style={{ color: 'var(--text-muted)' }}>Next Renewal:</span>
              <span>{detailGym.nextRenewal}</span>

              <span style={{ color: 'var(--text-muted)' }}>Created:</span>
              <span>{detailGym.createdAt || '—'}</span>
            </div>

            {detailGym.branches && detailGym.branches.length > 0 && (
              <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.75rem' }}>
                <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                  Branches ({detailGym.branches.length})
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  {detailGym.branches.map((b) => (
                    <div
                      key={b.id}
                      style={{
                        padding: '0.5rem 0.75rem',
                        borderRadius: '6px',
                        background: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>
                        <strong>{b.name}</strong> {b.isMain ? '(Main)' : ''}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        {b.city || b.address || '—'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Add Gym Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Gym"
        size="md"
      >
        <form onSubmit={handleCreateGym} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {actionError && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '6px', background: '#FEF2F2', color: '#B91C1C', fontSize: '0.8125rem' }}>
              {actionError}
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
              Gym Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Iron Forge Fitness"
              value={newGymName}
              onChange={(e) => setNewGymName(e.target.value)}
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
                City *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Mumbai"
                value={newGymCity}
                onChange={(e) => setNewGymCity(e.target.value)}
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
                Subscription Plan
              </label>
              <select
                value={newGymPlan}
                onChange={(e) => setNewGymPlan(e.target.value as PlanTierName)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  outline: 'none',
                  background: '#FFFFFF',
                }}
              >
                {(plans.length > 0
                  ? plans
                  : [
                      { id: 's', name: 'Starter', priceMonthly: 0 },
                      { id: 'g', name: 'Growth', priceMonthly: 2999 },
                      { id: 'p', name: 'Pro', priceMonthly: 5999 },
                    ]
                ).map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} ({p.priceMonthly === 0 ? 'Free' : `₹${p.priceMonthly.toLocaleString('en-IN')}/mo`})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                Owner Email (Optional)
              </label>
              <input
                type="email"
                placeholder="existing.owner@example.com"
                value={newGymOwnerEmail}
                onChange={(e) => setNewGymOwnerEmail(e.target.value)}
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
                Gym Contact Email
              </label>
              <input
                type="email"
                placeholder="contact@gym.com"
                value={newGymEmail}
                onChange={(e) => setNewGymEmail(e.target.value)}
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
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="+91 98000 00000"
                value={newGymPhone}
                onChange={(e) => setNewGymPhone(e.target.value)}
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
                Address
              </label>
              <input
                type="text"
                placeholder="Area, Street"
                value={newGymAddress}
                onChange={(e) => setNewGymAddress(e.target.value)}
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
            <Button variant="secondary" type="button" onClick={() => setIsAddModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? 'Registering...' : 'Register Gym'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Modal for Suspensions / Deletions */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmAction}
        title={
          confirmModal.action === 'suspend'
            ? 'Suspend Gym Account'
            : confirmModal.action === 'activate'
            ? 'Reactivate Gym'
            : 'Delete Gym'
        }
        description={
          confirmModal.action === 'suspend'
            ? `Are you sure you want to suspend "${confirmModal.gym?.name}"? This action will be logged in the audit trail.`
            : confirmModal.action === 'activate'
            ? `Reactivate "${confirmModal.gym?.name}"?`
            : `Are you sure you want to permanently delete "${confirmModal.gym?.name}"? This action cannot be undone.`
        }
        confirmLabel={
          confirmModal.action === 'suspend'
            ? 'Suspend Gym'
            : confirmModal.action === 'activate'
            ? 'Reactivate'
            : 'Delete Permanently'
        }
        variant={confirmModal.action === 'activate' ? 'primary' : 'danger'}
      />
    </div>
  );
}
