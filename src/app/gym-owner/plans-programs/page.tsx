'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Check, Plus, Dumbbell, UserPlus, Trash2, Pencil } from 'lucide-react';
import { api } from '@/lib/api';
import { GymMembershipPlan, Routine } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/admin/ConfirmModal';
import uiStyles from '@/components/ui/ui.module.css';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { CreateWorkoutPlanModal } from '@/components/gym-owner/CreateWorkoutPlanModal';
import { AssignProgramModal } from '@/components/gym-owner/AssignProgramModal';
import pageStyles from '../gym-owner.module.css';
import styles from './plans-programs.module.css';

const TABS = ['Membership Plans', 'Workout Programs'] as const;
type Tab = (typeof TABS)[number];

const MAX_VISIBLE_EXERCISES = 4;
const PLAN_COLORS = ['#0F766E', '#0E7490', '#7C3AED', '#D97706', '#2563EB'];

const STARTER_PLANS = [
  {
    name: 'Basic Monthly',
    price_inr: 1500,
    duration_days: 30,
    duration_label: 'Monthly',
    description: 'Full gym floor and locker room access.',
    features: ['Full gym floor access', 'Locker & shower access', 'Self-guided workouts'],
  },
  {
    name: 'Quarterly Standard',
    price_inr: 4000,
    duration_days: 90,
    duration_label: 'Quarterly',
    description: '3-month membership with trainer check-ins.',
    features: ['All Basic features', 'Monthly trainer check-in', 'Custom workout templates'],
  },
  {
    name: 'Annual Pro',
    price_inr: 14000,
    duration_days: 365,
    duration_label: 'Annual',
    description: 'Year-round membership with priority coaching.',
    features: ['All Standard features', 'Dedicated trainer support', 'Nutrition & PR tracking'],
  },
];

