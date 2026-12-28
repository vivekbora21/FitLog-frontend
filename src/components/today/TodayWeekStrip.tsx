'use client';

import React from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import type { ProgramDay } from '@/lib/types';
import styles from '@/app/(app)/today/today.module.css';

export interface WeekDayStripItem {
  date: string;
  dayOfMonth: number;
  dayName: string;
}

function getShortTrainingFocus(label?: string): string {
  if (!label) return '';
  const lower = label.toLowerCase();
  if (lower.includes('rest')) return 'Rest';
  if (lower.includes('chest') || lower.includes('push')) return 'Push';
  if (lower.includes('back') || lower.includes('pull')) return 'Pull';
  if (lower.includes('leg') || lower.includes('quad')) return 'Legs';
  if (lower.includes('shoulder')) return 'Shoulders';
  if (lower.includes('upper')) return 'Upper';
  if (lower.includes('full body') || lower.includes('pump')) return 'Full Body';
  if (lower.includes('arm')) return 'Arms';
  return '';
}

interface TodayWeekStripProps {
  weekNumber: number;
  formattedWeekRange: string;
  weekDays: WeekDayStripItem[];
  planDaysMap: Record<string, ProgramDay>;
  targetDateStr: string;
  todayStr: string;
  isViewingDifferentDate: boolean;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onJumpToday: () => void;
  onSelectDate: (date: string) => void;
}

export function TodayWeekStrip({
  weekNumber,
  formattedWeekRange,
  weekDays,
  planDaysMap,
  targetDateStr,
  todayStr,
  isViewingDifferentDate,
  onPrevWeek,
  onNextWeek,
  onJumpToday,
  onSelectDate,
}: TodayWeekStripProps) {
  return (
    <section className={styles.weekStripCard} aria-label="7-Day Athletic Week Calendar">
      <div className={styles.weekStripHeader}>
        <div className={styles.weekTitleInfo}>
          <span className={styles.weekBadge}>WEEK {weekNumber}</span>
          <span className={styles.weekRangeText}>{formattedWeekRange}</span>
        </div>

        <div className={styles.weekNavGroup}>
          <button
            type="button"
            onClick={onPrevWeek}
            className={styles.weekNavBtn}
            title="Previous Week"
          >
            <ChevronLeft size={15} />
            <span>Prev Week</span>
          </button>

          {isViewingDifferentDate && (
            <button
              type="button"
              onClick={onJumpToday}
              className={styles.weekJumpTodayBtn}
              title="Jump to Today"
            >
              <RotateCcw size={13} />
              <span>Today</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNextWeek}
            className={styles.weekNavBtn}
            title="Next Week"
          >
            <span>Next Week</span>
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className={styles.weekDaysGrid}>
        {weekDays.map((wd) => {
          const planDay = planDaysMap[wd.date];
          const isCompleted =
            planDay?.status === 'COMPLETED' || Boolean(planDay?.completed_session_id);
          const isRest =
            planDay?.status === 'REST' ||
            (planDay?.label && planDay.label.toLowerCase().includes('rest'));
          const isMissed = !isCompleted && planDay?.status === 'MISSED';
          const isSelected = wd.date === targetDateStr;
          const isToday = wd.date === todayStr;
          const shortFocus = getShortTrainingFocus(planDay?.label);

          return (
            <div
              key={wd.date}
              onClick={() => onSelectDate(wd.date)}
              className={`${styles.weekDayCard} ${isMissed ? styles.weekDayCardMissed : ''} ${isSelected ? styles.weekDayCardActive : ''}`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') onSelectDate(wd.date);
              }}
              title={`${wd.dayName}, ${wd.date} — ${planDay?.label || (isRest ? 'Rest Day' : 'Scheduled')}`}
            >
              {isToday && <span className={styles.todayIndicatorDot} title="Today" />}
              <span className={styles.dayCardName}>{wd.dayName}</span>
              <span className={styles.dayCardNumber}>{wd.dayOfMonth}</span>

              <div className={styles.dayCardStatus}>
                {isCompleted ? (
                  <span className={styles.statusBadgeCompleted} title="Completed Workout">
                    <Check size={10} strokeWidth={3} />
                    <span>Done</span>
                  </span>
                ) : isRest ? (
                  <span className={styles.statusBadgeRest} title="Rest & Active Recovery">
                    REST
                  </span>
                ) : isMissed ? (
                  <span className={styles.statusBadgeMissed} title="Missed Workout">
                    MISSED
                  </span>
                ) : shortFocus ? (
                  <span className={styles.statusBadgeFocus} title={planDay?.label || 'Scheduled Workout'}>
                    {shortFocus}
                  </span>
                ) : planDay?.day_number ? (
                  <span className={styles.statusBadgeFocus}>D{planDay.day_number}</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
