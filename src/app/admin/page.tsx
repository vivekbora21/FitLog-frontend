'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  IndianRupee,
  Building2,
  Users,
  Award,
  Activity,
  ShieldAlert,
  UserCheck,
  Dumbbell,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import styles from './overview.module.css';
import adminStyles from './admin.module.css';

export default function AdminOverviewPage() {
  const { gyms, users, subscriptions, overview, loading, error, refreshOverview } = useAdmin();
  const [dateRange, setDateRange] = useState('30d');

  const handleRangeChange = (nextRange: string) => {
    setDateRange(nextRange);
    void refreshOverview(nextRange);
  };

  const kpis = overview?.kpis;
  const computedMRR =
    kpis?.mrr ??
    subscriptions.filter((s) => s.status === 'Active').reduce((acc, curr) => acc + curr.amount, 0);
  const displayMRR = `₹${computedMRR.toLocaleString('en-IN')}`;
  const displayGyms = kpis?.activeGyms ?? gyms.filter((g) => g.status === 'Active').length;
  const totalGyms = kpis?.totalGyms ?? gyms.length;
  const displayUsers = kpis?.totalUsers ?? users.length;
  const displayPremium = kpis?.premiumUsers ?? users.filter((u) => u.isPremium).length;
  const conversionPct = displayUsers > 0 ? Math.round((displayPremium / displayUsers) * 100) : 0;

  const series = useMemo(() => {
    if (overview?.growthSeries?.length) return overview.growthSeries;
    return [
      { label: '—', users: displayUsers, gyms: totalGyms, workouts: 0 },
    ];
  }, [overview, displayUsers, totalGyms]);

  const maxUsers = Math.max(1, ...series.map((s) => s.users));
  const maxGyms = Math.max(1, ...series.map((s) => s.gyms));

  const userLinePoints = series
    .map((pt, idx) => {
      const x = series.length === 1 ? 260 : 50 + (idx / (series.length - 1)) * 420;
      const y = 150 - (pt.users / maxUsers) * 110;
      return { x, y, label: pt.label, val: pt.users };
    });

  const userLinePath = userLinePoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');

  const userAreaPath =
    userLinePoints.length > 0
      ? `${userLinePath} L ${userLinePoints[userLinePoints.length - 1].x.toFixed(1)} 150 L ${userLinePoints[0].x.toFixed(1)} 150 Z`
      : '';

  const recentActivity = overview?.recentActivity || [];

  return (
    <div>
      {/* Page Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Platform Overview</h1>
          <p className={adminStyles.pageSubtitle}>Live metrics across your FitLog platform.</p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <select
            className={styles.chartSelect}
            value={dateRange}
            onChange={(e) => handleRangeChange(e.target.value)}
            aria-label="Select date range"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
        </div>
      </div>

      {error && (
        <div
          style={{
            marginBottom: '1rem',
            padding: '0.75rem 1rem',
            borderRadius: '8px',
            background: '#FEF2F2',
            border: '1px solid #FECACA',
            color: '#B91C1C',
            fontSize: '0.875rem',
          }}
        >
          {error}
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className={adminStyles.kpiGrid}>
        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Monthly recurring revenue</span>
            <div className={adminStyles.kpiIcon}>
              <IndianRupee size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{loading && !overview ? '…' : displayMRR}</span>
            <span className={adminStyles.kpiBadge}>{totalGyms} gyms</span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Active gyms</span>
            <div className={adminStyles.kpiIcon}>
              <Building2 size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{loading && !overview ? '…' : displayGyms}</span>
            <span className={adminStyles.kpiBadge}>
              +{kpis?.newGymsInRange ?? 0} in {dateRange}
            </span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Total users</span>
            <div className={adminStyles.kpiIcon}>
              <Users size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>
              {loading && !overview ? '…' : displayUsers.toLocaleString()}
            </span>
            <span className={adminStyles.kpiBadge}>
              +{kpis?.newUsersInRange ?? 0} in {dateRange}
            </span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Premium users</span>
            <div className={adminStyles.kpiIcon}>
              <Award size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{loading && !overview ? '…' : displayPremium}</span>
            <span className={adminStyles.kpiBadge}>{conversionPct}% rate</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={styles.chartsGrid}>
        {/* Cumulative Users Trend */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>User Growth</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {kpis ? `${kpis.activeUsers} active / ${kpis.totalUsers} total` : 'Platform accounts'}
            </span>
          </div>

          <div className={styles.svgWrap}>
            <svg viewBox="0 0 500 200" width="100%" height="100%">
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <line x1="40" y1="40" x2="480" y2="40" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="40" y1="95" x2="480" y2="95" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="40" y1="150" x2="480" y2="150" stroke="#E2E8F0" />

              <text x="5" y="44" fontSize="10" fill="#94A3B8">{maxUsers}</text>
              <text x="5" y="99" fontSize="10" fill="#94A3B8">{Math.round(maxUsers / 2)}</text>
              <text x="15" y="154" fontSize="10" fill="#94A3B8">0</text>

              {userAreaPath && <path d={userAreaPath} fill="url(#revGrad)" />}
              {userLinePath && (
                <path
                  d={userLinePath}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {userLinePoints.map((pt, idx) => (
                <g key={idx}>
                  <circle cx={pt.x} cy={pt.y} r="4" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />
                  <text x={pt.x - 14} y="175" fontSize="10" fill="#94A3B8">
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </div>

        {/* Gym Growth Bar Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Gym Growth</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              {kpis ? `${kpis.workoutsInRange} workouts in range` : 'Registered gyms'}
            </span>
          </div>

          <div className={styles.svgWrap}>
            <svg viewBox="0 0 500 200" width="100%" height="100%">
              <line x1="30" y1="40" x2="480" y2="40" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="30" y1="95" x2="480" y2="95" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="30" y1="150" x2="480" y2="150" stroke="#E2E8F0" />

              <text x="10" y="44" fontSize="10" fill="#94A3B8">{maxGyms}</text>
              <text x="10" y="99" fontSize="10" fill="#94A3B8">{Math.round(maxGyms / 2)}</text>
              <text x="15" y="154" fontSize="10" fill="#94A3B8">0</text>

              {series.map((pt, idx) => {
                const x = series.length === 1 ? 240 : 55 + idx * 64;
                const h = Math.max(6, Math.round((pt.gyms / maxGyms) * 110));
                return (
                  <g key={idx}>
                    <rect
                      x={x}
                      y={150 - h}
                      width="28"
                      height={h}
                      rx="4"
                      fill="#6EE7B7"
                    />
                    <text x={x - 2} y="175" fontSize="10" fill="#94A3B8">
                      {pt.label}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Recent Activity Card */}
      <div className={styles.activityCard}>
        <div className={styles.activityHeader}>
          <h3 className={styles.activityTitle}>Recent Activity</h3>
          <Link href="/admin/audit-logs" className={styles.viewAllLink}>
            View all
          </Link>
        </div>

        <div className={styles.activityList}>
          {recentActivity.length === 0 ? (
            <div style={{ padding: '1.5rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              No administrative or platform events recorded yet.
            </div>
          ) : (
            recentActivity.map((log) => {
              const lower = log.action.toLowerCase();
              const isDanger = lower.includes('suspend') || lower.includes('deactivate') || lower.includes('delete');
              const isUser = log.resourceType === 'User';
              const isGym = log.resourceType === 'Gym';

              return (
                <div key={log.id} className={styles.activityItem}>
                  <div className={styles.activityLeft}>
                    <div className={`${styles.activityIcon} ${isDanger ? styles.iconAmber : styles.iconEmerald}`}>
                      {isDanger ? (
                        <ShieldAlert size={18} />
                      ) : isGym ? (
                        <Building2 size={18} />
                      ) : isUser ? (
                        <UserCheck size={18} />
                      ) : log.resourceType === 'Exercise' ? (
                        <Dumbbell size={18} />
                      ) : (
                        <Activity size={18} />
                      )}
                    </div>
                    <div className={styles.activityContent}>
                      <span className={styles.activityName}>{log.action}</span>
                      <span className={styles.activityMeta}>
                        {log.details} • {log.adminName}
                      </span>
                    </div>
                  </div>
                  <div className={styles.activityRight}>
                    <span className={styles.activityTime}>{log.timestamp}</span>
                    <span className={isDanger ? styles.tagAttention : styles.tagSuccess}>
                      {log.resourceType || 'System'}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