export default function PlansProgramsPage() {
  const {
    membershipPlans,
    createMembershipPlan,
    updateMembershipPlan,
    deleteMembershipPlan,
  } = useGymOwner();
  const { showToast } = useGymOwnerToast();
  const [activeTab, setActiveTab] = useState<Tab>('Membership Plans');

  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<GymMembershipPlan | null>(null);
  const [planName, setPlanName] = useState('');
  const [planDesc, setPlanDesc] = useState('');
  const [planPrice, setPlanPrice] = useState(1500);
  const [planDurationLabel, setPlanDurationLabel] = useState('Monthly');
  const [planDurationDays, setPlanDurationDays] = useState(30);
  const [planFeaturesText, setPlanFeaturesText] = useState('');
  const [planSaving, setPlanSaving] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [deletingPlan, setDeletingPlan] = useState<GymMembershipPlan | null>(null);
  const [seedingDefaults, setSeedingDefaults] = useState(false);

  const [programs, setPrograms] = useState<Routine[]>([]);
  const [loadingPrograms, setLoadingPrograms] = useState(true);
  const [programsError, setProgramsError] = useState('');
  const [createPlanOpen, setCreatePlanOpen] = useState(false);
  const [assignRoutine, setAssignRoutine] = useState<Routine | null>(null);
  const [deletingRoutine, setDeletingRoutine] = useState<Routine | null>(null);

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

  const openCreatePlanModal = () => {
    setEditingPlan(null);
    setPlanName('');
    setPlanDesc('');
    setPlanPrice(1500);
    setPlanDurationLabel('Monthly');
    setPlanDurationDays(30);
    setPlanFeaturesText('');
    setPlanError(null);
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (plan: GymMembershipPlan) => {
    setEditingPlan(plan);
    setPlanName(plan.name);
    setPlanDesc(plan.description || '');
    setPlanPrice(plan.price_inr);
    setPlanDurationLabel(plan.duration_label || 'Monthly');
    setPlanDurationDays(plan.duration_days || 30);
    setPlanFeaturesText((plan.features || []).join('\n'));
    setPlanError(null);
    setPlanModalOpen(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (planSaving) return;
    if (!planName.trim()) {
      setPlanError('Plan name is required.');
      return;
    }
    setPlanSaving(true);
    setPlanError(null);
    try {
      const payload = {
        name: planName.trim(),
        description: planDesc.trim(),
        price_inr: Math.max(0, Number(planPrice) || 0),
        duration_label: planDurationLabel.trim() || 'Monthly',
        duration_days: Math.max(1, Number(planDurationDays) || 30),
        features: planFeaturesText.split('\n').map((f) => f.trim()).filter(Boolean),
      };
      if (editingPlan) {
        await updateMembershipPlan(editingPlan.id, payload);
        showToast(`${payload.name} updated`);
      } else {
        await createMembershipPlan(payload);
        showToast(`${payload.name} created`);
      }
      setPlanModalOpen(false);
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : 'Could not save membership plan.');
    } finally {
      setPlanSaving(false);
    }
  };

  const handleLoadStarterPlans = async () => {
    if (seedingDefaults) return;
    setSeedingDefaults(true);
    try {
      for (const item of STARTER_PLANS) {
        await createMembershipPlan(item);
      }
      showToast('Starter membership plans created');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create starter plans.');
    } finally {
      setSeedingDefaults(false);
    }
  };

  return (
    <div>
      <GymOwnerPageHeader
        title="Plans & Programs"
        subtitle="Manage gym membership tiers and shared workout programs."
        actions={activeTab === 'Membership Plans' ? (
          <Button variant="primary" onClick={openCreatePlanModal}>
            <Plus size={16} />
            <span>Create Membership Plan</span>
          </Button>
        ) : (
          <Button variant="primary" onClick={() => setCreatePlanOpen(true)}>
            <Plus size={16} />
            <span>Create Program</span>
          </Button>
        )}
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
        <>
          {membershipPlans.length === 0 ? (
            <div className={pageStyles.card}>
              <div className={pageStyles.emptyState}>
                <Dumbbell size={32} />
                <span className={pageStyles.emptyStateTitle}>No membership plans configured yet</span>
                <span>Create your gym&apos;s membership tiers or load starter plans to assign to members.</span>
                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
                  <Button variant="primary" onClick={openCreatePlanModal}>Create Plan</Button>
                  <Button variant="secondary" onClick={handleLoadStarterPlans} disabled={seedingDefaults}>
                    {seedingDefaults ? 'Creating...' : 'Load Starter Plans'}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.plansGrid}>
              {membershipPlans.map((plan, idx) => {
                const color = PLAN_COLORS[idx % PLAN_COLORS.length];
                return (
                  <div key={plan.id} className={styles.planCard}>
                    <div className={styles.planHeader}>
                      <span className={styles.planName} style={{ color }}>{plan.name}</span>
                      <span className={styles.memberCount}>{plan.members_count} members</span>
                    </div>
                    <div className={styles.priceRow}>
                      <span className={styles.price}>₹{plan.price_inr.toLocaleString('en-IN')}</span>
                      <span className={styles.billingPeriod}>/ {plan.duration_label}</span>
                    </div>
                    {plan.description && (
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '-0.25rem' }}>{plan.description}</p>
                    )}
                    <ul className={styles.featureList}>
                      {(plan.features || []).map((feat) => (
                        <li key={feat} className={styles.featureItem}>
                          <Check size={14} className={styles.featureCheck} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                      <Button variant="secondary" size="sm" onClick={() => openEditPlanModal(plan)} style={{ flex: 1 }}>
                        <Pencil size={13} style={{ marginRight: 4 }} /> Edit
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setDeletingPlan(plan)} aria-label={`Delete ${plan.name}`}>
                        <Trash2 size={14} color="#E11D48" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {activeTab === 'Workout Programs' && (
        <>
          {loadingPrograms ? (
            <div className={styles.programState}>Loading workout programs...</div>
          ) : programsError ? (
            <div className={styles.programState}>{programsError}</div>
          ) : programs.length === 0 ? (
            <div className={pageStyles.card}>
              <div className={pageStyles.emptyState}>
                <Dumbbell size={32} />
                <span className={pageStyles.emptyStateTitle}>No workout programs yet</span>
                <span>Create a program to build a template and assign it to a member.</span>
                <Button variant="primary" onClick={() => setCreatePlanOpen(true)} style={{ marginTop: '0.5rem' }}>
                  Create Workout Program
                </Button>
              </div>
            </div>
          ) : (
            <div className={styles.programsGrid}>
              {programs.map((program) => {
                const exercises = program.exercises || [];
                const visible = exercises.slice(0, MAX_VISIBLE_EXERCISES);
                const overflow = exercises.length - visible.length;
                return (
                  <div key={program.id} className={styles.programCard}>
                    <div>
                      <div className={styles.programTitle}>{program.name}</div>
                      {program.description && <div className={styles.programDesc}>{program.description}</div>}
                    </div>
                    <div className={styles.programMeta}>
                      <span>{exercises.length} exercise{exercises.length === 1 ? '' : 's'}</span>
                      {program.created_by_name && <span>by {program.created_by_name}</span>}
                    </div>
                    {visible.length > 0 && (
                      <div className={styles.programExercises}>
                        {visible.map((ex, i) => (
                          <div key={ex.id || `${ex.exercise}-${i}`} className={styles.programExerciseRow}>
                            <span>{ex.exercise_name || 'Exercise'}</span>
                            <span style={{ color: 'var(--text-muted)' }}>
                              {ex.target_sets} × {ex.target_reps}
                            </span>
                          </div>
                        ))}
                        {overflow > 0 && (
                          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            +{overflow} more
                          </span>
                        )}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                      <Button variant="secondary" size="sm" onClick={() => setAssignRoutine(program)} style={{ flex: 1 }}>
                        <UserPlus size={14} />
                        <span>Assign to Member</span>
                      </Button>
                      <Button variant="secondary" size="sm" onClick={() => setDeletingRoutine(program)} aria-label={`Delete ${program.name}`}>
                        <Trash2 size={14} color="#E11D48" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      <Modal
        isOpen={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title={editingPlan ? `Edit ${editingPlan.name}` : 'Create Membership Plan'}
        size="sm"
      >
        <form onSubmit={handleSavePlan}>
          {planError && <p style={{ color: '#E11D48', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{planError}</p>}
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Plan Name *</label>
            <input className={uiStyles.input} value={planName} onChange={(e) => setPlanName(e.target.value)} placeholder="e.g. Monthly Pro" required />
          </div>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Description</label>
            <input className={uiStyles.input} value={planDesc} onChange={(e) => setPlanDesc(e.target.value)} placeholder="Short summary for staff & members" />
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div className={`${uiStyles.inputGroup} ${uiStyles.inputGroupFlex}`}>
              <label className={uiStyles.label}>Price (₹)</label>
              <input type="number" min={0} className={uiStyles.input} value={planPrice} onChange={(e) => setPlanPrice(Number(e.target.value))} />
            </div>
            <div className={`${uiStyles.inputGroup} ${uiStyles.inputGroupFlex}`}>
              <label className={uiStyles.label}>Duration Label</label>
              <input className={uiStyles.input} value={planDurationLabel} onChange={(e) => setPlanDurationLabel(e.target.value)} placeholder="Monthly" />
            </div>
            <div className={`${uiStyles.inputGroup} ${uiStyles.inputGroupFlex}`}>
              <label className={uiStyles.label}>Days</label>
              <input type="number" min={1} className={uiStyles.input} value={planDurationDays} onChange={(e) => setPlanDurationDays(Number(e.target.value))} />
            </div>
          </div>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Features (one per line)</label>
            <textarea className={uiStyles.input} rows={4} value={planFeaturesText} onChange={(e) => setPlanFeaturesText(e.target.value)} placeholder="Full gym floor access" />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.25rem' }}>
            <Button type="button" variant="secondary" onClick={() => setPlanModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={planSaving}>{planSaving ? 'Saving...' : 'Save Plan'}</Button>
          </div>
        </form>
      </Modal>

      <CreateWorkoutPlanModal isOpen={createPlanOpen} onClose={() => setCreatePlanOpen(false)} onCreated={loadPrograms} />
      <AssignProgramModal isOpen={!!assignRoutine} onClose={() => setAssignRoutine(null)} routine={assignRoutine} />

      {deletingPlan && (
        <ConfirmModal
          isOpen={!!deletingPlan}
          onClose={() => setDeletingPlan(null)}
          onConfirm={async () => {
            try {
              await deleteMembershipPlan(deletingPlan.id);
              showToast(`${deletingPlan.name} deleted`);
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Could not delete plan');
            }
          }}
          title={`Delete "${deletingPlan.name}"?`}
          description="Members currently on this plan will keep their gym membership with no assigned tier."
          confirmLabel="Delete Plan"
          variant="danger"
        />
      )}

      {deletingRoutine && (
        <ConfirmModal
          isOpen={!!deletingRoutine}
          onClose={() => setDeletingRoutine(null)}
          onConfirm={async () => {
            try {
              await api.deleteRoutine(deletingRoutine.id);
              showToast(`${deletingRoutine.name} removed`);
              await loadPrograms();
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Could not remove program template');
            }
          }}
          title={`Delete "${deletingRoutine.name}"?`}
          description="Removes this shared gym template routine."
          confirmLabel="Delete"
          variant="danger"
        />
      )}
    </div>
  );
}
