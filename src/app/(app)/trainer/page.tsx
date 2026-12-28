'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Flame, UserCheck, Users, Plus, MessageSquare, Check, Calendar, ArrowRight, Shield, AlertTriangle, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { localDateKey } from '@/lib/date';
import { TrainerClientAssignment, AssignedWorkout, Routine } from '@/lib/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { useAuth } from '@/lib/authContext';

import styles from './trainer.module.css';

export default function TrainerHubPage() {
  const router = useRouter();
  const { user } = useAuth();

  // The gym the logged-in trainer actually belongs to — same pattern used by
  // the gym-owner portal (see AssignProgramModal) — instead of a hardcoded
  // gym, which silently misassigns (or fails) workouts for any trainer not
  // at that one gym.
  const activeTrainerMembership = useMemo(
    () => user?.memberships?.find((m) => m.role === 'TRAINER' && m.status === 'ACTIVE'),
    [user]
  );
  const trainerGymId = activeTrainerMembership?.gym_id ?? null;

  const [clients, setClients] = useState<TrainerClientAssignment[]>([]);
  const [assignedWorkouts, setAssignedWorkouts] = useState<AssignedWorkout[]>([]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modals
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedAssignedId, setSelectedAssignedId] = useState<string | null>(null);

  // Form states
  const [targetClient, setTargetClient] = useState<string>('');
  const [selectedRoutine, setSelectedRoutine] = useState<string>('');
  const [feedbackText, setFeedbackText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTrainerData = async () => {
    setLoadError(null);
    try {
      const [cData, awData, rData] = await Promise.all([
        api.getTrainerClients(),
        api.getAssignedWorkouts(),
        api.getRoutines(),
      ]);
      const cList = cData.results || cData;
      const awList = awData.results || awData;
      const rList = rData.results || rData;

      setClients(cList);
      setAssignedWorkouts(awList);
      setRoutines(rList);

      if (cList.length > 0) {
        setTargetClient(cList[0].client_id);
      }
      if (rList.length > 0) {
        setSelectedRoutine(rList[0].id);
      }
    } catch (err) {
      console.error(err);
      setLoadError('We could not load your trainer hub. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const hasTrainerAccess = Boolean(
    activeTrainerMembership ||
      user?.role === 'SUPER_ADMIN' ||
      user?.memberships?.some((m) => m.role === 'OWNER' && m.status === 'ACTIVE')
  );

  useEffect(() => {
    if (!hasTrainerAccess) {
      setLoading(false);
      return;
    }
    void Promise.resolve().then(() => loadTrainerData());
  }, []);

  const handleAssignRoutine = async () => {
    if (!targetClient || !selectedRoutine) return;
    if (!trainerGymId) {
      setError('No active gym membership found for your trainer account.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const today = localDateKey();
      await api.assignWorkout({
        gym: trainerGymId,
        client: targetClient,
        routine: selectedRoutine,
        scheduled_date: today,
      });
      setAssignModalOpen(false);
      loadTrainerData();
    } catch (err) {
      console.error('Failed to assign workout:', err);
      setError(err instanceof Error ? err.message : 'Failed to assign workout. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handlePostFeedback = async () => {
    if (!selectedAssignedId || !feedbackText.trim()) return;
    setSaving(true);
    try {
      await api.postTrainerFeedback(selectedAssignedId, feedbackText);
      setFeedbackModalOpen(false);
      setFeedbackText('');
      loadTrainerData();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.container} role="status" aria-label="Loading trainer hub">
        <div className="skeleton" style={{ width: '40%', height: 28, marginBottom: 20 }} />
        <div className="skeleton" style={{ width: '100%', height: 160, marginBottom: 16 }} />
        <div className="skeleton" style={{ width: '100%', height: 160 }} />
      </div>
    );
  }

  if (!hasTrainerAccess) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <Card elevated style={{ maxWidth: 440, textAlign: 'center', padding: '2.5rem' }}>
          <Users size={40} style={{ marginBottom: '1rem', opacity: 0.6 }} />
          <h1 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>No gym yet</h1>
          <p style={{ color: 'var(--text-secondary, #64748B)', marginBottom: '1.5rem' }}>
            You&apos;re set up as a trainer, but you haven&apos;t been added to a gym yet.
            Ask a gym owner to invite you as a trainer to get started.
          </p>
          <Button variant="secondary" onClick={() => router.push('/dashboard')}>
            Go to my dashboard
          </Button>
        </Card>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.container} style={{ display: 'flex', justifyContent: 'center', padding: '3rem 1rem' }}>
        <Card elevated style={{ maxWidth: 440, textAlign: 'center', padding: '2.5rem' }} role="alert">
          <AlertTriangle size={32} style={{ color: '#E11D48', marginBottom: 12 }} />
          <h3 style={{ marginBottom: 8 }}>Could not load trainer hub</h3>
          <p style={{ color: 'var(--text-secondary, #64748B)', marginBottom: 20 }}>{loadError}</p>
          <Button variant="primary" onClick={() => { setLoading(true); loadTrainerData(); }}>
            <RefreshCw size={16} />
            <span>Try again</span>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <div className={styles.headerMeta}>
            <Badge variant="amber">Head Strength Coach Portal</Badge>
            <span className={styles.bullet}>•</span>
            <span className={styles.roleText}>{user?.full_name || 'Trainer'}</span>
          </div>
          <h1 className={styles.title}>Trainer Hub & Client Roster</h1>
          <p className={styles.subtitle}>
            Manage client programming, review completed training sessions, and deliver tactical feedback.
          </p>
        </div>

        <Button variant="primary" onClick={() => { setError(null); setAssignModalOpen(true); }}>
          <Plus size={16} />
          <span>Assign Routine to Client</span>
        </Button>
      </div>

      {/* Active Clients Grid */}
      <div>
        <h2 className={styles.sectionTitle}>Assigned Athlete Roster</h2>
        <div className={styles.clientGrid}>
          {clients.map((c) => (
            <Card key={c.id} hoverable>
              <div className={styles.clientCardHeader}>
                <div className={styles.clientInfo}>
                  <div className={styles.avatar}>
                    <UserCheck size={22} className={styles.avatarIcon} />
                  </div>
                  <div>
                    <h3 className={styles.clientName}>{c.client_name}</h3>
                    <div className={styles.clientEmail}>{c.client_email}</div>
                  </div>
                </div>
                <Badge variant="emerald">Active Client</Badge>
              </div>

              {c.notes && (
                <p className={styles.clientProgramNotes}>
                  Program: {c.notes}
                </p>
              )}

              <div className={styles.clientCardFooter}>
                <button
                  type="button"
                  onClick={() => router.push(`/trainer/clients/${c.client_id}`)}
                  className={styles.inspectLink}
                >
                  <span>Inspect Progress Logs</span>
                  <ArrowRight size={14} />
                </button>

                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTargetClient(c.client_id);
                    setError(null);
                    setAssignModalOpen(true);
                  }}
                >
                  Assign Program
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Program Assignments & Coach Feedback Log */}
      <div>
        <h2 className={styles.sectionTitle}>Assigned Workouts & Feedback Stream</h2>

        <div className={styles.assignmentList}>
          {assignedWorkouts.map((aw) => (
            <Card key={aw.id} hoverable>
              <div className={styles.assignmentHeader}>
                <div>
                  <div className={styles.assignmentTitleRow}>
                    <h3 className={styles.assignmentTitle}>{aw.routine_name}</h3>
                    <Badge variant={aw.status === 'COMPLETED' ? 'emerald' : 'amber'}>
                      {aw.status}
                    </Badge>
                  </div>
                  <div className={styles.assignmentMeta}>
                    Assigned to: <strong className={styles.clientHighlight}>{aw.client_name}</strong> • Scheduled: {aw.scheduled_date}
                  </div>
                </div>

                <div className={styles.assignmentActions}>
                  {aw.status === 'COMPLETED' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setSelectedAssignedId(aw.id);
                        setFeedbackText(aw.trainer_feedback || '');
                        setFeedbackModalOpen(true);
                      }}
                    >
                      <MessageSquare size={14} />
                      <span>{aw.trainer_feedback ? 'Edit Feedback' : 'Give Feedback'}</span>
                    </Button>
                  )}
                </div>
              </div>

              {aw.trainer_feedback && (
                <div className={styles.feedbackBox}>
                  <div className={styles.feedbackHeader}>
                    Coach {user?.full_name || 'Trainer'} Feedback:
                  </div>
                  <p className={styles.feedbackContent}>
                    &ldquo;{aw.trainer_feedback}&rdquo;
                  </p>
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Assign Routine Modal */}
      <Modal isOpen={assignModalOpen} onClose={() => { setAssignModalOpen(false); setError(null); }} title="Assign Routine to Client">
        <div className={styles.form}>
          {error && (
            <p role="alert" style={{ color: '#E11D48', fontSize: '0.8125rem', margin: 0 }}>
              {error}
            </p>
          )}
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>
              Select Client
            </label>
            <select
              value={targetClient}
              onChange={(e) => setTargetClient(e.target.value)}
              className={styles.select}
            >
              {clients.map((c) => (
                <option key={c.client_id} value={c.client_id}>
                  {c.client_name} ({c.client_email})
                </option>
              ))}
            </select>
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>
              Select Routine Template
            </label>
            <select
              value={selectedRoutine}
              onChange={(e) => setSelectedRoutine(e.target.value)}
              className={styles.select}
            >
              {routines.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.exercises?.length || 0} exercises)
                </option>
              ))}
            </select>
          </div>

          <div className={styles.modalFooter}>
            <Button variant="secondary" onClick={() => setAssignModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleAssignRoutine} disabled={saving}>
              {saving ? 'Assigning...' : 'Confirm Assignment'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Give Feedback Modal */}
      <Modal isOpen={feedbackModalOpen} onClose={() => setFeedbackModalOpen(false)} title="Trainer Coaching Feedback">
        <div className={styles.form}>
          <div className={styles.fieldGroup}>
            <label className={styles.fieldLabel}>
              Feedback & Technique Notes for Athlete
            </label>
            <textarea
              rows={4}
              placeholder="e.g. Great speed on the working sets! Next session let's increase weight by 2.5kg and ensure elbows stay tucked."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
              className={styles.textarea}
            />
          </div>

          <div className={styles.modalFooter}>
            <Button variant="secondary" onClick={() => setFeedbackModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handlePostFeedback} disabled={saving}>
              {saving ? 'Submitting...' : 'Post Feedback'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
