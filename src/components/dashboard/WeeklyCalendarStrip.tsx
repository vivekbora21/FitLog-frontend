'use client';

import React, { useMemo, useState } from 'react';
import { CalendarDays, Check, Moon, SkipForward, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { CalendarDayInfo } from '@/lib/types';
import styles from '@/app/(app)/page.module.css';

interface WeeklyCalendarStripProps {
  calendarDays?: Record<string, CalendarDayInfo>;
  activityHeatmap?: Record<string, number>;
  workoutsThisWeekActual: number;
  workoutsThisWeekTarget: number;
  onUpdateDayStatus: (date: string, status: 'COMPLETED' | 'REST' | 'SKIPPED' | 'CLEAR') => Promise<void>;
}

function toLocalDateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const WeeklyCalendarStrip: React.FC<WeeklyCalendarStripProps> = ({
  calendarDays = {},
  activityHeatmap = {},
  workoutsThisWeekActual,
  workoutsThisWeekTarget,
  onUpdateDayStatus,
}) => {
  const todayKey = useMemo(() => toLocalDateKey(new Date()), []);
  const [selectedDate, setSelectedDate] = useState<string>(todayKey);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const weekDays = useMemo(() => {
    const now = new Date();
    const mondayOffset = (now.getDay() + 6) % 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const key = toLocalDateKey(d);
      const info = calendarDays[key];
      return {
        key,
        dayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        fullLabel: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        isToday: key === todayKey,
        status: info?.status || 'UPCOMING',
        info,
      };
    });
  }, [calendarDays, todayKey]);

  const heatmapCells = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 90 }, (_, idx) => {
      const daysAgo = 89 - idx;
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
      const key = toLocalDateKey(d);
      const count = activityHeatmap[key] || 0;
      return {
        key,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        count,
      };
    });
  }, [activityHeatmap]);

  const loggedDaysCount = useMemo(
    () =>
      weekDays.filter(
        (d) =>
          d.status === 'COMPLETED' ||
          d.status === 'REST' ||
          (d.info?.steps != null && d.info.steps > 0) ||
          (d.info?.sleep_hours != null && d.info.sleep_hours > 0)
      ).length,
    [weekDays]
  );

  const activeDay = weekDays.find((d) => d.key === selectedDate) || weekDays.find((d) => d.isToday) || weekDays[0];

  const handleStatusClick = async (status: 'COMPLETED' | 'REST' | 'SKIPPED' | 'CLEAR') => {
    if (!activeDay || updatingStatus) return;
    setUpdatingStatus(true);
    try {
      await onUpdateDayStatus(activeDay.key, status);
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <section className={styles.card} aria-label="Weekly consistency and 90-day activity heatmap">
      <div className={styles.cardHeader} style={{ marginBottom: '0.75rem' }}>
        <div className={styles.cardTitleGroup}>
          <span className={styles.cardTitle}>
            <CalendarDays size={18} className={styles.cardIcon} />
            This Week&apos;s Consistency
          </span>
          <span className={`${styles.summaryPill} tabular-nums`}>
            {workoutsThisWeekActual}/{workoutsThisWeekTarget} sessions · {loggedDaysCount}d active
          </span>
        </div>

        <button
          type="button"
          className={styles.timeDropdown}
          onClick={() => setShowHeatmap((v) => !v)}
          aria-expanded={showHeatmap}
        >
          <span>90-Day Heatmap</span>
          {showHeatmap ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </button>
      </div>

      {/* 7-Day Mon-Sun Strip */}
      <div className={styles.weekStripGrid}>
        {weekDays.map((day) => {
          const isSelected = day.key === activeDay.key;
          const statusClass =
            day.status === 'COMPLETED'
              ? styles.dayDotCompleted
              : day.status === 'REST'
                ? styles.dayDotRest
                : day.status === 'SKIPPED'
                  ? styles.dayDotSkipped
                  : styles.dayDotUpcoming;
          const statusText =
            day.status === 'COMPLETED'
              ? 'Done'
              : day.status === 'REST'
                ? 'Rest'
                : day.status === 'SKIPPED'
                  ? 'Skip'
                  : 'Plan';

          return (
            <button
              key={day.key}
              type="button"
              onClick={() => setSelectedDate(day.key)}
              className={`${styles.weekDayBtn} ${isSelected ? styles.weekDayBtnActive : ''} ${day.isToday ? styles.weekDayBtnToday : ''}`}
              aria-pressed={isSelected}
            >
              <span className={styles.weekDayShort}>
                {day.dayShort}
                {day.isToday ? ' ·' : ''}
              </span>
              <span className={`${styles.weekDayNum} tabular-nums`}>{day.dayNum}</span>
              <span className={styles.weekDayStatusRow}>
                <span className={`${styles.weekDayDot} ${statusClass}`} aria-hidden="true" />
                <span className={styles.weekDayStatusText}>{statusText}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Day Detail & Quick Status */}
      {activeDay && (
        <div className={styles.dayDetailBar}>
          <div className={styles.dayDetailInfo}>
            <div className={styles.dayDetailTitle}>
              {activeDay.fullLabel} —{' '}
              {activeDay.info?.workout_title ||
                activeDay.info?.program_day?.label ||
                (activeDay.status === 'REST' ? 'Rest & Recovery' : 'No workout logged')}
            </div>
            <div className={`${styles.dayDetailMeta} tabular-nums`}>
              <span>Status: <strong>{activeDay.status}</strong></span>
              {(activeDay.info?.duration_min ?? 0) > 0 && <span> · {activeDay.info?.duration_min} min</span>}
              {(activeDay.info?.volume_kg ?? 0) > 0 && <span> · {Math.round(activeDay.info!.volume_kg).toLocaleString()} kg vol</span>}
              {activeDay.info?.steps != null && <span> · {activeDay.info.steps.toLocaleString()} steps</span>}
              {activeDay.info?.sleep_hours != null && <span> · {activeDay.info.sleep_hours}h sleep</span>}
            </div>
          </div>

          <div className={styles.dayDetailActions}>
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleStatusClick('COMPLETED')}
              className={styles.dayActionBtn}
            >
              <Check size={12} />
              <span>Done</span>
            </button>
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleStatusClick('REST')}
              className={styles.dayActionBtn}
            >
              <Moon size={12} />
              <span>Rest</span>
            </button>
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleStatusClick('SKIPPED')}
              className={styles.dayActionBtn}
            >
              <SkipForward size={12} />
              <span>Skip</span>
            </button>
            {activeDay.status !== 'UPCOMING' && !activeDay.info?.has_workout && (
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleStatusClick('CLEAR')}
                className={styles.dayActionBtn}
                title="Reset day status"
              >
                <RotateCcw size={12} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Collapsible 90-Day Heatmap */}
      {showHeatmap && (
        <div className={styles.heatmapDrawer}>
          <div className={styles.heatmapHeader}>
            <span>Last 90 Days Activity Density (Workouts &amp; Cardio)</span>
            <div className={styles.heatmapLegend}>
              <span>Less</span>
              <span className={`${styles.heatCell} ${styles.heat0}`} />
              <span className={`${styles.heatCell} ${styles.heat1}`} />
              <span className={`${styles.heatCell} ${styles.heat2}`} />
              <span className={`${styles.heatCell} ${styles.heat3}`} />
              <span>More</span>
            </div>
          </div>
          <div className={styles.heatmapGrid}>
            {heatmapCells.map((cell) => {
              const levelClass =
                cell.count >= 3
                  ? styles.heat3
                  : cell.count === 2
                    ? styles.heat2
                    : cell.count === 1
                      ? styles.heat1
                      : styles.heat0;
              return (
                <div
                  key={cell.key}
                  className={`${styles.heatCell} ${levelClass}`}
                  title={`${cell.label}: ${cell.count} ${cell.count === 1 ? 'activity' : 'activities'}`}
                />
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
