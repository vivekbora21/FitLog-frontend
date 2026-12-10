'use client';

import React from 'react';
import { Flame, Dumbbell, Wheat, Droplets, ChevronRight } from 'lucide-react';
import styles from './nutritionComponents.module.css';

export interface MacroItemData {
  consumed: number;
  target: number;
}

export interface MacroSummaryData {
  calories: MacroItemData;
  protein: MacroItemData;
  carbs: MacroItemData;
  fat: MacroItemData;
}

export interface MacroSummaryCardsProps {
  data: MacroSummaryData;
  activeMetric?: 'calories' | 'protein' | 'carbs' | 'fat';
  onCardClick?: (macro: 'calories' | 'protein' | 'carbs' | 'fat') => void;
}

function MacroMiniRing({
  pct,
  color,
  isExcess,
}: {
  pct: number;
  color: string;
  isExcess?: boolean;
}) {
  const clamped = Math.min(100, Math.max(0, pct));
  const r = 17;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);

  return (
    <div className={styles.macroMiniRingWrap} aria-hidden="true">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--track-subtle)" strokeWidth="4.2" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke={isExcess ? 'var(--color-rose)' : color}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={offset}
          transform="rotate(-90 22 22)"
        />
      </svg>
      <span className={`${styles.macroMiniRingTxt} ${isExcess ? styles.macroPercentageExcess : ''} tabular-nums`}>
        {pct}%
      </span>
    </div>
  );
}

