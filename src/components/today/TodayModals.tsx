'use client';

import React from 'react';
import { Sparkles } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import type { TodayExerciseItem } from './TodayWorkoutCard';
import styles from '@/app/(app)/today/today.module.css';

interface TodayModalsProps {
  workoutTitle: string;
  durationMin: number;
  totalSetsCount: number;
  totalVolumeKg: number;
  estimatedCaloriesBurned: number;
  exercises: TodayExerciseItem[];
  isSummaryModalOpen: boolean;
  onCloseSummary: () => void;
  onStartNewWorkout: () => void;
  selectedExercise: TodayExerciseItem | null;
  onCloseExercise: () => void;
  isLogWaterOpen: boolean;
  onCloseWater: () => void;
  waterConsumedMl: number;
  waterTargetMl: number;
  waterCustomMl: string;
  setWaterCustomMl: (val: string) => void;
  onAddWater: (ml: number) => void;
  isAddNoteOpen: boolean;
  onCloseNote: () => void;
  formattedDate: string;
  noteContent: string;
  setNoteContent: (val: string) => void;
  onSaveNote: () => void;
}

export function TodayModals({
  workoutTitle,
  durationMin,
  totalSetsCount,
  totalVolumeKg,
  estimatedCaloriesBurned,
  exercises,
  isSummaryModalOpen,
  onCloseSummary,
  onStartNewWorkout,
  selectedExercise,
  onCloseExercise,
  isLogWaterOpen,
  onCloseWater,
  waterConsumedMl,
  waterTargetMl,
  waterCustomMl,
  setWaterCustomMl,
  onAddWater,
  isAddNoteOpen,
  onCloseNote,
  formattedDate,
  noteContent,
  setNoteContent,
  onSaveNote,
}: TodayModalsProps) {
  return (
    <>
      <Modal
        isOpen={isSummaryModalOpen}
        onClose={onCloseSummary}
        title={`Workout Summary: ${workoutTitle}`}
        size="lg"
      >
        <div className={styles.modalBody}>
          <div className={styles.modalStatRow}>
            <div className={styles.modalStatBox}>
              <div className={styles.modalStatValue}>
                {durationMin > 0 ? `${durationMin} min` : 'Completed'}
              </div>
              <div className={styles.modalStatLabel}>Total Duration</div>
            </div>
            <div className={styles.modalStatBox}>
              <div className={styles.modalStatValue}>{totalSetsCount} sets</div>
              <div className={styles.modalStatLabel}>Total Sets</div>
            </div>
            <div className={styles.modalStatBox}>
              <div className={styles.modalStatValue}>
                {totalVolumeKg > 0 ? `${totalVolumeKg.toLocaleString()} kg` : `${estimatedCaloriesBurned} kcal`}
              </div>
              <div className={styles.modalStatLabel}>
                {totalVolumeKg > 0 ? 'Total Volume' : 'Est. Burn'}
              </div>
            </div>
          </div>

          <div>
            <h5 style={{ fontSize: '0.875rem', fontWeight: 700, margin: '0.5rem 0 0.75rem 0', color: 'var(--text-primary)' }}>
              Exercises ({exercises.length})
            </h5>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {exercises.map((ex) => (
                <div
                  key={ex.num}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.65rem 0.85rem',
                    background: 'var(--bg-surface-elevated)',
                    borderRadius: '8px',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--color-primary)' }}>
                      #{ex.num}
                    </span>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{ex.name}</span>
                  </div>
                  <span style={{ fontSize: '0.775rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {ex.details}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.btnSecondary} onClick={onCloseSummary}>
              Close
            </button>
            <button type="button" className={styles.btnPrimary} onClick={onStartNewWorkout}>
              Start New Workout
            </button>
          </div>
        </div>
      </Modal>

      {selectedExercise && (
        <Modal
          isOpen={Boolean(selectedExercise)}
          onClose={onCloseExercise}
          title={selectedExercise.name}
          size="md"
        >
          <div className={styles.modalBody}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className={styles.statusTagCompleted}>{selectedExercise.muscle || 'Strength'}</span>
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '0.15rem 0.5rem',
                  background: 'var(--chip-slate)',
                  borderRadius: '9999px',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                }}
              >
                {selectedExercise.details}
              </span>
            </div>

            {selectedExercise.setsData && selectedExercise.setsData.length > 0 && (
              <div style={{ background: 'var(--bg-surface-elevated)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
                <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
                  Logged Sets:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {selectedExercise.setsData.map((s) => (
                    <div
                      key={s.set_number}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.8125rem',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      <span>Set {s.set_number}</span>
                      <span>
                        {s.weight_kg ? `${s.weight_kg} kg × ` : ''}
                        {s.reps} reps {s.completed ? '✓' : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ background: 'var(--bg-surface-elevated)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border-subtle)' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--color-primary)',
                  fontWeight: 700,
                  fontSize: '0.8125rem',
                  marginBottom: '4px',
                }}
              >
                <Sparkles size={14} />
                <span>Form Cues &amp; Instructions</span>
              </div>
              <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {selectedExercise.notes}
              </p>
            </div>

            <div className={styles.modalActions}>
              <button type="button" className={styles.btnPrimary} onClick={onCloseExercise}>
                Done
              </button>
            </div>
          </div>
        </Modal>
      )}

      <Modal
        isOpen={isLogWaterOpen}
        onClose={onCloseWater}
        title={`Log Hydration (${waterConsumedMl} / ${waterTargetMl} ml)`}
        size="sm"
      >
        <div className={styles.modalBody}>
          <p style={{ margin: 0, fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            Current logged: <strong>{waterConsumedMl} ml</strong>. Target: {waterTargetMl} ml. Tap a preset to add:
          </p>

          <div className={styles.waterPresets}>
            {[250, 500, 750, 1000].map((ml) => (
              <button
                key={ml}
                type="button"
                className={styles.waterPresetBtn}
                onClick={() => onAddWater(ml)}
              >
                {ml === 1000 ? '+1.0 L' : `+${ml} ml`}
              </button>
            ))}
          </div>

          <div className={styles.modalFormGroup} style={{ marginTop: '0.5rem' }}>
            <label className={styles.modalLabel}>Or add custom amount (ml)</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="number"
                placeholder="e.g. 350"
                className={styles.modalInput}
                value={waterCustomMl}
                onChange={(e) => setWaterCustomMl(e.target.value)}
              />
              <button
                type="button"
                className={styles.btnPrimary}
                onClick={() => {
                  const val = parseInt(waterCustomMl, 10);
                  if (val > 0) {
                    onAddWater(val);
                    setWaterCustomMl('');
                  }
                }}
              >
                Add
              </button>
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.btnSecondary} onClick={onCloseWater}>
              Close
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isAddNoteOpen}
        onClose={onCloseNote}
        title={`Daily Note & Reflection: ${formattedDate}`}
        size="md"
      >
        <div className={styles.modalBody}>
          <div className={styles.modalFormGroup}>
            <label className={styles.modalLabel}>Daily Reflection or Workout Notes</label>
            <textarea
              className={styles.modalTextarea}
              placeholder="e.g. Great energy today. Hit clean reps on bench press. Recovery and sleep felt solid."
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
            />
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.btnSecondary} onClick={onCloseNote}>
              Cancel
            </button>
            <button type="button" className={styles.btnPrimary} onClick={onSaveNote}>
              Save Note
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}
