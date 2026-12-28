'use client';

import React from 'react';
import {
  IndianRupee,
  UserCheck,
  Gauge,
  TrendingDown,
} from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { StatCard } from '@/components/gym-owner/StatCard';
import { MemberGrowthChart } from '@/components/gym-owner/charts/MemberGrowthChart';
import { DonutChart } from '@/components/gym-owner/charts/DonutChart';
import { TrainerUtilizationBars } from '@/components/gym-owner/charts/TrainerUtilizationBars';
import { WeeklyActivityChart } from '@/components/gym-owner/charts/WeeklyActivityChart';
import pageStyles from '../gym-owner.module.css';
import styles from './analytics.module.css';

const DATE_RANGES: { value: 7 | 30 | 90; label: string }[] = [
  { value: 7, label: 'Last 7 days' },
  { value: 30, label: 'Last 30 days' },
  { value: 90, label: 'Last 90 days' },
];

export default function AnalyticsPage() {
  const {
    analyticsKpi,
    analyticsSummary,
    memberGrowth,
    membershipPlanMix,
    trainerUtilization,
    weeklyActivity,
    analyticsDays,
    setAnalyticsDays,
    analyticsLoading,
  } = useGymOwner();

  const totalPlanCount = membershipPlanMix.reduce((acc, s) => acc + s.count, 0);

  return (
    <div>
      <GymOwnerPageHeader
        title="Analytics"
        subtitle="Live insights from your gym members, trainers, plans, and activity."
        actions={(
          <select
            className={styles.dateSelect}
            value={analyticsDays}
            onChange={(e) => setAnalyticsDays(Number(e.target.value) as 7 | 30 | 90)}
          >
            {DATE_RANGES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        )}
      />

      <div className={pageStyles.kpiGrid}>
        <StatCard
          label="Monthly Plan Revenue"
          value={analyticsSummary.revenueFormatted}
          change={analyticsKpi.revenue.change}
          supporting={analyticsKpi.revenue.supporting}
          icon={IndianRupee}
        />
        <StatCard
          label="Retention Rate"
          value={`${analyticsKpi.retentionRate.value}%`}
          change={analyticsKpi.retentionRate.change}
          supporting={analyticsKpi.retentionRate.supporting}
          icon={UserCheck}
        />
        <StatCard
          label="Program Completion"
          value={`${analyticsKpi.trainerUtilization.value}%`}
          change={analyticsKpi.trainerUtilization.change}
          supporting={analyticsKpi.trainerUtilization.supporting}
          icon={Gauge}
        />
        <StatCard
          label="Attrition Share"
          value={`${analyticsKpi.churnRate.value}%`}
          change={analyticsKpi.churnRate.change}
          supporting={analyticsKpi.churnRate.supporting}
          icon={TrendingDown}
        />
      </div>

      <div className={styles.chartsGrid}>
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Member Growth</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {analyticsLoading ? 'Updating...' : `Last ${analyticsDays} days`}
            </span>
          </div>
          <div className={pageStyles.cardPad}>
            <MemberGrowthChart data={memberGrowth} />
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
              centerLabel="Active Members"
            />
          </div>
        </div>
      </div>

      <div className={styles.lowerGrid}>
        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Trainer Client Load</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active assignments</span>
          </div>
          <div className={pageStyles.cardPad}>
            <TrainerUtilizationBars data={trainerUtilization.slice(0, 6)} />
          </div>
        </div>

        <div className={pageStyles.card}>
          <div className={pageStyles.cardHeader}>
            <h3 className={pageStyles.cardTitle}>Weekly Sessions &amp; Check-Ins</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {analyticsSummary.workoutsCompletedInPeriod} workouts · {analyticsSummary.checkInsInPeriod} check-ins
            </span>
          </div>
          <div className={pageStyles.cardPad}>
            <WeeklyActivityChart data={weeklyActivity} />
          </div>
        </div>
      </div>
    </div>
  );
}
