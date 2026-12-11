'use client';

import React, { useEffect, useState } from 'react';
import { SlidersHorizontal, Eye, EyeOff, RotateCcw, ChevronUp, ChevronDown } from 'lucide-react';
import { JourneyDetail } from '@/lib/types';
import { api } from '@/lib/api';
import { PlanSelectorModal } from '@/components/PlanSelectorModal';
import { Modal } from '@/components/ui/Modal';
import { PlanHeroBanner } from './PlanHeroBanner';
import { PlanMetricCards } from './PlanMetricCards';
import { WorkoutTrendsChart } from './WorkoutTrendsChart';
import { TrainingFrequencyCard } from './TrainingFrequencyCard';
import { MuscleBreakdownCard } from './MuscleBreakdownCard';
import { ExercisePerformanceTable } from './ExercisePerformanceTable';
import { PlanScheduleSection } from './PlanScheduleSection';
import styles from './planHistory.module.css';

interface PlanProgressDashboardProps {
  data: JourneyDetail;
  onRefresh?: () => void;
}

type CardId = 'kpis' | 'trends' | 'frequency' | 'muscles' | 'performance' | 'schedule';
type FocusPreset = 'all' | 'trends' | 'strength' | 'schedule';

const CARD_META: { id: CardId; label: string }[] = [
  { id: 'kpis', label: 'KPI Summary' },
  { id: 'trends', label: 'Biometric Trends' },
  { id: 'frequency', label: 'Frequency & Volume' },
  { id: 'muscles', label: 'Muscle Split' },
  { id: 'performance', label: 'Exercise 1RM Table' },
  { id: 'schedule', label: 'Daily Schedule' },
];

const DEFAULT_VISIBLE: Record<CardId, boolean> = {
  kpis: true,
  trends: true,
  frequency: true,
  muscles: true,
  performance: true,
  schedule: true,
};

const STORAGE_KEY = 'fitlog:progress-cards-v1';

