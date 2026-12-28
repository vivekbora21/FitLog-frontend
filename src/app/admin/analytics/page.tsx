'use client';

import React, { useMemo, useState } from 'react';
import { IndianRupee, Building2, Award, TrendingUp, Users, Activity } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import adminStyles from '../admin.module.css';

export default function AnalyticsPage() {
  const { subscriptions, gyms, users, overview, refreshOverview } = useAdmin();
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'gyms' | 'users' | 'retention'>('overview');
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
  const displayARR = `₹${(kpis?.arr ?? computedMRR * 12).toLocaleString('en-IN')}`;
  const activeGyms = kpis?.activeGyms ?? gyms.filter((g) => g.status === 'Active').length;
  const totalGyms = kpis?.totalGyms ?? gyms.length;
  const totalUsers = kpis?.totalUsers ?? users.length;
  const premiumUsers = kpis?.premiumUsers ?? users.filter((u) => u.isPremium).length;
  const freeUsers = kpis?.freeUsers ?? Math.max(0, totalUsers - premiumUsers);
  const conversionPct = totalUsers > 0 ? ((premiumUsers / totalUsers) * 100).toFixed(1) : '0.0';

  const planDistribution = useMemo(() => {
    if (overview?.planDistribution?.length) return overview.planDistribution;
    return [
      { name: 'Starter', count: gyms.filter((g) => g.plan === 'Starter').length, color: '#0284C7' },
      { name: 'Growth', count: gyms.filter((g) => g.plan === 'Growth').length, color: '#10B981' },
      { name: 'Pro', count: gyms.filter((g) => g.plan === 'Pro').length, color: '#7C3AED' },
    ];
  }, [overview, gyms]);

  const totalPlanGyms = Math.max(1, planDistribution.reduce((s, p) => s + p.count, 0));

  const series = useMemo(() => {
    if (overview?.growthSeries?.length) return overview.growthSeries;
    return [{ label: '—', users: totalUsers, gyms: totalGyms, workouts: 0 }];
  }, [overview, totalUsers, totalGyms]);

  const maxWorkouts = Math.max(1, ...series.map((s) => s.workouts));
  const maxUsers = Math.max(1, ...series.map((s) => s.users));

  const userLinePoints = series.map((pt, idx) => {
    const x = series.length === 1 ? 260 : 50 + (idx / (series.length - 1)) * 420;
    const y = 130 - (pt.users / maxUsers) * 100;
    return { x, y, label: pt.label };
  });
  const userPath = userLinePoints
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const userArea = userLinePoints.length
    ? `${userPath} L ${userLinePoints[userLinePoints.length - 1].x.toFixed(1)} 130 L ${userLinePoints[0].x.toFixed(1)} 130 Z`
    : '';

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Analytics</h1>
          <p className={adminStyles.pageSubtitle}>
            Live platform growth, revenue, and engagement insights.
          </p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <select
            style={{
              height: 36,
              padding: '0 2rem 0 0.875rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              background: '#FFFFFF',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              outline: 'none',
            }}
            value={dateRange}
            onChange={(e) => handleRangeChange(e.target.value)}
            aria-label="Select analytics range"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
        </div>
      </div>

      {/* Tabs */}
      <div className={adminStyles.pageTabs}>
        {(['overview', 'revenue', 'gyms', 'users', 'retention'] as const).map((tab) => (
          <button
            key={tab}
            className={`${adminStyles.pageTab} ${activeTab === tab ? adminStyles.pageTabActive : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'overview'
              ? 'Overview'
              : tab === 'revenue'
                ? 'Revenue'
                : tab === 'gyms'
                  ? 'Gyms'
                  : tab === 'users'
                    ? 'Users'
                    : 'Engagement'}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className={adminStyles.kpiGrid}>
        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>MRR</span>
            <div className={adminStyles.kpiIcon}><IndianRupee size={18} /></div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{displayMRR}</span>
            <span className={adminStyles.kpiBadge}>{activeGyms} active</span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Projected ARR</span>
            <div className={adminStyles.kpiIcon}><TrendingUp size={18} /></div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{displayARR}</span>
            <span className={adminStyles.kpiBadge}>Annualized</span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Active gyms</span>
            <div className={adminStyles.kpiIcon}><Building2 size={18} /></div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{activeGyms}</span>
            <span className={adminStyles.kpiBadge}>of {totalGyms} total</span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Premium users</span>
            <div className={adminStyles.kpiIcon}><Award size={18} /></div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{premiumUsers}</span>
            <span className={adminStyles.kpiBadge}>{conversionPct}%</span>
          </div>
        </div>
      </div>

      {/* Tab-specific sections */}
      {(activeTab === 'overview' || activeTab === 'users' || activeTab === 'retention') && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Cumulative Users</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                +{kpis?.newUsersInRange ?? 0} in {dateRange}
              </span>
            </div>
            <svg viewBox="0 0 500 175" width="100%" height="175">
              <defs>
                <linearGradient id="anaRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="40" y1="30" x2="480" y2="30" stroke="#F1F5F9" />
              <line x1="40" y1="80" x2="480" y2="80" stroke="#F1F5F9" />
              <line x1="40" y1="130" x2="480" y2="130" stroke="#E2E8F0" />
              <text x="5" y="34" fontSize="10" fill="#94A3B8">{maxUsers}</text>
              <text x="5" y="84" fontSize="10" fill="#94A3B8">{Math.round(maxUsers / 2)}</text>
              <text x="15" y="134" fontSize="10" fill="#94A3B8">0</text>
              {userArea && <path d={userArea} fill="url(#anaRev)" />}
              {userPath && <path d={userPath} fill="none" stroke="#10B981" strokeWidth="2.5" />}
              {userLinePoints.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r="3.5" fill="#0F766E" />
                  <text x={p.x - 14} y="155" fontSize="10" fill="#94A3B8">{p.label}</text>
                </g>
              ))}
            </svg>
          </div>

          <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Workout Sessions Logged</h3>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {kpis?.workoutsInRange ?? 0} in {dateRange} ({kpis?.totalWorkouts ?? 0} total)
              </span>
            </div>
            <svg viewBox="0 0 500 175" width="100%" height="175">
              <line x1="30" y1="30" x2="480" y2="30" stroke="#F1F5F9" />
              <line x1="30" y1="80" x2="480" y2="80" stroke="#F1F5F9" />
              <line x1="30" y1="130" x2="480" y2="130" stroke="#E2E8F0" />
              <text x="5" y="34" fontSize="10" fill="#94A3B8">{maxWorkouts}</text>
              <text x="15" y="134" fontSize="10" fill="#94A3B8">0</text>
              {series.map((b, i) => {
                const x = series.length === 1 ? 240 : 55 + i * 64;
                const h = Math.max(4, Math.round((b.workouts / maxWorkouts) * 100));
                return (
                  <g key={i}>
                    <rect x={x} y={130 - h} width="26" height={h} rx="4" fill="#6EE7B7" />
                    <text x={x - 2} y="155" fontSize="10" fill="#94A3B8">{b.label}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      )}

      {(activeTab === 'overview' || activeTab === 'revenue' || activeTab === 'gyms') && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
          {/* Premium Conversion Rate */}
          <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem' }}>Premium User Share</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flex: 1 }}>
              <div style={{ position: 'relative', width: 140, height: 140 }}>
                <svg viewBox="0 0 36 36" width="140" height="140">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                  />
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="4"
                    strokeDasharray={`${conversionPct}, 100`}
                    strokeLinecap="round"
                  />
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{conversionPct}%</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#0F766E' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Premium users</span>
                  <span style={{ fontWeight: 700, marginLeft: 'auto' }}>{premiumUsers}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#CBD5E1' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Free users</span>
                  <span style={{ fontWeight: 700, marginLeft: 'auto' }}>{freeUsers}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Gym Plan Distribution */}
          <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem' }}>Gym Plan Distribution</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flex: 1 }}>
              <div style={{ position: 'relative', width: 140, height: 140 }}>
                <svg viewBox="0 0 36 36" width="140" height="140">
                  <path
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="4"
                  />
                  {planDistribution.reduce<{ offset: number; elements: React.ReactNode[] }>(
                    (acc, item) => {
                      const pct = (item.count / totalPlanGyms) * 100;
                      if (pct > 0) {
                        acc.elements.push(
                          <path
                            key={item.name}
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            fill="none"
                            stroke={item.color}
                            strokeWidth="4"
                            strokeDasharray={`${pct}, 100`}
                            strokeDashoffset={`-${acc.offset}`}
                          />,
                        );
                      }
                      acc.offset += pct;
                      return acc;
                    },
                    { offset: 0, elements: [] },
                  ).elements}
                </svg>
                <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>{totalGyms}</span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem' }}>
                {planDistribution.map((item) => (
                  <div key={item.name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                    <span style={{ color: 'var(--text-secondary)' }}>{item.name}</span>
                    <span style={{ fontWeight: 700, marginLeft: 'auto' }}>{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Platform Activity Totals */}
      {(activeTab === 'retention' || activeTab === 'users' || activeTab === 'revenue') && (
        <div className={adminStyles.kpiGrid}>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Active User Accounts</span>
              <div className={adminStyles.kpiIcon}><Users size={18} /></div>
            </div>
            <div className={adminStyles.kpiValue}>
              {kpis?.activeUsers ?? users.filter((u) => u.status === 'Active').length} / {totalUsers}
            </div>
          </div>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Total Workouts Logged</span>
              <div className={adminStyles.kpiIcon}><Activity size={18} /></div>
            </div>
            <div className={adminStyles.kpiValue}>{kpis?.totalWorkouts ?? 0}</div>
          </div>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Total Meals Logged</span>
            </div>
            <div className={adminStyles.kpiValue}>{kpis?.totalMeals ?? 0}</div>
          </div>
          <div className={adminStyles.kpiCard}>
            <div className={adminStyles.kpiHeader}>
              <span className={adminStyles.kpiLabel}>Global Catalog Items</span>
            </div>
            <div className={adminStyles.kpiValue}>
              {(kpis?.totalExercises ?? 0) + (kpis?.totalFoods ?? 0)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
