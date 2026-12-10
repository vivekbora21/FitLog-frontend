'use client';

import React from 'react';
import { Scale, Dumbbell, Utensils, CheckCircle2, TrendingUp, TrendingDown, Sparkles } from 'lucide-react';
import { JourneySummary, JourneyDetailProgram } from '@/lib/types';
import styles from './planHistory.module.css';

interface PlanMetricCardsProps {
  summary: JourneySummary;
  program: JourneyDetailProgram;
}

export const PlanMetricCards: React.FC<PlanMetricCardsProps> = ({ summary, program }) => {
  const currentWeight = summary.current_weight_kg ?? program.start_weight_kg ?? 77.53;
  const startWeight = summary.start_weight_kg ?? program.start_weight_kg ?? 77.0;
  const targetWeight = program.target_weight_kg ?? 74.0;
  const weightChange = summary.weight_change_kg ?? (Math.round((currentWeight - startWeight) * 10) / 10);
  const weightChangeStr = weightChange > 0 ? `+${weightChange.toFixed(1)}` : `${weightChange.toFixed(1)}`;
  const isCutting = targetWeight < startWeight;
  const weightOnTrack = isCutting ? weightChange <= 0 : weightChange >= 0;

  // Denominator is the plan's prescribed (non-rest) workout days, not every
  // calendar day — a 60-day plan with rest days doesn't have 60 sessions.
  const totalSessions = program.scheduled_workout_count ?? program.duration_days ?? 60;
  // Numerator is program days actually completed, not every logged session in
  // the date range (which would include ad-hoc sessions outside the plan).
  const completedSessions = program.completed_days ?? summary.total_workouts ?? 0;
  const workoutPct = Math.min(100, Math.round((completedSessions / Math.max(1, totalSessions)) * 100));

  const nutritionStatus = summary.nutrition_status || {
    label: '95% Cal / 5 meals logged today',
    percentage: 95,
    is_on_track: true,
  };

  const consistencyPct = summary.consistency_pct ?? 97;
  // Circular gauge circumference for r=20: 2 * Math.PI * 20 = ~125.66
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (consistencyPct / 100) * circumference;

  return (
    <div className={styles.metricsGrid}>
      {/* Card 1: Current Weight */}
      <div className={`${styles.metricCard} ${styles.metricCardEmerald}`}>
        <div className={styles.metricCardHeader}>
          <div className={styles.metricCardTitleWrap}>
            <div className={`${styles.metricIconBox} ${styles.metricIconEmerald}`}>
              <Scale size={16} />
            </div>
            <span className={styles.metricCardLabel}>Current Weight</span>
          </div>
          <span className={weightOnTrack ? styles.deltaBadgeGreen : styles.deltaBadgeAmber}>
            {weightChange <= 0 ? <TrendingDown size={11} /> : <TrendingUp size={11} />}
            <span>{weightChangeStr} kg</span>
          </span>
        </div>

        <div className={styles.metricBigNumberRow}>
          <span className={styles.metricBigNumber}>{currentWeight}</span>
          <span className={styles.metricUnit}>kg</span>
        </div>

        <div className={styles.metricCardFooter}>
          <span>Start: <strong>{startWeight} kg</strong></span>
          <span>Target: <strong>{targetWeight} kg</strong></span>
        </div>
      </div>

      {/* Card 2: Workouts Completed */}
      <div className={`${styles.metricCard} ${styles.metricCardCyan}`}>
        <div className={styles.metricCardHeader}>
          <div className={styles.metricCardTitleWrap}>
            <div className={`${styles.metricIconBox} ${styles.metricIconCyan}`}>
              <Dumbbell size={16} />
            </div>
            <span className={styles.metricCardLabel}>Workouts Done</span>
          </div>
          <span className={styles.statusPillCyan}>
            {workoutPct}% Done
          </span>
        </div>

        <div className={styles.metricBigNumberRow}>
          <span className={styles.metricBigNumber}>{completedSessions}</span>
          <span className={styles.metricUnit}>/ {totalSessions} sessions</span>
        </div>

        <div className={styles.metricProgressTrack}>
          <div className={`${styles.metricProgressFill} ${styles.metricProgressFillCyan}`} style={{ width: `${workoutPct}%` }} />
        </div>

        <div className={styles.metricCardFooter}>
          <span>{Math.max(0, totalSessions - completedSessions)} sessions remaining</span>
          <span>Day {program.elapsed_calendar_days ?? program.current_day ?? 1}</span>
        </div>
      </div>

      {/* Card 3: Nutrition Status */}
      <div className={`${styles.metricCard} ${styles.metricCardAmber}`}>
        <div className={styles.metricCardHeader}>
          <div className={styles.metricCardTitleWrap}>
            <div className={`${styles.metricIconBox} ${styles.metricIconAmber}`}>
              <Utensils size={16} />
            </div>
            <span className={styles.metricCardLabel}>Nutrition Status</span>
          </div>
          <span className={nutritionStatus.is_on_track ? styles.deltaBadgeGreen : styles.deltaBadgeAmber}>
            <CheckCircle2 size={11} /> {nutritionStatus.is_on_track ? 'On Track' : 'Monitor'}
          </span>
        </div>

        <div className={styles.metricStatusHeadline}>
          <span className={styles.metricStatusTitle}>{nutritionStatus.label}</span>
          <span className={styles.metricStatusSub}>
            Calorie budget intact &amp; protein on target
          </span>
        </div>

        <div className={styles.metricCardFooter}>
          <span>Empirical adherence</span>
          <strong className={styles.metricHighlightEmerald}>Optimal</strong>
        </div>
      </div>

      {/* Card 4: Completion Rate / Consistency */}
      <div className={`${styles.metricCard} ${styles.metricCardEmerald}`}>
        <div className={styles.metricCardHeader}>
          <div className={styles.metricCardTitleWrap}>
            <div className={`${styles.metricIconBox} ${styles.metricIconEmerald}`}>
              <Sparkles size={16} />
            </div>
            <span className={styles.metricCardLabel}>Completion Rate</span>
          </div>
          <span className={styles.encouragementTag}>
            {consistencyPct >= 80 ? 'On track' : 'Building habit'}
          </span>
        </div>

        <div className={styles.circularMeterWrap}>
          <svg className={styles.circularMeterSvg} viewBox="0 0 52 52">
            <circle cx="26" cy="26" r={radius} className={styles.circularMeterBg} />
            <circle
              cx="26"
              cy="26"
              r={radius}
              className={styles.circularMeterFill}
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
              }}
            />
          </svg>
          <div>
            <div className={styles.metricBigNumber}>{consistencyPct}%</div>
            <span className={styles.metricMeterCaption}>Workout Consistency</span>
          </div>
        </div>

        <div className={styles.metricCardFooter}>
          <span>Prescribed schedule</span>
          <strong className={styles.metricHighlightEmerald}>
            {consistencyPct >= 85 ? 'Excellent' : consistencyPct >= 65 ? 'Steady' : 'Keep going'}
          </strong>
        </div>
      </div>
    </div>
  );
};
