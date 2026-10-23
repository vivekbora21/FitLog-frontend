'use client';

import React, { useState } from 'react';
import { Plus, ShieldAlert, CheckCircle, Trash2, Eye } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, StatusBadge, Column, TableFilter } from '@/components/admin/AdminTable';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { AdminGym, PlanTierName } from '@/components/admin/adminTypes';
import adminStyles from '../admin.module.css';

export default function GymManagementPage() {
  const { gyms, addGym, updateGymStatus, deleteGym } = useAdmin();

  // Add Gym Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newGymName, setNewGymName] = useState('');
  const [newGymCity, setNewGymCity] = useState('');
  const [newGymOwner, setNewGymOwner] = useState('');
  const [newGymPlan, setNewGymPlan] = useState<PlanTierName>('Growth');
  const [newGymAddress, setNewGymAddress] = useState('');
  const [newGymPhone, setNewGymPhone] = useState('');

  // Confirmation Modal state for destructive actions
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    gym: AdminGym | null;
    action: 'suspend' | 'activate' | 'delete';
  }>({
    isOpen: false,
    gym: null,
    action: 'suspend',
  });

  const handleCreateGym = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGymName.trim() || !newGymOwner.trim()) return;

    const amounts: Record<PlanTierName, number> = {
      Starter: 0,
      Growth: 2999,
      Pro: 5999,
    };

    addGym({
      name: newGymName.trim(),
      city: newGymCity.trim() || 'Mumbai',
      ownerName: newGymOwner.trim(),
      plan: newGymPlan,
      status: 'Active',
      nextRenewal: 'Dec 15, 2024',
      amountMonthly: amounts[newGymPlan],
      address: newGymAddress,
      phone: newGymPhone,
    });

    setIsAddModalOpen(false);
    setNewGymName('');
    setNewGymCity('');
    setNewGymOwner('');
    setNewGymAddress('');
    setNewGymPhone('');
  };

  const handleConfirmAction = () => {
    if (!confirmModal.gym) return;
    const { gym, action } = confirmModal;

    if (action === 'suspend') {
      updateGymStatus(gym.id, 'Suspended', 'Suspended by Super Admin');
    } else if (action === 'activate') {
      updateGymStatus(gym.id, 'Active', 'Reactivated by Super Admin');
    } else if (action === 'delete') {
      deleteGym(gym.id);
    }
  };

  const columns: Column<AdminGym>[] = [
    {
      key: 'name',
      header: 'Name',
      render: (gym) => (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{gym.name}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{gym.city}</span>
        </div>
      ),
    },
    {
      key: 'ownerName',
      header: 'Owner',
      render: (gym) => (
        <span style={{ color: 'var(--text-secondary)' }}>{gym.ownerName}</span>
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
    {
      id: 'city',
      placeholder: 'All cities',
      options: [
        { label: 'Mumbai', value: 'Mumbai' },
        { label: 'Bangalore', value: 'Bangalore' },
        { label: 'Delhi', value: 'Delhi' },
        { label: 'Pune', value: 'Pune' },
        { label: 'Hyderabad', value: 'Hyderabad' },
        { label: 'Chennai', value: 'Chennai' },
      ],
    },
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
            onClick={() => setIsAddModalOpen(true)}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Plus size={16} />
            <span>Add Gym</span>
          </Button>
        </div>
      </div>

      {/* Reusable Admin Table */}
      <AdminTable<AdminGym>
        data={gyms}
        columns={columns}
        filters={filters}
        searchPlaceholder="Search gyms..."
        itemNoun="gyms"
        pageSize={6}
        rowActions={[
          {
            label: 'View Details',
            icon: Eye,
            onClick: () => alert('A detailed gym profile page is not available yet.'),
          },
          {
            label: 'Suspend Gym',
            icon: ShieldAlert,
            danger: true,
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

      {/* Add Gym Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New Gym"
        size="md"
      >
        <form onSubmit={handleCreateGym} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
                <option value="Starter">Starter (Free)</option>
                <option value="Growth">Growth (₹2,999/mo)</option>
                <option value="Pro">Pro (₹5,999/mo)</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
              Primary Owner Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Rahul Sharma"
              value={newGymOwner}
              onChange={(e) => setNewGymOwner(e.target.value)}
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
            <Button variant="secondary" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Register Gym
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
            ? `Are you sure you want to suspend "${confirmModal.gym?.name}"? All branch access and trainer accounts for this gym will be paused immediately, and this action will be logged in the audit trail.`
            : confirmModal.action === 'activate'
            ? `Reactivate "${confirmModal.gym?.name}"? Members and trainers will immediately regain portal access.`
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
