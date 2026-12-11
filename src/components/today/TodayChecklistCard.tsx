'use client';

import React from 'react';
import Link from 'next/link';
import { Check, ChevronRight, Clock, Droplets, Dumbbell, FileText, Utensils, Zap } from 'lucide-react';
import styles from '@/app/app/today/today.module.css';

export type ChecklistKey = 'breakfast' | 'lunch' | 'dinner' | 'snacks' | 'water' | 'workout';

interface TodayChecklistCardProps {
  checklist: Record<ChecklistKey, boolean>;
  completedCount: number;
  checklistPct: number;
  waterTargetMl: number;
  onToggleItem: (key: ChecklistKey) => void;
  onLogFood: () => void;
  onLogWorkout: () => void;
  onLogWater: () => void;
  onAddNote: () => void;
}

export function TodayChecklistCard({
  checklist,
  completedCount,
  checklistPct,
  waterTargetMl,
  onToggleItem,
  onLogFood,
  onLogWorkout,
  onLogWater,
  onAddNote,
}: TodayChecklistCardProps) {
  const items: Array<{ key: ChecklistKey; label: string }> = [
    { key: 'breakfast', label: 'Log breakfast' },
    { key: 'snacks', label: 'Log snacks' },
    { key: 'lunch', label: 'Log lunch' },
    { key: 'water', label: `Drink ${waterTargetMl ? `${waterTargetMl / 1000} L` : '3.5 L'} water` },
    { key: 'dinner', label: 'Log dinner' },
    { key: 'workout', label: 'Complete day workout' },
  ];

  return (
    <>
      <div className={styles.panelCard}>
        <div className={styles.panelCardHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={`${styles.panelIconWrap} ${styles.panelIconChecklist}`}>
              <Clock size={16} strokeWidth={2.4} />
            </div>
            <h4 className={styles.panelTitle}>Daily Checklist</h4>
          </div>
          <div className={styles.checklistHeaderRight}>
            <span className={styles.checklistCount}>{completedCount} / 6</span>
            <div className={styles.checklistMiniBar}>
              <div className={styles.checklistMiniFill} style={{ width: `${checklistPct}%` }} />
            </div>
            <Link href="/app/daily" title="View Daily Lifestyle Log">
              <ChevronRight size={16} color="#94A3B8" />
            </Link>
          </div>
        </div>

        <div className={styles.checklistGrid}>
          {items.map(({ key, label }) => {
            const checked = checklist[key];
            return (
              <div
                key={key}
                className={styles.checklistItem}
                onClick={() => onToggleItem(key)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onToggleItem(key);
                }}
              >
                <div
                  className={`${styles.customCheckbox} ${
                    checked ? styles.checkboxChecked : styles.checkboxUnchecked
                  }`}
                >
                  {checked && <Check size={12} strokeWidth={3} />}
                </div>
                <span
                  className={`${styles.checklistLabel} ${checked ? styles.checklistLabelChecked : ''}`}
                >
                  {label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className={styles.panelCard}>
        <div className={styles.panelCardHeader}>
          <div className={styles.panelTitleGroup}>
            <div className={`${styles.panelIconWrap} ${styles.panelIconQuickActions}`}>
              <Zap size={16} strokeWidth={2.4} />
            </div>
            <h4 className={styles.panelTitle}>Quick Actions</h4>
          </div>
        </div>

        <div className={styles.quickActionsGrid}>
          <button
            type="button"
            onClick={onLogFood}
            className={`${styles.actionTile} ${styles.actionFood}`}
            title="Log meal or food items"
          >
            <Utensils size={18} strokeWidth={2.5} />
            <span className={styles.actionTileLabel}>Log Food</span>
          </button>

          <button
            type="button"
            onClick={onLogWorkout}
            className={`${styles.actionTile} ${styles.actionWorkout}`}
            title="Open Active Workout Logger"
          >
            <Dumbbell size={18} strokeWidth={2.5} />
            <span className={styles.actionTileLabel}>Log Workout</span>
          </button>

          <button
            type="button"
            onClick={onLogWater}
            className={`${styles.actionTile} ${styles.actionWater}`}
            title="Quick Water Logger"
          >
            <Droplets size={18} strokeWidth={2.5} />
            <span className={styles.actionTileLabel}>Log Water</span>
          </button>

          <button
            type="button"
            onClick={onAddNote}
            className={`${styles.actionTile} ${styles.actionNote}`}
            title="Add Daily Note or Reflection"
          >
            <FileText size={18} strokeWidth={2.5} />
            <span className={styles.actionTileLabel}>Add Note</span>
          </button>
        </div>
      </div>
    </>
  );
}
