'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Dumbbell,
  Utensils,
  Moon,
  Trophy,
  ArrowRight,
  Droplets,
} from 'lucide-react';
import { DASH_EASE } from './DashboardMotion';
import styles from '@/app/(app)/page.module.css';

export type InsightCategory = 'All' | 'Training' | 'Nutrition' | 'Recovery' | 'Achievements';

interface FitnessInsightItem {
  id: string;
  category: Exclude<InsightCategory, 'All'>;
  title: string;
  detail: string;
  tone: 'emerald' | 'amber' | 'sky' | 'violet';
  actionLabel: string;
  href?: string;
  onAction?: () => void;
}

interface FitnessInsightsCardProps {
  workoutsActual: number;
  workoutsTarget: number;
  proteinConsumed: number;
  proteinTarget: number;
  caloriesConsumed: number;
  caloriesTarget: number;
  waterConsumedMl: number;
  waterTargetMl: number;
  sleepHours: number | null;
  weeklyWeightChange: number | null;
  recentPrName?: string | null;
  recentPrWeight?: number | null;
  onNavigate: (path: string) => void;
  onOpenCheckIn: () => void;
  onAddWater: () => void;
}

const CATEGORIES: InsightCategory[] = ['All', 'Training', 'Nutrition', 'Recovery', 'Achievements'];

