'use client';

import React from 'react';
import { Dumbbell, ChevronDown } from 'lucide-react';
import { JourneySummary } from '@/lib/types';
import styles from './planHistory.module.css';

interface TrainingFrequencyCardProps {
  summary: JourneySummary;
}

interface WeeklyFrequencyItem {
  label: string;
  workout_count: number;
  volume_kg: number;
  sets_count: number;
  duration_minutes: number;
}

export const TrainingFrequencyCard: React.FC<TrainingFrequencyCardProps> = ({ summary }) => {
  const consistencyPct = summary.consistency_pct ?? 0;
  const totalVolume = summary.total_volume_kg ?? 0;
  const totalSets = summary.total_sets ?? 0;
  const avgDuration = summary.total_workouts
    ? Math.round((summary.total_training_minutes || 0) / summary.total_workouts)
    : 0;

  const weeklyData: WeeklyFrequencyItem[] =
    summary.weekly_frequency && summary.weekly_frequency.length > 0
      ? (summary.weekly_frequency as WeeklyFrequencyItem[])
      : [];

  const maxVolume = Math.max(...weeklyData.map((w: WeeklyFrequencyItem) => w.volume_kg || 0), 1);

  return (
    <div className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleWrap}>
          <div className={styles.metricIconBox}>
            <Dumbbell size={18} />
          </div>
          <div>
            <h2 className={styles.panelTitle}>Training Frequency &amp; Volume</h2>
            <div className={styles.panelSubtitle}>
              Consistency and weekly workload pacing
            </div>
          </div>
        </div>

        <div className={styles.panelMetaBadge}>
          <span>Last 4 weeks</span>
          <ChevronDown size={12} />
        </div>
      </div>

      {/* 4 Stats Summary Row */}
      <div className={styles.freqStatsRow}>
        <div className={styles.freqStatItem}>
          <span className={styles.freqStatLabel}>Consistency</span>
          <span className={`${styles.freqStatValue} ${styles.metricHighlightEmerald}`}>
            {consistencyPct}%
          </span>
        </div>

        <div className={styles.freqStatItem}>
          <span className={styles.freqStatLabel}>Total Volume</span>
          <span className={styles.freqStatValue}>
            {totalVolume.toLocaleString()} kg
          </span>
        </div>

        <div className={styles.freqStatItem}>
          <span className={styles.freqStatLabel}>Avg Duration</span>
          <span className={styles.freqStatValue}>
            {avgDuration} min
          </span>
        </div>

        <div className={styles.freqStatItem}>
          <span className={styles.freqStatLabel}>Total Sets</span>
          <span className={styles.freqStatValue}>
            {totalSets}
          </span>
        </div>
      </div>

      {/* Weekly Bar Chart */}
      <div className={styles.barsContainer}>
        {weeklyData.length === 0 ? (
          <div className={styles.tableEmptyState} style={{ width: '100%' }}>
            No weekly training volume recorded yet.
          </div>
        ) : (
          weeklyData.map((week: WeeklyFrequencyItem, idx: number) => {
            const heightPct = Math.max(15, Math.min(100, Math.round((week.volume_kg / maxVolume) * 100)));
            return (
              <div key={idx} className={styles.barCol}>
                <span className={styles.barValueTag}>
                  {week.volume_kg ? `${Math.round(week.volume_kg / 1000)}k` : '0k'}
                </span>
                <div className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{ height: `${heightPct}%` }}
                    title={`${week.label}: ${week.workout_count} workouts, ${week.volume_kg.toLocaleString()} kg, ${week.sets_count} sets`}
                  />
                </div>
                <span className={styles.barLabelTag}>
                  {week.label}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
