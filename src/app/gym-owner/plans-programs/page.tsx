'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Check, Plus, Dumbbell, UserPlus } from 'lucide-react';
import { api } from '@/lib/api';
import { Routine } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import uiStyles from '@/components/ui/ui.module.css';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { CreateWorkoutPlanModal } from '@/components/gym-owner/CreateWorkoutPlanModal';
import { AssignProgramModal } from '@/components/gym-owner/AssignProgramModal';
import { MembershipPlanDefinition } from '@/components/gym-owner/gymOwnerTypes';
import pageStyles from '../gym-owner.module.css';
import styles from './plans-programs.module.css';

const TABS = ['Membership Plans', 'Workout Programs'] as const;
type Tab = (typeof TABS)[number];

const MAX_VISIBLE_EXERCISES = 4;

export default function PlansProgramsPage() {
  const { membershipPlanMix, membershipPlanDefinitions, updateMembershipPlanDefinition } = useGymOwner();
  const [activeTab, setActiveTab] = useState<Tab>('Membership Plans');

  const [editingPlan, setEditingPlan] = useState<MembershipPlanDefinition | null>(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editFeatures, setEditFeatures] = useState('');

  const [programs, setPrograms] = useState<Routine[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [programsError, setProgramsError] = useState('');
  const [createPlanOpen, setCreatePlanOpen] = useState(false);
  const [assignRoutine, setAssignRoutine] = useState<Routine | null>(null);

  const loadPrograms = useCallback(async () => {
    setLoadingPrograms(true);
    setProgramsError('');
    try {
      const data = await api.getRoutines();
      const list: Routine[] = data.results || data || [];
      setPrograms(list.filter((r) => r.is_gym_template));
    } catch {
      setProgramsError('Failed to load workout programs.');
    } finally {
      setLoadingPrograms(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => loadPrograms());
  }, [loadPrograms]);

  const memberCountFor = (plan: MembershipPlanDefinition['plan']) =>
    membershipPlanMix.find((s) => s.plan === plan)?.count ?? 0;

  const handleOpenEdit = (plan: MembershipPlanDefinition) => {
    setEditingPlan(plan);
    setEditPrice(plan.price);
    setEditFeatures(plan.features.join('\n'));
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    updateMembershipPlanDefinition(editingPlan.plan, {
      price: Number(editPrice),
      features: editFeatures.split('\n').map((f) => f.trim()).filter(Boolean),
    });
    setEditingPlan(null);
  };

  return (
    <div>
      <GymOwnerPageHeader
        title="Plans & Programs"
        subtitle="Manage membership plans and workout programs."
        actions={activeTab === 'Workout Programs' ? (
          <Button variant="primary" onClick={() => setCreatePlanOpen(true)}>
            <Plus size={16} />
            <span>Create Program</span>
          </Button>
        ) : undefined}
      />

      <div className={pageStyles.pageTabs}>
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`${pageStyles.pageTab} ${activeTab === tab ? pageStyles.pageTabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'Membership Plans' && (
        <div className={styles.plansGrid}>
          {membershipPlanDefinitions.map((plan) => (
            <div key={plan.plan} className={styles.planCard}>
              <div className={styles.planHeader}>
                <h3 className={styles.planName}>{plan.plan}</h3>
                <span className={styles.planMemberCount}>{memberCountFor(plan.plan)} members</span>
              </div>

              <div className={styles.priceRow}>
                <span className={styles.priceValue}>₹{plan.price.toLocaleString('en-IN')}</span>
                <span className={styles.pricePeriod}>/ {plan.billingPeriod}</span>
              </div>

              <div className={styles.featureList}>
                {plan.features.map((feat) => (
                  <div key={feat} className={styles.featureItem}>
                    <Check size={15} className={styles.checkIcon} />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              <button className={styles.editButton} onClick={() => handleOpenEdit(plan)}>
                Edit Plan
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Workout Programs' && (
        <>
          {loadingPrograms && (
            <div className={pageStyles.emptyState}>Loading workout programs...</div>
          )}

          {!loadingPrograms && programsError && (
            <div className={pageStyles.emptyState}>
              <span className={pageStyles.emptyStateTitle}>{programsError}</span>
              <Button variant="secondary" onClick={loadPrograms}>Retry</Button>
            </div>
          )}

          {!loadingPrograms && !programsError && programs.length === 0 && (
            <div className={pageStyles.emptyState}>
              <Dumbbell size={28} />
              <span className={pageStyles.emptyStateTitle}>No workout programs yet</span>
              <span>Create a gym-wide program to assign to your members.</span>
              <Button variant="primary" onClick={() => setCreatePlanOpen(true)}>
                <Plus size={16} />
                <span>Create Program</span>
              </Button>
            </div>
          )}

          {!loadingPrograms && !programsError && programs.length > 0 && (
            <div className={styles.programsGrid}>
              {programs.map((routine) => {
                const visibleExercises = routine.exercises.slice(0, MAX_VISIBLE_EXERCISES);
                const extraCount = routine.exercises.length - visibleExercises.length;
                return (
                  <div key={routine.id} className={styles.programCard}>
                    <div className={styles.programHeader}>
                      <h3 className={styles.programName}>{routine.name}</h3>
                      <span className={styles.templateBadge}>Template</span>
                    </div>

                    {routine.description && (
                      <p className={styles.programDesc}>{routine.description}</p>
                    )}

                    <div className={styles.exerciseList}>
                      {visibleExercises.map((re) => (
                        <div key={re.id} className={styles.exerciseChip}>
                          <span className={styles.exerciseChipName}>#{re.order} {re.exercise_name}</span>
                          <span className={styles.exerciseChipSets}>{re.target_sets} × {re.target_reps}</span>
                        </div>
                      ))}
                      {extraCount > 0 && (
                        <span className={styles.exerciseOverflow}>+{extraCount} more exercise{extraCount === 1 ? '' : 's'}</span>
                      )}
                    </div>

                    <div className={styles.programFooter}>
                      <span className={styles.authorLabel}>By {routine.created_by_name || 'You'}</span>
                      <Button size="sm" variant="secondary" onClick={() => setAssignRoutine(routine)}>
                        <UserPlus size={14} />
                        <span>Assign</span>
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <CreateWorkoutPlanModal
        isOpen={createPlanOpen}
        onClose={() => setCreatePlanOpen(false)}
        onCreated={loadPrograms}
      />
      <AssignProgramModal
        isOpen={assignRoutine !== null}
        onClose={() => setAssignRoutine(null)}
        routine={assignRoutine}
      />

      {editingPlan && (
        <Modal isOpen onClose={() => setEditingPlan(null)} title={`Edit ${editingPlan.plan} Plan`} size="md">
          <form onSubmit={handleSavePlan}>
            <div className={uiStyles.inputGroup}>
              <label className={uiStyles.label}>Price (₹) / {editingPlan.billingPeriod}</label>
              <input
                type="number"
                min={0}
                className={uiStyles.input}
                value={editPrice}
                onChange={(e) => setEditPrice(Number(e.target.value))}
              />
            </div>

            <div className={uiStyles.inputGroup}>
              <label className={uiStyles.label}>Features (one per line)</label>
              <textarea
                className={uiStyles.input}
                rows={5}
                value={editFeatures}
                onChange={(e) => setEditFeatures(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem' }}>
              <Button type="button" variant="secondary" onClick={() => setEditingPlan(null)}>Cancel</Button>
              <Button type="submit" variant="primary">Save Changes</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
