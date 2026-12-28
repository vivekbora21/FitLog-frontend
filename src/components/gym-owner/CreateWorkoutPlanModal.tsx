'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { ExerciseModal } from '@/components/ExerciseModal';
import uiStyles from '@/components/ui/ui.module.css';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/authContext';
import { localDateKey } from '@/lib/date';
import { Exercise, GymMembership } from '@/lib/types';
import { useGymOwner } from './gymOwnerContext';
import { useGymOwnerToast } from './Toast';
import { WorkoutPlanExerciseDraft } from './gymOwnerTypes';

interface CreateWorkoutPlanModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated?: () => void;
}

const errorTextStyle: React.CSSProperties = { color: '#E11D48', fontSize: '0.75rem' };

function emptyForm() {
  return {
    name: '',
    description: '',
    clientUserId: '',
    trainerUserId: '',
    scheduledDate: localDateKey(),
  };
}

export const CreateWorkoutPlanModal: React.FC<CreateWorkoutPlanModalProps> = ({ isOpen, onClose, onCreated }) => {
  const { user } = useAuth();
  const { gymProfile } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const ownerMembership = useMemo(
    () => user?.memberships?.find((m) => m.role === 'OWNER' && m.status === 'ACTIVE'),
    [user],
  );
  const gymId = gymProfile?.id ?? ownerMembership?.gym_id ?? null;

  const [roster, setRoster] = useState<GymMembership[]>([]);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [exercisePickerOpen, setExercisePickerOpen] = useState(false);

  const [form, setForm] = useState(emptyForm());
  const [exercises, setExercises] = useState<WorkoutPlanExerciseDraft[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen || !gymId) return;
    let cancelled = false;
    Promise.resolve()
      .then(() => {
        if (!cancelled) setLoadingRoster(true);
        return api.getMembers(gymId);
      })
      .then((data) => {
        if (!cancelled) setRoster(data.results || []);
      })
      .catch(() => {
        if (!cancelled) setRoster([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingRoster(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, gymId]);

  const memberOptions = useMemo(
    () => roster.filter((m) => m.role === 'MEMBER' && m.status === 'ACTIVE'),
    [roster],
  );
  const trainerOptions = useMemo(
    () => roster.filter((m) => m.role === 'TRAINER' && m.status === 'ACTIVE'),
    [roster],
  );

  const resetForm = () => {
    setForm(emptyForm());
    setExercises([]);
    setErrors({});
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleAddExercise = (ex: Exercise) => {
    setExercises((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        primaryMuscle: ex.primary_muscle_name,
        targetSets: 3,
        targetReps: '8-12',
        restSeconds: 90,
      },
    ]);
  };

  const updateExercise = (idx: number, updates: Partial<WorkoutPlanExerciseDraft>) => {
    setExercises((prev) => prev.map((row, i) => (i === idx ? { ...row, ...updates } : row)));
  };

  const removeExercise = (idx: number) => {
    setExercises((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!gymId) nextErrors.gym = 'No active gym ownership found for your account.';
    if (!form.name.trim()) nextErrors.name = 'Plan name is required';
    if (!form.clientUserId) nextErrors.client = 'Select a member to assign this plan to';
    if (!form.scheduledDate) nextErrors.scheduledDate = 'Pick a start date';
    if (exercises.length === 0) nextErrors.exercises = 'Add at least one exercise';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      await api.createWorkoutPlan({
        gym: gymId as string,
        trainer: form.trainerUserId || undefined,
        client: form.clientUserId,
        name: form.name.trim(),
        description: form.description.trim(),
        scheduled_date: form.scheduledDate,
        exercises: exercises.map((row) => ({
          exercise: row.exerciseId,
          target_sets: row.targetSets,
          target_reps: row.targetReps,
          rest_seconds: row.restSeconds,
        })),
      });
      showToast(`${form.name.trim()} was created and assigned`);
      onCreated?.();
      handleClose();
    } catch (err: any) {
      setErrors({ submit: err?.message || 'Failed to create workout plan. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={handleClose} title="Create Workout Plan" size="md">
        <form onSubmit={handleSubmit}>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Plan Name</label>
            <input
              className={uiStyles.input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Strength Foundations - Phase 1"
            />
            {errors.name && <span style={errorTextStyle}>{errors.name}</span>}
          </div>

          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Description (optional)</label>
            <textarea
              className={uiStyles.input}
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Focus areas, tempo cues, recommended split day..."
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div className={`${uiStyles.inputGroup} ${uiStyles.inputGroupFlex}`}>
              <label className={uiStyles.label}>Assign to Member</label>
              <select
                className={uiStyles.select}
                value={form.clientUserId}
                onChange={(e) => setForm({ ...form, clientUserId: e.target.value })}
                disabled={loadingRoster}
              >
                <option value="">{loadingRoster ? 'Loading members...' : 'Select a member'}</option>
                {memberOptions.map((m) => (
                  <option key={m.id} value={String(m.user?.id ?? '')}>
                    {m.user?.full_name || m.user?.email}
                  </option>
                ))}
              </select>
              {errors.client && <span style={errorTextStyle}>{errors.client}</span>}
            </div>

            <div className={`${uiStyles.inputGroup} ${uiStyles.inputGroupFlex}`}>
              <label className={uiStyles.label}>Trainer of Record</label>
              <select
                className={uiStyles.select}
                value={form.trainerUserId}
                onChange={(e) => setForm({ ...form, trainerUserId: e.target.value })}
              >
                <option value="">Myself ({user?.full_name || 'Owner'})</option>
                {trainerOptions.map((m) => (
                  <option key={m.id} value={String(m.user?.id ?? '')}>
                    {m.user?.full_name || m.user?.email}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Start Date</label>
            <input
              type="date"
              className={uiStyles.input}
              value={form.scheduledDate}
              onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
            />
            {errors.scheduledDate && <span style={errorTextStyle}>{errors.scheduledDate}</span>}
          </div>

          <div className={uiStyles.inputGroup}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className={uiStyles.label}>Exercises ({exercises.length})</label>
              <Button type="button" size="sm" variant="secondary" onClick={() => setExercisePickerOpen(true)}>
                <Plus size={14} />
                Add Movement
              </Button>
            </div>
            {errors.exercises && <span style={errorTextStyle}>{errors.exercises}</span>}

            {exercises.length === 0 ? (
              <div
                style={{
                  marginTop: '0.5rem',
                  padding: '1rem',
                  textAlign: 'center',
                  color: 'var(--text-muted)',
                  fontSize: '0.8125rem',
                  border: '1px dashed var(--border-subtle)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                No exercises added yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
                {exercises.map((row, idx) => (
                  <div
                    key={`${row.exerciseId}-${idx}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid var(--border-subtle)',
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {row.exerciseName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{row.primaryMuscle}</div>
                    </div>
                    <input
                      type="number"
                      min={1}
                      value={row.targetSets}
                      onChange={(e) => updateExercise(idx, { targetSets: Math.max(1, parseInt(e.target.value, 10) || 1) })}
                      className={uiStyles.input}
                      style={{ width: 56, padding: '0.375rem 0.5rem' }}
                      title="Target sets"
                    />
                    <input
                      type="text"
                      value={row.targetReps}
                      onChange={(e) => updateExercise(idx, { targetReps: e.target.value })}
                      className={uiStyles.input}
                      style={{ width: 64, padding: '0.375rem 0.5rem' }}
                      title="Target reps"
                    />
                    <button
                      type="button"
                      onClick={() => removeExercise(idx)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--color-rose)', cursor: 'pointer', display: 'flex', padding: '0.25rem' }}
                      aria-label="Remove exercise"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {errors.gym && <div style={{ ...errorTextStyle, marginBottom: '0.75rem' }}>{errors.gym}</div>}
          {errors.submit && <div style={{ ...errorTextStyle, marginBottom: '0.75rem' }}>{errors.submit}</div>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem' }}>
            <Button type="button" variant="secondary" onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving}>{saving ? 'Creating...' : 'Create Plan'}</Button>
          </div>
        </form>
      </Modal>

      <ExerciseModal
        isOpen={exercisePickerOpen}
        onClose={() => setExercisePickerOpen(false)}
        onSelectExercise={handleAddExercise}
      />
    </>
  );
};