export const PlanProgressDashboard: React.FC<PlanProgressDashboardProps> = ({ data, onRefresh }) => {
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [isWeightModalOpen, setIsWeightModalOpen] = useState(false);
  const [newWeight, setNewWeight] = useState<number>(data.summary?.current_weight_kg || 77.53);
  const [newBf, setNewBf] = useState<number>(15.0);
  const [savingWeight, setSavingWeight] = useState(false);

  const [focusPreset, setFocusPreset] = useState<FocusPreset>('all');
  const [manageOpen, setManageOpen] = useState(false);
  const [visibleCards, setVisibleCards] = useState<Record<CardId, boolean>>(DEFAULT_VISIBLE);
  const [collapsedSections, setCollapsedSections] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            setVisibleCards((prev) => ({ ...prev, ...parsed }));
          }
        }
      } catch {
        // Ignore storage read failures
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const persistVisible = (next: Record<CardId, boolean>) => {
    setVisibleCards(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write failures
    }
  };

  const toggleCardVisibility = (id: CardId) => {
    setFocusPreset('all');
    persistVisible({ ...visibleCards, [id]: !visibleCards[id] });
  };

  const applyFocusPreset = (preset: FocusPreset) => {
    setFocusPreset(preset);
    if (preset === 'all') {
      persistVisible(DEFAULT_VISIBLE);
    } else if (preset === 'trends') {
      persistVisible({ kpis: true, trends: true, frequency: true, muscles: false, performance: false, schedule: false });
    } else if (preset === 'strength') {
      persistVisible({ kpis: true, trends: false, frequency: true, muscles: true, performance: true, schedule: false });
    } else if (preset === 'schedule') {
      persistVisible({ kpis: true, trends: false, frequency: false, muscles: false, performance: false, schedule: true });
    }
  };

  const toggleSectionCollapse = (key: string) => {
    setCollapsedSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hiddenCount = CARD_META.filter((c) => !visibleCards[c.id]).length;

  const { program, summary, days, weight_log, volume_trend, measurements_log, cardio_log } = data;

  const handleSaveWeight = async () => {
    if (!newWeight) return;
    setSavingWeight(true);
    try {
      await api.logWeight(newWeight, newBf);
      setIsWeightModalOpen(false);
      onRefresh?.();
    } catch (err) {
      console.error('Failed to log weight', err);
    } finally {
      setSavingWeight(false);
    }
  };

  return (
    <div className={styles.dashboard}>
      {/* 1. Top Obsidian Command Banner */}
      <PlanHeroBanner
        program={program}
        onOpenPlanSelector={() => setIsPlanModalOpen(true)}
        onOpenLogWeight={() => setIsWeightModalOpen(true)}
      />

      {/* Card Management & Focus Toolbar */}
      <div className={styles.cardManagerBar}>
        <div className={styles.cardManagerLeft}>
          <span className={styles.cardManagerEyebrow}>View Focus</span>
          <div className={styles.filterTabs}>
            {(
              [
                { id: 'all', label: 'All Panels' },
                { id: 'trends', label: 'Trends & Load' },
                { id: 'strength', label: 'Strength & Muscles' },
                { id: 'schedule', label: 'Daily Schedule' },
              ] as { id: FocusPreset; label: string }[]
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`${styles.filterBtn} ${focusPreset === preset.id ? styles.filterBtnActive : ''}`}
                onClick={() => applyFocusPreset(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.cardManagerActions}>
          <button
            type="button"
            className={`${styles.manageBtn} ${manageOpen ? styles.manageBtnActive : ''}`}
            onClick={() => setManageOpen((v) => !v)}
          >
            <SlidersHorizontal size={14} />
            <span>
              Manage Cards{hiddenCount > 0 ? ` (${CARD_META.length - hiddenCount}/${CARD_META.length})` : ''}
            </span>
            {manageOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>

          {hiddenCount > 0 && (
            <button
              type="button"
              className={styles.resetLayoutBtn}
              onClick={() => applyFocusPreset('all')}
              title="Show all cards"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {manageOpen && (
        <div className={styles.cardManagerDrawer}>
          <span className={styles.cardManagerDrawerTitle}>Toggle visible dashboard cards:</span>
          <div className={styles.cardToggleGrid}>
            {CARD_META.map((card) => {
              const active = visibleCards[card.id];
              return (
                <button
                  key={card.id}
                  type="button"
                  className={`${styles.cardToggleChip} ${active ? styles.cardToggleChipOn : styles.cardToggleChipOff}`}
                  onClick={() => toggleCardVisibility(card.id)}
                >
                  {active ? <Eye size={13} /> : <EyeOff size={13} />}
                  <span>{card.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Top 4 Metric Cards */}
      {visibleCards.kpis && (
        <PlanMetricCards
          summary={summary}
          program={program}
        />
      )}

      {/* 3. Middle Section: Weekly Trends Chart + Training Frequency */}
      {(visibleCards.trends || visibleCards.frequency) && (
        <div className={visibleCards.trends && visibleCards.frequency ? styles.midSectionGrid : styles.singleColumnGrid}>
          {visibleCards.trends && (
            <div className={styles.managedCardWrap}>
              <WorkoutTrendsChart
                weightLog={weight_log || []}
                volumeTrend={volume_trend || []}
                measurementsLog={measurements_log || []}
                cardioLog={cardio_log || []}
                days={days || []}
                startWeight={program.start_weight_kg}
                targetWeight={program.target_weight_kg}
              />
            </div>
          )}

          {visibleCards.frequency && (
            <TrainingFrequencyCard
              summary={summary}
            />
          )}
        </div>
      )}

      {/* 4. Bottom Section: Muscle Group Breakdown + Exercise Stats & Performance Table */}
      {(visibleCards.muscles || visibleCards.performance) && (
        <div className={visibleCards.muscles && visibleCards.performance ? styles.botSectionGrid : styles.singleColumnGrid}>
          {visibleCards.muscles && (
            <MuscleBreakdownCard
              muscleBreakdown={summary.muscle_breakdown || []}
            />
          )}

          {visibleCards.performance && (
            <ExercisePerformanceTable
              exerciseStats={summary.exercise_stats || []}
            />
          )}
        </div>
      )}

      {/* 5. Day by Day Plan Schedule & Completed Workouts (Collapsible) */}
      {visibleCards.schedule && (
        <div className={styles.collapsibleBlock}>
          {collapsedSections.schedule ? (
            <button
              type="button"
              className={styles.collapsedBanner}
              onClick={() => toggleSectionCollapse('schedule')}
            >
              <span>Plan Schedule &amp; Completed Workouts ({days?.length || 0} days)</span>
              <span className={styles.collapsedBannerAction}>
                Expand <ChevronDown size={14} />
              </span>
            </button>
          ) : (
            <div style={{ position: 'relative' }}>
              <PlanScheduleSection
                days={days || []}
                currentDay={program.current_day || 1}
              />
              <button
                type="button"
                className={styles.collapseCornerBtn}
                onClick={() => toggleSectionCollapse('schedule')}
                title="Collapse schedule card"
                aria-label="Collapse schedule card"
              >
                <ChevronUp size={14} />
                <span>Minimize</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal: Change Plan */}
      <PlanSelectorModal
        isOpen={isPlanModalOpen}
        onClose={() => setIsPlanModalOpen(false)}
        onSuccess={() => {
          setIsPlanModalOpen(false);
          onRefresh?.();
        }}
      />

      {/* Modal: Log Fasted Weight */}
      <Modal
        isOpen={isWeightModalOpen}
        onClose={() => setIsWeightModalOpen(false)}
        title="Log Morning Fasted Weigh-In"
      >
        <div className={styles.modalForm}>
          <div>
            <label className={styles.modalLabel}>
              Scale Weight (kg)
            </label>
            <input
              type="number"
              step="0.05"
              value={newWeight}
              onChange={(e) => setNewWeight(parseFloat(e.target.value) || 0)}
              className={styles.modalInput}
            />
          </div>

          <div>
            <label className={styles.modalLabel}>
              Body Fat % (Optional)
            </label>
            <input
              type="number"
              step="0.1"
              value={newBf}
              onChange={(e) => setNewBf(parseFloat(e.target.value) || 0)}
              className={styles.modalInput}
            />
          </div>

          <div className={styles.modalFooter}>
            <button
              type="button"
              className={styles.modalCancelBtn}
              onClick={() => setIsWeightModalOpen(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className={styles.primaryActionBtn}
              onClick={handleSaveWeight}
              disabled={savingWeight}
            >
              {savingWeight ? 'Saving...' : 'Save Weigh-In'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