export const MacroSummaryCards: React.FC<MacroSummaryCardsProps> = ({
  data,
  activeMetric,
  onCardClick,
}) => {
  const { calories, protein, carbs, fat } = data;

  const calPct = calories.target > 0 ? Math.round((calories.consumed / calories.target) * 100) : 0;
  const proteinPct = protein.target > 0 ? Math.round((protein.consumed / protein.target) * 100) : 0;
  const carbsPct = carbs.target > 0 ? Math.round((carbs.consumed / carbs.target) * 100) : 0;
  const fatPct = fat.target > 0 ? Math.round((fat.consumed / fat.target) * 100) : 0;

  const calRemaining = calories.target - calories.consumed;
  const proteinRemaining = protein.target - protein.consumed;
  const carbsRemaining = carbs.target - carbs.consumed;
  const fatDiff = fat.consumed - fat.target;

  return (
    <div className={styles.macroCardsGrid}>
      {/* Calories Card */}
      <div
        className={`${styles.macroCard} ${
          activeMetric === 'calories' ? styles.macroCardActiveCalories : ''
        }`}
        onClick={() => onCardClick?.('calories')}
        style={{ cursor: onCardClick ? 'pointer' : 'default' }}
      >
        <div className={styles.macroCardTop}>
          <div className={styles.macroCardIconTitle}>
            <div className={`${styles.macroIconBadge} ${styles.macroIconCalories}`}>
              <Flame size={17} />
            </div>
            <span className={styles.macroCardLabel}>Calories</span>
          </div>
          <span className={styles.macroCardArrow}>
            <ChevronRight size={17} />
          </span>
        </div>

        <div className={styles.macroMiddleRow}>
          <div>
            <div className={styles.macroValuesRow}>
              <span className={`${styles.macroConsumed} tabular-nums`}>
                {calories.consumed.toLocaleString()}
              </span>
              <span className={`${styles.macroTarget} tabular-nums`}>
                / {calories.target.toLocaleString()} kcal
              </span>
            </div>
            <div className={styles.macroCardFooter}>
              {calRemaining >= 0 ? (
                <span className={styles.macroRemainingText}>
                  {calRemaining.toLocaleString()} kcal remaining
                </span>
              ) : (
                <span className={styles.macroExcessText}>
                  {Math.abs(calRemaining).toLocaleString()} kcal over target
                </span>
              )}
            </div>
          </div>
          <MacroMiniRing pct={calPct} color="var(--color-calories)" isExcess={calRemaining < 0} />
        </div>
      </div>

      {/* Protein Card */}
      <div
        className={`${styles.macroCard} ${
          activeMetric === 'protein' ? styles.macroCardActiveProtein : ''
        }`}
        onClick={() => onCardClick?.('protein')}
        style={{ cursor: onCardClick ? 'pointer' : 'default' }}
      >
        <div className={styles.macroCardTop}>
          <div className={styles.macroCardIconTitle}>
            <div className={`${styles.macroIconBadge} ${styles.macroIconProtein}`}>
              <Dumbbell size={17} />
            </div>
            <span className={styles.macroCardLabel}>Protein</span>
          </div>
          <span className={styles.macroCardArrow}>
            <ChevronRight size={17} />
          </span>
        </div>

        <div className={styles.macroMiddleRow}>
          <div>
            <div className={styles.macroValuesRow}>
              <span className={`${styles.macroConsumed} tabular-nums`}>{protein.consumed}</span>
              <span className={`${styles.macroTarget} tabular-nums`}>/ {protein.target} g</span>
            </div>
            <div className={styles.macroCardFooter}>
              {proteinRemaining >= 0 ? (
                <span className={styles.macroRemainingText}>
                  {Math.round(proteinRemaining)} g remaining
                </span>
              ) : (
                <span className={styles.macroExcessText}>
                  {Math.abs(Math.round(proteinRemaining))} g over target
                </span>
              )}
            </div>
          </div>
          <MacroMiniRing pct={proteinPct} color="var(--color-protein)" />
        </div>
      </div>

      {/* Carbs Card */}
      <div
        className={`${styles.macroCard} ${
          activeMetric === 'carbs' ? styles.macroCardActiveCarbs : ''
        }`}
        onClick={() => onCardClick?.('carbs')}
        style={{ cursor: onCardClick ? 'pointer' : 'default' }}
      >
        <div className={styles.macroCardTop}>
          <div className={styles.macroCardIconTitle}>
            <div className={`${styles.macroIconBadge} ${styles.macroIconCarbs}`}>
              <Wheat size={17} />
            </div>
            <span className={styles.macroCardLabel}>Carbs</span>
          </div>
          <span className={styles.macroCardArrow}>
            <ChevronRight size={17} />
          </span>
        </div>

        <div className={styles.macroMiddleRow}>
          <div>
            <div className={styles.macroValuesRow}>
              <span className={`${styles.macroConsumed} tabular-nums`}>{carbs.consumed}</span>
              <span className={`${styles.macroTarget} tabular-nums`}>/ {carbs.target} g</span>
            </div>
            <div className={styles.macroCardFooter}>
              {carbsRemaining >= 0 ? (
                <span className={styles.macroRemainingText}>
                  {carbsRemaining.toFixed(1).replace(/\.0$/, '')} g remaining
                </span>
              ) : (
                <span className={styles.macroExcessText}>
                  {Math.abs(carbsRemaining).toFixed(1)} g over target
                </span>
              )}
            </div>
          </div>
          <MacroMiniRing pct={carbsPct} color="var(--color-carbs)" />
        </div>
      </div>

      {/* Fat Card */}
      <div
        className={`${styles.macroCard} ${
          activeMetric === 'fat' ? styles.macroCardActiveFat : ''
        }`}
        onClick={() => onCardClick?.('fat')}
        style={{ cursor: onCardClick ? 'pointer' : 'default' }}
      >
        <div className={styles.macroCardTop}>
          <div className={styles.macroCardIconTitle}>
            <div className={`${styles.macroIconBadge} ${styles.macroIconFat}`}>
              <Droplets size={17} />
            </div>
            <span className={styles.macroCardLabel}>Fat</span>
          </div>
          <span className={styles.macroCardArrow}>
            <ChevronRight size={17} />
          </span>
        </div>

        <div className={styles.macroMiddleRow}>
          <div>
            <div className={styles.macroValuesRow}>
              <span className={`${styles.macroConsumed} tabular-nums`}>{fat.consumed}</span>
              <span className={`${styles.macroTarget} tabular-nums`}>/ {fat.target} g</span>
            </div>
            <div className={styles.macroCardFooter}>
              {fatDiff > 0 ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span className={styles.macroExcessText}>
                    {fatDiff.toFixed(1)} g over
                  </span>
                  {calRemaining >= 0 && (
                    <span
                      className={styles.macroBudgetPill}
                      title="Total calories are still within your daily target"
                    >
                      Calorie budget OK
                    </span>
                  )}
                </div>
              ) : (
                <span className={styles.macroRemainingText}>
                  {Math.abs(fatDiff).toFixed(1)} g remaining
                </span>
              )}
            </div>
          </div>
          <MacroMiniRing pct={fatPct} color="var(--color-fat)" isExcess={fatDiff > 0} />
        </div>
      </div>
    </div>
  );
};
