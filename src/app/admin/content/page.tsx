'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Dumbbell, Trash2, Edit, Utensils } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import { AdminTable, StatusBadge, Column, TableFilter } from '@/components/admin/AdminTable';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import { AdminExerciseItem, AdminFoodItem } from '@/components/admin/adminTypes';
import adminStyles from '../admin.module.css';

export default function ContentManagementPage() {
  const {
    exercises,
    foods,
    muscleGroups,
    equipmentTypes,
    addExercise,
    updateExercise,
    deleteExercise,
    addFood,
    updateFood,
    deleteFood,
  } = useAdmin();

  const [activeTab, setActiveTab] = useState<'exercises' | 'meals'>('exercises');
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Exercise modal state
  const [isExFormOpen, setIsExFormOpen] = useState(false);
  const [editingExId, setEditingExId] = useState<string | null>(null);
  const [exName, setExName] = useState('');
  const [exMuscleId, setExMuscleId] = useState('');
  const [exEquipmentId, setExEquipmentId] = useState('');
  const [exInstructions, setExInstructions] = useState('');
  const [exMet, setExMet] = useState('');
  const [deleteExTarget, setDeleteExTarget] = useState<AdminExerciseItem | null>(null);

  // Food modal state
  const [isFoodFormOpen, setIsFoodFormOpen] = useState(false);
  const [editingFoodId, setEditingFoodId] = useState<string | null>(null);
  const [foodName, setFoodName] = useState('');
  const [foodServingLabel, setFoodServingLabel] = useState('100g');
  const [foodServingGrams, setFoodServingGrams] = useState('100');
  const [foodCalories, setFoodCalories] = useState('150');
  const [foodProtein, setFoodProtein] = useState('10');
  const [foodCarbs, setFoodCarbs] = useState('15');
  const [foodFat, setFoodFat] = useState('5');
  const [deleteFoodTarget, setDeleteFoodTarget] = useState<AdminFoodItem | null>(null);

  const openAddExerciseModal = () => {
    setActionError(null);
    setEditingExId(null);
    setExName('');
    setExMuscleId(muscleGroups[0]?.id || '');
    setExEquipmentId(equipmentTypes[0]?.id || '');
    setExInstructions('');
    setExMet('');
    setIsExFormOpen(true);
  };

  const openEditExerciseModal = (ex: AdminExerciseItem) => {
    setActionError(null);
    setEditingExId(ex.id);
    setExName(ex.name);
    setExMuscleId(ex.primaryMuscleId || muscleGroups.find((m) => m.name === ex.muscleGroup)?.id || '');
    setExEquipmentId(ex.equipmentId || equipmentTypes.find((eq) => eq.name === ex.equipment)?.id || '');
    setExInstructions(ex.instructions || '');
    setExMet(ex.metValue != null ? String(ex.metValue) : '');
    setIsExFormOpen(true);
  };

  const handleSubmitExercise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exName.trim()) return;
    setSaving(true);
    setActionError(null);
    try {
      const payload = {
        name: exName.trim(),
        primaryMuscleId: exMuscleId,
        equipmentId: exEquipmentId,
        instructions: exInstructions.trim(),
        metValue: exMet.trim() ? Number(exMet) : null,
      };
      if (editingExId) {
        await updateExercise(editingExId, payload);
      } else {
        await addExercise(payload);
      }
      setIsExFormOpen(false);
      setEditingExId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save exercise.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeleteExercise = async () => {
    if (!deleteExTarget) return;
    setActionError(null);
    try {
      await deleteExercise(deleteExTarget.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete exercise.');
    }
  };

  const openAddFoodModal = () => {
    setActionError(null);
    setEditingFoodId(null);
    setFoodName('');
    setFoodServingLabel('1 serving');
    setFoodServingGrams('100');
    setFoodCalories('200');
    setFoodProtein('15');
    setFoodCarbs('20');
    setFoodFat('6');
    setIsFoodFormOpen(true);
  };

  const openEditFoodModal = (f: AdminFoodItem) => {
    setActionError(null);
    setEditingFoodId(f.id);
    setFoodName(f.name);
    setFoodServingLabel(f.servingLabel);
    setFoodServingGrams(f.servingGrams != null ? String(f.servingGrams) : '');
    setFoodCalories(String(f.calories));
    setFoodProtein(String(f.proteinG));
    setFoodCarbs(String(f.carbsG));
    setFoodFat(String(f.fatG));
    setIsFoodFormOpen(true);
  };

  const handleSubmitFood = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName.trim()) return;
    setSaving(true);
    setActionError(null);
    try {
      const payload = {
        name: foodName.trim(),
        servingLabel: foodServingLabel.trim() || '1 serving',
        servingGrams: foodServingGrams.trim() ? Number(foodServingGrams) : null,
        calories: Number(foodCalories) || 0,
        proteinG: Number(foodProtein) || 0,
        carbsG: Number(foodCarbs) || 0,
        fatG: Number(foodFat) || 0,
      };
      if (editingFoodId) {
        await updateFood(editingFoodId, payload);
      } else {
        await addFood(payload);
      }
      setIsFoodFormOpen(false);
      setEditingFoodId(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to save food.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDeleteFood = async () => {
    if (!deleteFoodTarget) return;
    setActionError(null);
    try {
      await deleteFood(deleteFoodTarget.id);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete food.');
    }
  };

  const exerciseColumns: Column<AdminExerciseItem>[] = [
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
              flexShrink: 0,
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

  const foodColumns: Column<AdminFoodItem>[] = [
    {
      key: 'name',
      header: 'Food',
      render: (f) => (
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
              flexShrink: 0,
            }}
          >
            <Utensils size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{f.name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{f.servingLabel}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'calories',
      header: 'Calories',
      render: (f) => <span style={{ fontWeight: 600 }}>{f.calories} kcal</span>,
    },
    {
      key: 'proteinG',
      header: 'Protein',
      render: (f) => <span>{f.proteinG}g</span>,
    },
    {
      key: 'carbsG',
      header: 'Carbs',
      render: (f) => <span>{f.carbsG}g</span>,
    },
    {
      key: 'fatG',
      header: 'Fat',
      render: (f) => <span>{f.fatG}g</span>,
    },
  ];

  const exerciseFilters: TableFilter[] = useMemo(() => {
    const muscleOpts = Array.from(new Set(exercises.map((e) => e.muscleGroup)))
      .sort()
      .map((m) => ({ label: m, value: m }));
    const equipOpts = Array.from(new Set(exercises.map((e) => e.equipment)))
      .sort()
      .map((eq) => ({ label: eq, value: eq }));
    return [
      {
        id: 'category',
        placeholder: 'All categories',
        options: [
          { label: 'Strength', value: 'Strength' },
          { label: 'Cardio', value: 'Cardio' },
        ],
      },
      {
        id: 'muscleGroup',
        placeholder: 'All muscle groups',
        options: muscleOpts,
      },
      {
        id: 'equipment',
        placeholder: 'All equipment',
        options: equipOpts,
      },
    ];
  }, [exercises]);

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Content Management</h1>
          <p className={adminStyles.pageSubtitle}>
            Manage global exercise library and shared food catalog.
          </p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <Button
            variant="primary"
            onClick={activeTab === 'exercises' ? openAddExerciseModal : openAddFoodModal}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <Plus size={16} />
            <span>{activeTab === 'exercises' ? 'Add Exercise' : 'Add Food'}</span>
          </Button>
        </div>
      </div>

      {actionError && !isExFormOpen && !isFoodFormOpen && (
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

      {/* Tabs */}
      <div className={adminStyles.pageTabs}>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'exercises' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('exercises')}
        >
          Global Exercises ({exercises.length})
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'meals' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('meals')}
        >
          Global Food Catalog ({foods.length})
        </button>
      </div>

      {activeTab === 'exercises' && (
        <AdminTable<AdminExerciseItem>
          data={exercises}
          columns={exerciseColumns}
          filters={exerciseFilters}
          searchPlaceholder="Search global exercises..."
          itemNoun="exercises"
          pageSize={10}
          rowActions={[
            {
              label: 'Edit Exercise',
              icon: Edit,
              onClick: openEditExerciseModal,
            },
            {
              label: 'Delete Exercise',
              icon: Trash2,
              danger: true,
              onClick: (ex) => setDeleteExTarget(ex),
            },
          ]}
        />
      )}

      {activeTab === 'meals' && (
        <AdminTable<AdminFoodItem>
          data={foods}
          columns={foodColumns}
          searchPlaceholder="Search global foods..."
          itemNoun="foods"
          pageSize={10}
          rowActions={[
            {
              label: 'Edit Food',
              icon: Edit,
              onClick: openEditFoodModal,
            },
            {
              label: 'Delete Food',
              icon: Trash2,
              danger: true,
              onClick: (f) => setDeleteFoodTarget(f),
            },
          ]}
        />
      )}

      {/* Add/Edit Exercise Modal */}
      <Modal
        isOpen={isExFormOpen}
        onClose={() => setIsExFormOpen(false)}
        title={editingExId ? 'Edit Global Exercise' : 'Add Global Exercise'}
        size="md"
      >
        <form onSubmit={handleSubmitExercise} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {actionError && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '6px', background: '#FEF2F2', color: '#B91C1C', fontSize: '0.8125rem' }}>
              {actionError}
            </div>
          )}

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
                Primary Muscle Group *
              </label>
              <select
                value={exMuscleId}
                onChange={(e) => setExMuscleId(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  background: '#FFFFFF',
                }}
              >
                {muscleGroups.map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
                Equipment *
              </label>
              <select
                value={exEquipmentId}
                onChange={(e) => setExEquipmentId(e.target.value)}
                required
                style={{
                  width: '100%',
                  padding: '0.625rem 0.875rem',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                  background: '#FFFFFF',
                }}
              >
                {equipmentTypes.map((eq) => (
                  <option key={eq.id} value={eq.id}>{eq.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem', color: 'var(--text-secondary)' }}>
              MET Value (Optional)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              placeholder="e.g. 6.0"
              value={exMet}
              onChange={(e) => setExMet(e.target.value)}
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
              Instructions
            </label>
            <textarea
              rows={3}
              placeholder="Form cues and movement notes..."
              value={exInstructions}
              onChange={(e) => setExInstructions(e.target.value)}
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
            <Button variant="secondary" type="button" onClick={() => setIsExFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingExId ? 'Save Changes' : 'Save Exercise'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add/Edit Food Modal */}
      <Modal
        isOpen={isFoodFormOpen}
        onClose={() => setIsFoodFormOpen(false)}
        title={editingFoodId ? 'Edit Global Food' : 'Add Global Food'}
        size="md"
      >
        <form onSubmit={handleSubmitFood} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {actionError && (
            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '6px', background: '#FEF2F2', color: '#B91C1C', fontSize: '0.8125rem' }}>
              {actionError}
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>
              Food Name *
            </label>
            <input
              type="text"
              required
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Serving Label *
              </label>
              <input
                type="text"
                required
                value={foodServingLabel}
                onChange={(e) => setFoodServingLabel(e.target.value)}
                style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '0.35rem' }}>
                Serving Grams (Optional)
              </label>
              <input
                type="number"
                min="1"
                value={foodServingGrams}
                onChange={(e) => setFoodServingGrams(e.target.value)}
                style={{ width: '100%', padding: '0.625rem 0.875rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.3rem' }}>Calories</label>
              <input type="number" min="0" required value={foodCalories} onChange={(e) => setFoodCalories(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.3rem' }}>Protein (g)</label>
              <input type="number" step="0.1" min="0" required value={foodProtein} onChange={(e) => setFoodProtein(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.3rem' }}>Carbs (g)</label>
              <input type="number" step="0.1" min="0" required value={foodCarbs} onChange={(e) => setFoodCarbs(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.3rem' }}>Fat (g)</label>
              <input type="number" step="0.1" min="0" required value={foodFat} onChange={(e) => setFoodFat(e.target.value)} style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)' }} />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '1rem', borderTop: '1px solid var(--border-subtle)' }}>
            <Button variant="secondary" type="button" onClick={() => setIsFoodFormOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingFoodId ? 'Save Changes' : 'Save Food'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={deleteExTarget !== null}
        onClose={() => setDeleteExTarget(null)}
        onConfirm={handleConfirmDeleteExercise}
        title="Delete Global Exercise"
        description={`Are you sure you want to permanently delete "${deleteExTarget?.name}"?`}
        confirmLabel="Delete Exercise"
        variant="danger"
      />

      <ConfirmModal
        isOpen={deleteFoodTarget !== null}
        onClose={() => setDeleteFoodTarget(null)}
        onConfirm={handleConfirmDeleteFood}
        title="Delete Global Food"
        description={`Are you sure you want to permanently delete "${deleteFoodTarget?.name}"?`}
        confirmLabel="Delete Food"
        variant="danger"
      />
    </div>
  );
}
