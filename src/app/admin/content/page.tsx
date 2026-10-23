'use client';

import React, { useState } from 'react';
import { Plus, Dumbbell, Trash2, Edit, Utensils } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, StatusBadge, Column, TableFilter } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { AdminExerciseItem } from '@/components/admin/adminTypes';
import adminStyles from '../admin.module.css';

export default function ContentManagementPage() {
  const { exercises, addExercise, updateExercise, deleteExercise } = useAdmin();
  const [activeTab, setActiveTab] = useState<'exercises' | 'meals'>('exercises');

  // Add/Edit Exercise Modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [exName, setExName] = useState('');
  const [exCategory, setExCategory] = useState('Strength');
  const [exMuscle, setExMuscle] = useState('Chest');
  const [exEquipment, setExEquipment] = useState('Barbell');
  const [deleteTarget, setDeleteTarget] = useState<AdminExerciseItem | null>(null);

  const openAddModal = () => {
    setEditingId(null);
    setExName('');
    setExCategory('Strength');
    setExMuscle('Chest');
    setExEquipment('Barbell');
    setIsFormOpen(true);
  };

  const openEditModal = (ex: AdminExerciseItem) => {
    setEditingId(ex.id);
    setExName(ex.name);
    setExCategory(ex.category);
    setExMuscle(ex.muscleGroup);
    setExEquipment(ex.equipment);
    setIsFormOpen(true);
  };

  const handleSubmitExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!exName.trim()) return;

    if (editingId) {
      updateExercise(editingId, {
        name: exName.trim(),
        category: exCategory,
        muscleGroup: exMuscle,
        equipment: exEquipment,
      });
    } else {
      addExercise({
        name: exName.trim(),
        category: exCategory,
        muscleGroup: exMuscle,
        equipment: exEquipment,
        status: 'Active',
      });
    }

    setIsFormOpen(false);
    setEditingId(null);
    setExName('');
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    deleteExercise(deleteTarget.id);
  };

  const columns: Column<AdminExerciseItem>[] = [
    {
      key: 'name',
      header: 'Exercise',
      render: (ex) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '8px',
              background: '#F1F5F9',
              color: '#0F766E',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Dumbbell size={16} />
          </div>
          <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{ex.name}</span>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (ex) => <span style={{ color: 'var(--text-secondary)' }}>{ex.category}</span>,
    },
    {
      key: 'muscleGroup',
      header: 'Muscle Group',
      render: (ex) => <span style={{ color: 'var(--text-secondary)' }}>{ex.muscleGroup}</span>,
    },
    {
      key: 'equipment',
      header: 'Equipment',
      render: (ex) => <span style={{ color: 'var(--text-primary)' }}>{ex.equipment}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (ex) => <StatusBadge status={ex.status} />,
    },
  ];

  const filters: TableFilter[] = [
    {
      id: 'category',
      placeholder: 'All categories',
      options: [
        { label: 'Strength', value: 'Strength' },
        { label: 'Cardio', value: 'Cardio' },
        { label: 'Hypertrophy', value: 'Hypertrophy' },
      ],
    },
    {
      id: 'muscleGroup',
      placeholder: 'All muscle groups',
      options: [
        { label: 'Legs', value: 'Legs' },
        { label: 'Chest', value: 'Chest' },
        { label: 'Back', value: 'Back' },
        { label: 'Shoulders', value: 'Shoulders' },
        { label: 'Arms', value: 'Arms' },
      ],
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Content Management</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage exercise library and meal templates.
          </p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <Button
            variant="primary"
            onClick={openAddModal}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Plus size={16} />
            <span>Add Exercise</span>
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className={adminStyles.pageTabs}>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'exercises' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('exercises')}
        >
          Exercises
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'meals' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('meals')}
        >
          Meal Templates
        </button>
      </div>

      {activeTab === 'exercises' && (
        <AdminTable<AdminExerciseItem>
          data={exercises}
          columns={columns}
          filters={filters}
          searchPlaceholder="Search exercises..."
          itemNoun="exercises"
          pageSize={6}
          rowActions={[
            {
              label: 'Edit Exercise',
              icon: Edit,
              onClick: openEditModal,
            },
            {
              label: 'Delete Exercise',
              icon: Trash2,
              danger: true,
              onClick: (ex) => setDeleteTarget(ex),
            },
          ]}
        />
      )}

      {activeTab === 'meals' && (
        <div style={{ background: '#FFFFFF', padding: '2rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
          <Utensils size={36} color="var(--color-primary)" style={{ margin: '0 auto 1rem auto' }} />
          <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', fontWeight: 700 }}>
            Indian High-Protein Meal Templates
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            Curated meal databases including vegetarian, eggetarian, and non-veg nutritional frameworks.
          </p>
        </div>
      )}

      {/* Add/Edit Exercise Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        title={editingId ? 'Edit Exercise' : 'Add New Exercise'}
        size="md"
      >
        <form onSubmit={handleSubmitExercise} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
              Exercise Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Incline Dumbbell Press"
              value={exName}
              onChange={(e) => setExName(e.target.value)}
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
                Primary Muscle Group
              </label>
              <select
                value={exMuscle}
                onChange={(e) => setExMuscle(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  background: '#FFFFFF',
                }}
              >
                <option value="Chest">Chest</option>
                <option value="Back">Back</option>
                <option value="Legs">Legs</option>
                <option value="Shoulders">Shoulders</option>
                <option value="Arms">Arms</option>
                <option value="Core">Core</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                Equipment
              </label>
              <select
                value={exEquipment}
                onChange={(e) => setExEquipment(e.target.value)}
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  background: '#FFFFFF',
                }}
              >
                <option value="Barbell">Barbell</option>
                <option value="Dumbbell">Dumbbell</option>
                <option value="Cable">Cable</option>
                <option value="Machine">Machine</option>
                <option value="Bodyweight">Bodyweight</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsFormOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingId ? 'Save Changes' : 'Save Exercise'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Exercise"
        description={`Are you sure you want to permanently delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete Exercise"
        variant="danger"
      />
    </div>
  );
}
