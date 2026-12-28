'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Play,
  Plus,
  Droplets,
  CalendarDays,
  Utensils,
  Ruler,
  Dumbbell,
  Award,
  Settings,
  X,
} from 'lucide-react';
import { DASH_EASE } from './DashboardMotion';
import styles from '@/app/(app)/page.module.css';

interface CommandAction {
  id: string;
  label: string;
  group: 'Quick Actions' | 'Navigate';
  keywords: string;
  icon: typeof Search;
  onSelect: () => void;
}

interface DashboardCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (path: string) => void;
  onQuickCheckIn: () => void;
  onAddWater: () => void;
  onOpenPlanModal: () => void;
}

export const DashboardCommandPalette: React.FC<DashboardCommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onQuickCheckIn,
  onAddWater,
  onOpenPlanModal,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const actions = useMemo<CommandAction[]>(
    () => [
      {
        id: 'start-workout',
        label: 'Start Active Workout',
        group: 'Quick Actions',
        keywords: 'train gym log lift exercise session',
        icon: Play,
        onSelect: () => onNavigate('/workouts/active'),
      },
      {
        id: 'quick-checkin',
        label: 'Quick Check-in (Weight, Steps, Sleep)',
        group: 'Quick Actions',
        keywords: 'sleep weight steps energy readiness check in',
        icon: Plus,
        onSelect: onQuickCheckIn,
      },
      {
        id: 'add-water',
        label: 'Log +250 ml Water',
        group: 'Quick Actions',
        keywords: 'hydration water drink ml',
        icon: Droplets,
        onSelect: onAddWater,
      },
      {
        id: 'plan-modal',
        label: 'Change or View Fitness Program',
        group: 'Quick Actions',
        keywords: 'program plan switch split',
        icon: CalendarDays,
        onSelect: onOpenPlanModal,
      },
      {
        id: 'nav-nutrition',
        label: 'Nutrition & Macros',
        group: 'Navigate',
        keywords: 'food calories protein carbs fat meals',
        icon: Utensils,
        onSelect: () => onNavigate('/nutrition'),
      },
      {
        id: 'nav-measurements',
        label: 'Body Measurements & Weight Trend',
        group: 'Navigate',
        keywords: 'waist weight body fat muscle',
        icon: Ruler,
        onSelect: () => onNavigate('/measurements'),
      },
      {
        id: 'nav-exercises',
        label: 'Exercise Library',
        group: 'Navigate',
        keywords: 'lifts movements bench squat deadlift',
        icon: Dumbbell,
        onSelect: () => onNavigate('/exercises'),
      },
      {
        id: 'nav-review',
        label: 'Weekly Review & Milestones',
        group: 'Navigate',
        keywords: 'review progress goals milestones',
        icon: Award,
        onSelect: () => onNavigate('/review'),
      },
      {
        id: 'nav-settings',
        label: 'Profile & Settings',
        group: 'Navigate',
        keywords: 'account profile preferences goals',
        icon: Settings,
        onSelect: () => onNavigate('/settings'),
      },
    ],
    [onNavigate, onQuickCheckIn, onAddWater, onOpenPlanModal]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.cmdBackdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
        >
          <motion.div
            className={styles.cmdDialog}
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.2, ease: DASH_EASE }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard quick search"
          >
            <div className={styles.cmdInputRow}>
              <Search size={17} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search actions, pages, or metrics..."
                className={styles.cmdInput}
                autoFocus
              />
              <button type="button" onClick={onClose} className={styles.cmdCloseBtn} aria-label="Close search">
                <X size={16} />
              </button>
            </div>

            <div className={styles.cmdList}>
              {filtered.length === 0 ? (
                <div className={styles.cmdEmpty}>No matching actions found.</div>
              ) : (
                filtered.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={styles.cmdItem}
                      onClick={() => {
                        onClose();
                        setQuery('');
                        item.onSelect();
                      }}
                    >
                      <span className={styles.cmdItemIcon}>
                        <Icon size={15} />
                      </span>
                      <span className={styles.cmdItemLabel}>{item.label}</span>
                      <span className={styles.cmdItemGroup}>{item.group}</span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
