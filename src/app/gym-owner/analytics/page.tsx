'use client';

import React, { useState } from 'react';
import {
  IndianRupee,
  UserCheck,
  Gauge,
  TrendingDown,
  LucideIcon,
} from 'lucide-react';
import { AnalyticsKpiSnapshot } from '@/components/gym-owner/gymOwnerTypes';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { StatCard } from '@/components/gym-owner/StatCard';
import { RevenueTrendChart } from '@/components/gym-owner/charts/RevenueTrendChart';
import { DonutChart } from '@/components/gym-owner/charts/DonutChart';
import { TrainerUtilizationBars } from '@/components/gym-owner/charts/TrainerUtilizationBars';
import { WeeklyActivityChart } from '@/components/gym-owner/charts/WeeklyActivityChart';
import pageStyles from '../gym-owner.module.css';
import styles from './analytics.module.css';

const DATE_RANGES = [
  { value: 'this-month', label: 'Oct 1, 2026 - Oct 31, 2026' },
  { value: 'last-month', label: 'Sep 1, 2026 - Sep 30, 2026' },
  { value: 'last-90', label: 'Last 90 days' },
  { value: 'year-to-date', label: 'Year to date' },
];

function formatRevenue(value: number): string {
  return `₹${(value / 100000).toFixed(1)}L`;
}

const KPI_CARDS: { key: keyof AnalyticsKpiSnapshot; label: string; icon: LucideIcon; format: (value: number) => string }[] = [
  { key: 'revenue', label: 'Revenue', icon: IndianRupee, format: formatRevenue },
  { key: 'retentionRate', label: 'Retention Rate', icon: UserCheck, format: (v) => `${v}%` },
  { key: 'trainerUtilization', label: 'Trainer Utilization', icon: Gauge, format: (v) => `${v}%` },
  { key: 'churnRate', label: 'Churn Rate', icon: TrendingDown, format: (v) => `${v}%` },
];

export default function AnalyticsPage() {
  const { analyticsKpi, revenueTrend, membershipPlanMix, trainerUtilization, weeklyActivity } = useGymOwner();
  const [dateRange, setDateRange] = useState('this-month');

  const totalPlanCount = membershipPlanMix.reduce((acc, s) => acc + s.count, 0);

  return (
    <div>
      <GymOwnerPageHeader
        title="Analytics"
        subtitle="Deeper insights into gym performance over time."
        actions={(
          <select className={styles.dateSelect} value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
            {DATE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        )}
      />

      <div className={pageStyles.kpiGrid}>
        {KPI_CARDS.map(({ key, label, icon, format }) => (
          <StatCard
            key={key}
            label={label}
            value={format(analyticsKpi[key].value)}
            change={analyticsKpi[key].change}
            supporting={analyticsKpi[key].supporting}
            icon={icon}
          />
        ))}
      </div>

      <div className={styles.chartsGrid}>
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Revenue Trend</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last 7 months</span>
          </div>
          <div className={pageStyles.cardPad}>
            <RevenueTrendChart data={revenueTrend} />
          </div>
        </div>

        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Membership Plan Mix</h3>
          </div>
          <div className={pageStyles.cardPad}>
            <DonutChart
              slices={membershipPlanMix.map((s) => ({ label: s.plan, value: s.count, color: s.color }))}
              centerValue={String(totalPlanCount)}
              centerLabel="Members"
            />
          </div>
        </div>
      </div>

      <div className={styles.lowerGrid}>
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Trainer Utilization</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Top 6 trainers</span>
          </div>
          <div className={pageStyles.cardPad}>
            <TrainerUtilizationBars data={trainerUtilization} />
          </div>
        </div>

        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Workout Completions</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Gym-wide, weekly</span>
          </div>
          <div className={pageStyles.cardPad}>
            <WeeklyActivityChart data={weeklyActivity} />
          </div>
        </div>
      </div>
    </div>
  );
}
