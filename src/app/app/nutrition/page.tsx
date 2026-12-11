'use client';

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Image from 'next/image';
import { Plus, Flame, AlertTriangle, RefreshCw, SlidersHorizontal } from 'lucide-react';
import { api } from '@/lib/api';
import { useDomainEvent } from '@/lib/events';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  NutritionDayResponse,
  NutritionHistoryResponse,
  NutritionHistoryDay,
  RecentFood,
  RecommendedTargets,
  JourneyPacingData,
  JourneyMode,
  MealEntry,
} from '@/lib/types';
import { Modal } from '@/components/ui/Modal';
import { createIdempotencyKey } from '@/lib/id';
import { TargetsEditor } from '@/components/TargetsEditor';
import {
  MacroSummaryCards,
  MacroBreakdownCard,
  HydrationCard,
  TargetCalculationCard,
  FoodLogSection,
  NutritionAnalyticsCard,
  AdjustmentProtocolCard,
  LogFoodModal,
  EditMealModal,
} from '@/components/nutrition';
import styles from './nutrition.module.css';

export default function NutritionPage() {
  const [data, setData] = useState<NutritionDayResponse | null>(null);
  const [historyData, setHistoryData] = useState<NutritionHistoryResponse | null>(null);
  const [pacing, setPacing] = useState<JourneyPacingData | null>(null);
  const [recommended, setRecommended] = useState<RecommendedTargets | null>(null);
  const [recentFoods, setRecentFoods] = useState<RecentFood[]>([]);
  const [applyingTargets, setApplyingTargets] = useState(false);
  const [deletingMealId, setDeletingMealId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Modals
  const [addMealModal, setAddMealModal] = useState(false);
  const [editTargetsModal, setEditTargetsModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null);

  // Analytics controls
  const [selectedRange, setSelectedRange] = useState<'7D' | '30D' | '90D'>('7D');
  const [selectedMetric, setSelectedMetric] = useState<'calories' | 'protein' | 'carbs' | 'fat'>('calories');

  // Meal selection for adding
  const [selectedMealType, setSelectedMealType] = useState<'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK'>('BREAKFAST');

  const rangeDays = selectedRange === '7D' ? 7 : selectedRange === '30D' ? 30 : 90;

  const loadNutrition = useCallback(async () => {
    setLoadError(null);
    try {
      const [res, histRes, pacingRes, recRes, recentsRes] = await Promise.all([
        api.getNutrition('today'),
        api.getNutritionHistory(rangeDays).catch(() => null),
        api.getJourneyPacingStatus().catch(() => null),
        api.getRecommendedTargets().catch(() => null),
        api.getRecentFoods().catch(() => []),
      ]);
      setData(res);
      setHistoryData(histRes);
      setPacing(pacingRes);
      setRecommended(recRes);
      setRecentFoods(recentsRes || []);
    } catch (err) {
      console.error('Failed to load nutrition data', err);
      setLoadError('We could not load your nutrition data. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [rangeDays]);

  useEffect(() => {
    void Promise.resolve().then(() => loadNutrition());
  }, [loadNutrition]);

  // Reactive cross-view synchronization
  useDomainEvent('nutrition-updated', () => {
    loadNutrition();
  });
  useDomainEvent('plan-updated', () => {
    loadNutrition();
  });

  // Target values & resolved mode
  const mode = (pacing?.mode || 'RECOMP') as JourneyMode;
  const targetKcal = data?.targets?.daily_calories ?? 2160;
  const targetProtein = data?.targets?.protein_g ?? 165;
  const targetCarbs = data?.targets?.carbs_g ?? 264;
  const targetFat = data?.targets?.fat_g ?? 43;
  const targetWaterMl = data?.targets?.water_ml ?? 3500;

  // Logged values
  const loggedKcal = data?.day?.total_calories ?? 0;
  const loggedProtein = data?.day?.total_protein ?? 0;
  const loggedCarbs = data?.day?.total_carbs ?? 0;
  const loggedFat = data?.day?.total_fat ?? 0;
  const loggedWaterMl = data?.day?.water_consumed_ml ?? 0;

  // Macro Summary Data payload - calculated in backend
  const summaryData = useMemo(() => {
    if (data?.macro_summary) {
      return data.macro_summary;
    }
    return {
      calories: { consumed: loggedKcal, target: targetKcal },
      protein: { consumed: loggedProtein, target: targetProtein },
      carbs: { consumed: loggedCarbs, target: targetCarbs },
      fat: { consumed: loggedFat, target: targetFat },
    };
  }, [data?.macro_summary, loggedKcal, targetKcal, loggedProtein, targetProtein, loggedCarbs, targetCarbs, loggedFat, targetFat]);

  // Action Handlers
  const handleOpenLogModal = (type: 'BREAKFAST' | 'LUNCH' | 'DINNER' | 'SNACK' = 'BREAKFAST') => {
    setSelectedMealType(type);
    setAddMealModal(true);
  };

  const handleApplyRecommendedTargets = async () => {
    setApplyingTargets(true);
    try {
      await api.applyRecommendedTargets();
      await loadNutrition();
    } catch (err) {
      console.error(err);
    } finally {
      setApplyingTargets(false);
    }
  };

  const handleAddWater = async (amount: number) => {
    const updated = loggedWaterMl + amount;
    try {
      await api.updateWater('today', updated, createIdempotencyKey());
      await loadNutrition();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMeal = async (mealId: string) => {
    if (!confirm('Remove this food item?')) return;
    setDeletingMealId(mealId);
    try {
      await api.deleteMeal(mealId);
      await loadNutrition();
    } catch (err) {
      console.error(err);
    } finally {
      setDeletingMealId(null);
    }
  };

  // Chronological chart history series
  const rawHistory = historyData?.history || [];
  const chartDays: NutritionHistoryDay[] = useMemo(() => {
    if (rawHistory.length > 0) {
      return [...rawHistory].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }
    return [];
  }, [rawHistory]);

  if (loading) {
    return (
      <div className={styles.page} role="status" aria-label="Loading nutrition data">
        <div className="skeleton" style={{ width: '40%', height: 28, marginBottom: 20 }} />
        <div className="skeleton" style={{ width: '100%', height: 140, marginBottom: 16 }} />
        <div className="skeleton" style={{ width: '100%', height: 220 }} />
      </div>
    );
  }

  if (loadError) {
    return (
      <div className={styles.page} style={{ display: 'flex', justifyContent: 'center', padding: '3rem 1rem' }}>
        <Card elevated style={{ maxWidth: 440, textAlign: 'center', padding: '2.5rem' }} role="alert">
          <AlertTriangle size={32} style={{ color: '#E11D48', marginBottom: 12 }} />
          <h3 style={{ marginBottom: 8 }}>Could not load nutrition data</h3>
          <p style={{ color: 'var(--text-secondary, #64748B)', marginBottom: 20 }}>{loadError}</p>
          <Button variant="primary" onClick={() => { setLoading(true); loadNutrition(); }}>
            <RefreshCw size={16} />
            <span>Try again</span>
          </Button>
        </Card>
      </div>
    );
  }

  const remainingKcal = Math.max(0, targetKcal - loggedKcal);
  const overKcal = loggedKcal > targetKcal ? loggedKcal - targetKcal : 0;
  const remainingProtein = Math.max(0, targetProtein - loggedProtein);
  const heroPct = targetKcal > 0 ? Math.min(100, Math.max(0, Math.round((loggedKcal / targetKcal) * 100))) : 0;
  const ringR = 32;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - heroPct / 100);
  const modeDisplay = pacing?.mode_label || (mode === 'BULK' ? 'Lean Bulk' : mode === 'CUT' ? 'Fat Loss Cut' : 'Recomp Mode');

  return (
    <div className={styles.page}>
      {/* 1. Obsidian Nutrition Command Banner */}
      <section className={styles.heroBanner}>
        <Image
          src="/images/workout-command-banner.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroBg}
        />
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroInner}>
          <div className={styles.heroLeft}>
            <div className={styles.heroPills}>
              <span className={styles.heroModePill}>
                <Flame size={12} />
                <span>{modeDisplay}</span>
              </span>
              <span className={styles.heroProteinPill}>
                Protein: {loggedProtein}/{targetProtein}g
              </span>
              <span className={styles.heroWaterPill}>
                Water: {(loggedWaterMl / 1000).toFixed(1)}/{(targetWaterMl / 1000).toFixed(1)}L
              </span>
            </div>

            <h1 className={styles.heroTitle}>Nutrition &amp; Macro Fuel</h1>
            <p className={styles.heroSub}>
              {overKcal > 0
                ? `${overKcal.toLocaleString()} kcal above target today · ${remainingProtein > 0 ? `${Math.round(remainingProtein)}g protein still needed.` : 'Daily protein target achieved.'}`
                : `${remainingKcal.toLocaleString()} kcal remaining today · ${remainingProtein > 0 ? `${Math.round(remainingProtein)}g protein left to lock in recovery.` : 'Protein target reached!'}`}
            </p>
          </div>

          <div className={styles.heroRight}>
            <div className={styles.heroRingWrap} title={`${heroPct}% of daily calories`}>
              <svg width="78" height="78" viewBox="0 0 78 78" aria-hidden="true">
                <circle
                  cx="39"
                  cy="39"
                  r={ringR}
                  fill="none"
                  stroke="rgba(255,255,255,0.14)"
                  strokeWidth="6"
                />
                <circle
                  cx="39"
                  cy="39"
                  r={ringR}
                  fill="none"
                  stroke={overKcal > 0 ? '#FB923C' : '#34D399'}
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={`${ringC} ${ringC}`}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 39 39)"
                />
              </svg>
              <div className={styles.heroRingText}>
                <strong className="tabular-nums">{heroPct}%</strong>
                <span>KCAL</span>
              </div>
            </div>

            <div className={styles.heroActions}>
              <button
                type="button"
                className={styles.heroSecondaryBtn}
                onClick={() => setEditTargetsModal(true)}
              >
                <SlidersHorizontal size={15} />
                <span>Targets</span>
              </button>
              <button
                type="button"
                className={styles.logFoodBtn}
                onClick={() => handleOpenLogModal('BREAKFAST')}
              >
                <Plus size={16} />
                <span>Log Food</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Four Macro Summary Cards */}
      <MacroSummaryCards
        data={summaryData}
        activeMetric={selectedMetric}
        onCardClick={(macro) => setSelectedMetric(macro)}
      />

      {/* 3. Section 2: Macro Breakdown & Daily Hydration (2 Columns) */}
      <div className={styles.section2Grid}>
        <MacroBreakdownCard
          totalCalories={loggedKcal}
          proteinG={loggedProtein}
          carbsG={loggedCarbs}
          fatG={loggedFat}
          targetProtein={targetProtein}
          targetCarbs={targetCarbs}
          targetFat={targetFat}
          macroBreakdown={data?.macro_breakdown}
        />

        <HydrationCard
          consumedMl={loggedWaterMl}
          targetMl={targetWaterMl}
          onAddWater={handleAddWater}
        />
      </div>

      {/* 4. Section 3: Where your target comes from */}
      <TargetCalculationCard
        savedTargetKcal={targetKcal}
        recommended={recommended}
        onEditTargets={() => setEditTargetsModal(true)}
        onApplyRecommended={handleApplyRecommendedTargets}
        applying={applyingTargets}
      />

      {/* 5. Section 4: Food Log & Nutrition Analytics (2 Columns) */}
      <div className={styles.section4Grid}>
        <FoodLogSection
          meals={data?.day?.meals || []}
          onAddItem={(type) => handleOpenLogModal(type)}
          onEditItem={(meal) => setEditingMeal(meal)}
          onDeleteItem={handleDeleteMeal}
          deletingMealId={deletingMealId}
        />

        <NutritionAnalyticsCard
          historyDays={chartDays}
          currentDate={data?.day?.date || '2026-10-14'}
          selectedRange={selectedRange}
          onRangeChange={setSelectedRange}
          selectedMetric={selectedMetric}
          onMetricChange={setSelectedMetric}
          targetKcal={targetKcal}
          targetProtein={targetProtein}
          targetCarbs={targetCarbs}
          targetFat={targetFat}
        />
      </div>

      {/* 6. Section 5: The 2–3 Week Calorie & Metabolic Adjustment Protocol */}
      <AdjustmentProtocolCard
        mode={mode}
        modeLabel={pacing?.mode_label || 'Recomp Mode'}
      />

      {/* MODALS */}
      {/* Log Food Modal */}
      <LogFoodModal
        isOpen={addMealModal}
        onClose={() => setAddMealModal(false)}
        mealType={selectedMealType}
        setMealType={setSelectedMealType}
        recentFoods={recentFoods}
        yesterdayMeals={data?.yesterday_meals || []}
        onMealAdded={loadNutrition}
      />

      {/* Edit Meal Modal */}
      <EditMealModal
        meal={editingMeal}
        onClose={() => setEditingMeal(null)}
        onSaved={loadNutrition}
      />

      {/* Targets Editor Modal */}
      <Modal
        isOpen={editTargetsModal}
        onClose={() => setEditTargetsModal(false)}
        title="Edit Nutrition & Macro Targets"
      >
        <div style={{ maxHeight: '70vh', overflowY: 'auto', paddingRight: '4px' }}>
          <TargetsEditor
            onSaved={() => {
              setEditTargetsModal(false);
              loadNutrition();
            }}
          />
        </div>
      </Modal>
    </div>
  );
}
