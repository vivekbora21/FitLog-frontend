'use client';

import React, { useEffect, useState } from 'react';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { ExerciseModal } from './ExerciseModal';
import { Exercise } from '@/lib/types';
import { api } from '@/lib/api';
import styles from './EditDayModal.module.css';

export interface EditableExercise {
  exercise_id: string;
  exercise_name: string;
  primary_muscle?: string;
  target_sets: number;
  target_reps: string;
  rest_seconds: number;
  target_rpe?: number | null;
  suggested_weight_kg?: number | null;
  focus?: string;
  notes?: string;
}

interface EditDayModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayNumber: number;
  dayLabel?: string;
  initialExercises: EditableExercise[];
  onSaved: () => void;
}

export const EditDayModal: React.FC<EditDayModalProps> = ({
  isOpen,
  onClose,
  dayNumber,
  dayLabel,
  initialExercises,
  onSaved,
}) => {
  const [rows, setRows] = useState<EditableExercise[]>([]);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setRows(initialExercises.map((ex) => ({ ...ex })));
      setError(null);
    });
    return () => {
      active = false;
    };
    // Only reseed from the day's current exercises when the modal is (re)opened,
    // so in-progress edits aren't wiped by unrelated parent re-renders.
  }, [isOpen]);

  const updateRow = (idx: number, patch: Partial<EditableExercise>) => {
    setRows((prev) => prev.map((row, i) => (i === idx ? { ...row, ...patch } : row)));
  };

  const removeRow = (idx: number) => {
    setRows((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveRow = (idx: number, direction: -1 | 1) => {
    setRows((prev) => {
      const next = [...prev];
      const target = idx + direction;
      if (target < 0 || target >= next.length) return prev;
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleAddExercise = (ex: Exercise) => {
    setRows((prev) => [
      ...prev,
      {
        exercise_id: ex.id,
        exercise_name: ex.name,
        primary_muscle: ex.primary_muscle_name,
        target_sets: 3,
        target_reps: '8-12',
        rest_seconds: 90,
        target_rpe: null,
        suggested_weight_kg: null,
        focus: '',
        notes: '',
      },
    ]);
  };

  const handleSave = async () => {
    if (rows.length === 0) {
      setError('Add at least one exercise, or delete the plan instead of leaving the day empty.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.editProgramDay({
        day_number: dayNumber,
        exercises: rows.map((row) => ({
          exercise_id: row.exercise_id,
          target_sets: Number(row.target_sets) || 1,
          target_reps: row.target_reps || '8-12',
          rest_seconds: Number(row.rest_seconds) || 0,
          target_rpe: row.target_rpe === null || row.target_rpe === undefined || (row.target_rpe as any) === '' ? null : Number(row.target_rpe),
          suggested_weight_kg:
            row.suggested_weight_kg === null || row.suggested_weight_kg === undefined || (row.suggested_weight_kg as any) === ''
              ? null
              : Number(row.suggested_weight_kg),
          focus: row.focus || '',
          notes: row.notes || '',
        })),
      });
      onSaved();
      onClose();
    } catch (err: any) {
      console.error('Failed to save manual edit:', err);
      setError(err?.message || 'Could not save your changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title={`Edit Day ${dayNumber}${dayLabel ? ` · ${dayLabel}` : ''}`}
        size="lg"
      >
        <div className={styles.wrap}>
          <p className={styles.hint}>
            Changes apply only to this day — other days using the same routine are not affected.
          </p>

          <div className={styles.list}>
            {rows.length === 0 && (
              <div className={styles.emptyState}>No exercises yet. Add one below.</div>
            )}
            {rows.map((row, idx) => (
              <div key={`${row.exercise_id}-${idx}`} className={styles.row}>
                <div className={styles.rowTop}>
                  <div className={styles.rowTitleCol}>
                    <span className={styles.rowName}>{row.exercise_name}</span>
                    {row.primary_muscle && <span className={styles.rowMuscle}>{row.primary_muscle}</span>}
                  </div>
                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      className={styles.iconBtn}
                      disabled={idx === 0}
                      onClick={() => moveRow(idx, -1)}
                      aria-label="Move up"
                      title="Move up"
                    >
                      <GripVertical size={14} />
                    </button>
                    <button
                      type="button"
                      className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                      onClick={() => removeRow(idx)}
                      aria-label="Remove exercise"
                      title="Remove exercise"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className={styles.fieldGrid}>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Sets</span>
                    <input
                      type="number"
                      min={1}
                      className={styles.fieldInput}
                      value={row.target_sets}
                      onChange={(e) => updateRow(idx, { target_sets: Number(e.target.value) })}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Reps</span>
                    <input
                      type="text"
                      className={styles.fieldInput}
                      value={row.target_reps}
                      onChange={(e) => updateRow(idx, { target_reps: e.target.value })}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Rest (s)</span>
                    <input
                      type="number"
                      min={0}
                      className={styles.fieldInput}
                      value={row.rest_seconds}
                      onChange={(e) => updateRow(idx, { rest_seconds: Number(e.target.value) })}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>RPE</span>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      max={10}
                      className={styles.fieldInput}
                      value={row.target_rpe ?? ''}
                      onChange={(e) => updateRow(idx, { target_rpe: e.target.value === '' ? null : Number(e.target.value) })}
                    />
                  </label>
                  <label className={styles.field}>
                    <span className={styles.fieldLabel}>Load (kg)</span>
                    <input
                      type="number"
                      step="0.5"
                      min={0}
                      className={styles.fieldInput}
                      value={row.suggested_weight_kg ?? ''}
                      onChange={(e) =>
                        updateRow(idx, { suggested_weight_kg: e.target.value === '' ? null : Number(e.target.value) })
                      }
                    />
                  </label>
                </div>

                <input
                  type="text"
                  placeholder="Coaching note (optional)"
                  className={styles.notesInput}
                  value={row.notes || ''}
                  onChange={(e) => updateRow(idx, { notes: e.target.value })}
                />
              </div>
            ))}
          </div>

          <button type="button" className={styles.addBtn} onClick={() => setIsPickerOpen(true)}>
            <Plus size={15} /> Add exercise
          </button>

          {error && <p className={styles.errorText}>{error}</p>}

          <div className={styles.footer}>
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
              Cancel
            </Button>
            <Button type="button" variant="primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save changes'}
            </Button>
          </div>
        </div>
      </Modal>

      <ExerciseModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        onSelectExercise={handleAddExercise}
      />
    </>
  );
};