export const FitnessInsightsCard: React.FC<FitnessInsightsCardProps> = ({
  workoutsActual,
  workoutsTarget,
  proteinConsumed,
  proteinTarget,
  caloriesConsumed,
  caloriesTarget,
  waterConsumedMl,
  waterTargetMl,
  sleepHours,
  weeklyWeightChange,
  recentPrName,
  recentPrWeight,
  onNavigate,
  onOpenCheckIn,
  onAddWater,
}) => {
  const [activeCategory, setActiveCategory] = useState<InsightCategory>('All');

  const insights = useMemo<FitnessInsightItem[]>(() => {
    const items: FitnessInsightItem[] = [];

    if (workoutsTarget > 0) {
      if (workoutsActual >= workoutsTarget) {
        items.push({
          id: 'workout-goal-met',
          category: 'Achievements',
          title: `Weekly goal hit (${workoutsActual}/${workoutsTarget} workouts)`,
          detail: 'You completed every planned workout for the week. Focus on recovery and mobility.',
          tone: 'emerald',
          actionLabel: 'View Workouts',
          href: '/workouts',
        });
      } else {
        items.push({
          id: 'workout-progress',
          category: 'Training',
          title: `You completed ${workoutsActual} of ${workoutsTarget} planned workouts`,
          detail: `${workoutsTarget - workoutsActual} remaining session(s) to hit your weekly target.`,
          tone: workoutsActual === 0 ? 'amber' : 'sky',
          actionLabel: 'Start Session',
          href: '/workouts/active',
        });
      }
    }

    if (proteinTarget > 0) {
      const pct = Math.round((proteinConsumed / proteinTarget) * 100);
      if (proteinConsumed === 0) {
        items.push({
          id: 'protein-missing',
          category: 'Nutrition',
          title: 'Protein intake not logged yet today',
          detail: `Your daily target is ${Math.round(proteinTarget)} g to support muscle recovery.`,
          tone: 'amber',
          actionLabel: 'Log Meal',
          href: '/nutrition',
        });
      } else if (pct < 85) {
        items.push({
          id: 'protein-low',
          category: 'Nutrition',
          title: 'Your protein intake is below your daily target',
          detail: `${Math.round(proteinConsumed)} g / ${Math.round(proteinTarget)} g (${pct}%). ${Math.round(proteinTarget - proteinConsumed)} g remaining.`,
          tone: 'amber',
          actionLabel: 'Open Nutrition',
          href: '/nutrition',
        });
      } else {
        items.push({
          id: 'protein-hit',
          category: 'Nutrition',
          title: `Strong protein adherence (${pct}%)`,
          detail: `${Math.round(proteinConsumed)} g of ${Math.round(proteinTarget)} g logged today.`,
          tone: 'emerald',
          actionLabel: 'View Macros',
          href: '/nutrition',
        });
      }
    }

    if (caloriesTarget > 0 && caloriesConsumed > caloriesTarget) {
      items.push({
        id: 'calories-over',
        category: 'Nutrition',
        title: `Calories are ${Math.round(caloriesConsumed - caloriesTarget).toLocaleString()} kcal above target`,
        detail: `Logged ${Math.round(caloriesConsumed).toLocaleString()} / ${Math.round(caloriesTarget).toLocaleString()} kcal today.`,
        tone: 'amber',
        actionLabel: 'Review Log',
        href: '/nutrition',
      });
    }

    if (waterConsumedMl === 0) {
      items.push({
        id: 'water-empty',
        category: 'Recovery',
        title: 'You have not logged your hydration today',
        detail: `Target: ${waterTargetMl.toLocaleString()} ml. Start with a quick +250 ml log.`,
        tone: 'sky',
        actionLabel: '+250 ml',
        onAction: onAddWater,
      });
    }

    if (sleepHours == null || sleepHours === 0) {
      items.push({
        id: 'sleep-missing',
        category: 'Recovery',
        title: 'Sleep duration not logged today',
        detail: 'Check in with your sleep hours and energy level to unlock Daily Readiness.',
        tone: 'violet',
        actionLabel: 'Log Sleep',
        onAction: onOpenCheckIn,
      });
    }

    if (weeklyWeightChange != null && Math.abs(weeklyWeightChange) >= 0.1) {
      const dir = weeklyWeightChange < 0 ? 'decreased' : 'increased';
      items.push({
        id: 'weight-trend',
        category: 'Training',
        title: `Average weight ${dir} by ${Math.abs(weeklyWeightChange).toFixed(2)} kg`,
        detail: 'Based on your latest recorded weigh-ins compared with last week.',
        tone: 'emerald',
        actionLabel: 'View Trend',
        href: '/measurements',
      });
    }

    if (recentPrName && recentPrWeight) {
      items.push({
        id: 'recent-pr',
        category: 'Achievements',
        title: `New personal record: ${recentPrName}`,
        detail: `Top recorded lift at ${recentPrWeight} kg. Keep building progressive overload.`,
        tone: 'emerald',
        actionLabel: 'View PRs',
        href: '/workouts',
      });
    }

    return items;
  }, [
    workoutsActual,
    workoutsTarget,
    proteinConsumed,
    proteinTarget,
    caloriesConsumed,
    caloriesTarget,
    waterConsumedMl,
    waterTargetMl,
    sleepHours,
    weeklyWeightChange,
    recentPrName,
    recentPrWeight,
    onAddWater,
    onOpenCheckIn,
  ]);

  const filtered =
    activeCategory === 'All' ? insights : insights.filter((i) => i.category === activeCategory);

  const getIcon = (cat: Exclude<InsightCategory, 'All'>, id: string) => {
    if (id === 'water-empty') return Droplets;
    switch (cat) {
      case 'Training':
        return Dumbbell;
      case 'Nutrition':
        return Utensils;
      case 'Recovery':
        return Moon;
      case 'Achievements':
        return Trophy;
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader} style={{ flexWrap: 'wrap', gap: '0.6rem' }}>
        <span className={styles.cardTitle}>
          <Sparkles size={18} className={styles.cardIcon} />
          Personal Insights
        </span>

        <div className={styles.insightFilterRow} role="tablist" aria-label="Filter insights">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat}
              onClick={() => setActiveCategory(cat)}
              className={`${styles.insightTab} ${activeCategory === cat ? styles.insightTabActive : ''}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.insightList}>
        <AnimatePresence mode="popLayout">
          {filtered.length > 0 ? (
            filtered.slice(0, 4).map((item) => {
              const Icon = getIcon(item.category, item.id);
              return (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.24, ease: DASH_EASE }}
                  className={styles.insightItem}
                >
                  <span className={`${styles.insightIcon} ${styles[`insightTone_${item.tone}`]}`}>
                    <Icon size={15} />
                  </span>
                  <div className={styles.insightText}>
                    <div className={styles.insightTitle}>{item.title}</div>
                    <div className={styles.insightDetail}>{item.detail}</div>
                  </div>
                  <button
                    type="button"
                    className={styles.insightActionBtn}
                    onClick={() => {
                      if (item.onAction) {
                        item.onAction();
                      } else if (item.href) {
                        onNavigate(item.href);
                      }
                    }}
                  >
                    <span>{item.actionLabel}</span>
                    <ArrowRight size={12} />
                  </button>
                </motion.div>
              );
            })
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={styles.insightEmpty}
            >
              No {activeCategory.toLowerCase()} insights right now — keep logging your sessions and daily check-ins.
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
