'use client';

import React from 'react';
import Link from 'next/link';
import { Apple, Check, ChevronRight, Flame, Plus, Soup, Utensils } from 'lucide-react';
import styles from '@/app/(app)/today/today.module.css';

type MealType = 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK';

interface MealSlotSummary {
  calories: number;
  logged: boolean;
  count: number;
}

interface TodayNutritionCardProps {
  calLeft: number;
  calPct: number;
  proConsumed: number;
  proTarget: number;
  proPct: number;
  carbConsumed: number;
  carbTarget: number;
  carbPct: number;
  fatConsumed: number;
  fatTarget: number;
  fatPct: number;
  mealsMap: Record<string, MealSlotSummary>;
  onSelectMealType: (type: MealType) => void;
  isViewingDifferentDate?: boolean;
}

const MEAL_CARDS: Array<{
  type: MealType;
  label: string;
  bg: string;
  color: string;
  icon: 'flame' | 'soup' | 'apple';
}> = [
  { type: 'BREAKFAST', label: 'Breakfast', bg: 'var(--chip-calories)', color: 'var(--color-calories)', icon: 'flame' },
  { type: 'LUNCH', label: 'Lunch', bg: 'var(--color-primary-tint)', color: 'var(--color-primary)', icon: 'soup' },
  { type: 'DINNER', label: 'Dinner', bg: '#FFF1F2', color: '#E11D48', icon: 'soup' },
  { type: 'SNACK', label: 'Snacks', bg: '#FFF1F2', color: '#E11D48', icon: 'apple' },
];

export function TodayNutritionCard({
  calLeft,
  calPct,
  proConsumed,
  proTarget,
  proPct,
  carbConsumed,
  carbTarget,
  carbPct,
  fatConsumed,
  fatTarget,
  fatPct,
  mealsMap,
  onSelectMealType,
  isViewingDifferentDate = false,
}: TodayNutritionCardProps) {
  const donutRadius = 45;
  const circumference = 2 * Math.PI * donutRadius;
  const donutOffset = circumference - (circumference * Math.min(100, calPct)) / 100;

  return (
    <div className={styles.panelCard}>
      <div className={styles.panelCardHeader}>
        <div className={styles.panelTitleGroup}>
          <div className={`${styles.panelIconWrap} ${styles.panelIconNutrition}`}>
            <Utensils size={16} strokeWidth={2.4} />
          </div>
          <h4 className={styles.panelTitle}>Nutrition</h4>
        </div>
        <Link href="/nutrition" className={styles.panelHeaderRight} title="Open Nutrition Hub">
          <ChevronRight size={18} />
        </Link>
      </div>

      <h3 className={styles.nutritionHeadline}>
        {calLeft.toLocaleString()} kcal left{isViewingDifferentDate ? '' : ' today'}
      </h3>

      <div className={styles.nutritionHeroRow}>
        <div className={styles.donutContainer}>
          <svg className={styles.donutSvg} viewBox="0 0 100 100">
            <circle
              className={styles.donutBg}
              cx="50"
              cy="50"
              r={donutRadius}
              fill="transparent"
              strokeWidth="10"
            />
            <circle
              className={styles.donutProgress}
              cx="50"
              cy="50"
              r={donutRadius}
              fill="transparent"
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={donutOffset}
            />
          </svg>
          <div className={styles.donutCenterText}>
            <span className={styles.donutValue}>{calLeft.toLocaleString()}</span>
            <span className={styles.donutLabel}>kcal left</span>
          </div>
        </div>

        <div className={styles.macroBarsColumn}>
          <div className={styles.macroBarItem}>
            <div className={styles.macroBarItemHeader}>
              <span className={styles.macroBarItemLabel}>Protein</span>
              <span className={styles.macroBarItemValue}>
                {proConsumed} / {proTarget} g
              </span>
            </div>
            <div className={styles.macroMiniTrack}>
              <div className={styles.macroBarFillProtein} style={{ width: `${proPct}%` }} />
            </div>
          </div>

          <div className={styles.macroBarItem}>
            <div className={styles.macroBarItemHeader}>
              <span className={styles.macroBarItemLabel}>Carbs</span>
              <span className={styles.macroBarItemValue}>
                {carbConsumed} / {carbTarget} g
              </span>
            </div>
            <div className={styles.macroMiniTrack}>
              <div className={styles.macroBarFillCarbs} style={{ width: `${carbPct}%` }} />
            </div>
          </div>

          <div className={styles.macroBarItem}>
            <div className={styles.macroBarItemHeader}>
              <span className={styles.macroBarItemLabel}>Fat</span>
              <span className={styles.macroBarItemValue}>
                {fatConsumed} / {fatTarget} g
              </span>
            </div>
            <div className={styles.macroMiniTrack}>
              <div className={styles.macroBarFillFat} style={{ width: `${fatPct}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className={styles.mealsGrid}>
        {MEAL_CARDS.map((card) => {
          const slot = mealsMap[card.type] ?? { calories: 0, logged: false, count: 0 };
          return (
            <div
              key={card.type}
              className={styles.mealCard}
              onClick={() => onSelectMealType(card.type)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSelectMealType(card.type);
              }}
              title={slot.logged ? `View ${card.label} details` : `Log ${card.label}`}
            >
              <div className={styles.mealIconWrap} style={{ background: card.bg, color: card.color }}>
                {card.icon === 'flame' ? (
                  <Flame size={14} strokeWidth={2.4} />
                ) : card.icon === 'apple' ? (
                  <Apple size={14} strokeWidth={2.4} />
                ) : (
                  <Soup size={14} strokeWidth={2.4} />
                )}
              </div>
              <span className={styles.mealName}>{card.label}</span>
              <span className={styles.mealCalories}>{slot.calories} kcal</span>
              <div
                className={`${styles.mealStatusCircle} ${
                  slot.logged ? styles.mealStatusLogged : styles.mealStatusAdd
                }`}
              >
                {slot.logged ? <Check size={11} strokeWidth={3} /> : <Plus size={11} />}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
