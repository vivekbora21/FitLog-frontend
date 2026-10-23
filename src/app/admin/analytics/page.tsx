'use client';

import React, { useState } from 'react';
import { IndianRupee, Building2, Award, TrendingUp } from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import adminStyles from '../admin.module.css';

export default function AnalyticsPage() {
  const { subscriptions } = useAdmin();
  const [activeTab, setActiveTab] = useState<'overview' | 'revenue' | 'gyms' | 'users' | 'retention'>('overview');
  const [dateRange, setDateRange] = useState('30d');

  const activeSubs = subscriptions.filter((s) => s.status === 'Active');
  const computedMRR = activeSubs.reduce((acc, curr) => acc + curr.amount, 0);
  const displayMRR = `₹${computedMRR.toLocaleString('en-IN')}`;

  return (
    <div>
      {/* Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Analytics</h1>
          <p className={adminStyles.pageSubtitle}>
            Platform growth, revenue, and engagement insights.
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
            onChange={(e) => setDateRange(e.target.value)}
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
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'overview' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          Overview
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'revenue' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('revenue')}
        >
          Revenue
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'gyms' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('gyms')}
        >
          Gyms
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'users' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('users')}
        >
          Users
        </button>
        <button
          className={`${adminStyles.pageTab} ${activeTab === 'retention' ? adminStyles.pageTabActive : ''}`}
          onClick={() => setActiveTab('retention')}
        >
          Retention
        </button>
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
            <span className={adminStyles.kpiBadge}>+ 12%</span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Total revenue</span>
            <div className={adminStyles.kpiIcon}><TrendingUp size={18} /></div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>₹29,82,000</span>
            <span className={adminStyles.kpiBadge}>+ 18%</span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Active gyms</span>
            <div className={adminStyles.kpiIcon}><Building2 size={18} /></div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>18</span>
            <span className={adminStyles.kpiBadge}>+ 20%</span>
          </div>
        </div>

        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Premium users</span>
            <div className={adminStyles.kpiIcon}><Award size={18} /></div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>328</span>
            <span className={adminStyles.kpiBadge}>+ 24%</span>
          </div>
        </div>
      </div>

      {/* Charts Row 1: Line & Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {/* Revenue */}
        <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>Revenue</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last 30 days</span>
          </div>
          <svg viewBox="0 0 500 180" width="100%" height="180">
            <defs>
              <linearGradient id="anaRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
              </linearGradient>
            </defs>
            <line x1="40" y1="20" x2="480" y2="20" stroke="#F1F5F9" />
            <line x1="40" y1="75" x2="480" y2="75" stroke="#F1F5F9" />
            <line x1="40" y1="130" x2="480" y2="130" stroke="#E2E8F0" />
            <text x="5" y="24" fontSize="10" fill="#94A3B8">₹4L</text>
            <text x="5" y="79" fontSize="10" fill="#94A3B8">₹2L</text>
            <text x="15" y="134" fontSize="10" fill="#94A3B8">₹0</text>
            <path d="M 50 120 Q 150 110 240 85 T 380 60 T 470 35 L 470 130 L 50 130 Z" fill="url(#anaRev)" />
            <path d="M 50 120 Q 150 110 240 85 T 380 60 T 470 35" fill="none" stroke="#10B981" strokeWidth="2.5" />
            <text x="45" y="155" fontSize="10" fill="#94A3B8">Oct 1</text>
            <text x="150" y="155" fontSize="10" fill="#94A3B8">Oct 8</text>
            <text x="250" y="155" fontSize="10" fill="#94A3B8">Oct 15</text>
            <text x="350" y="155" fontSize="10" fill="#94A3B8">Oct 22</text>
            <text x="445" y="155" fontSize="10" fill="#94A3B8">Oct 31</text>
          </svg>
        </div>

        {/* New Gym Signups */}
        <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>New Gym Signups</h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Last 30 days</span>
          </div>
          <svg viewBox="0 0 500 180" width="100%" height="180">
            <line x1="30" y1="20" x2="480" y2="20" stroke="#F1F5F9" />
            <line x1="30" y1="65" x2="480" y2="65" stroke="#F1F5F9" />
            <line x1="30" y1="110" x2="480" y2="110" stroke="#F1F5F9" />
            <line x1="30" y1="135" x2="480" y2="135" stroke="#E2E8F0" />
            {[
              { x: 50, h: 30 }, { x: 80, h: 45 }, { x: 110, h: 25 },
              { x: 140, h: 65 }, { x: 170, h: 50 }, { x: 200, h: 75 },
              { x: 230, h: 60 }, { x: 260, h: 90 }, { x: 290, h: 70 },
              { x: 320, h: 100 }, { x: 350, h: 80 }, { x: 380, h: 110 },
              { x: 410, h: 95 }, { x: 440, h: 115 },
            ].map((b, i) => (
              <rect key={i} x={b.x} y={135 - b.h} width="16" height={b.h} rx="3" fill="#6EE7B7" />
            ))}
            <text x="50" y="155" fontSize="10" fill="#94A3B8">Oct 1</text>
            <text x="145" y="155" fontSize="10" fill="#94A3B8">Oct 8</text>
            <text x="245" y="155" fontSize="10" fill="#94A3B8">Oct 15</text>
            <text x="345" y="155" fontSize="10" fill="#94A3B8">Oct 22</text>
            <text x="435" y="155" fontSize="10" fill="#94A3B8">Oct 31</text>
          </svg>
        </div>
      </div>

      {/* Charts Row 2: Donut Charts (Mockup Screen 6) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {/* Premium Conversion Rate */}
        <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem' }}>Premium Conversion Rate</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flex: 1 }}>
            {/* Donut SVG */}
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
                  strokeDasharray="26.4, 100"
                  strokeLinecap="round"
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>26.4%</span>
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#0F766E' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Premium users</span>
                <span style={{ fontWeight: 700, marginLeft: 'auto' }}>328</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#CBD5E1' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Free users</span>
                <span style={{ fontWeight: 700, marginLeft: 'auto' }}>917</span>
              </div>
            </div>
          </div>
        </div>

        {/* Gym Plan Distribution */}
        <div style={{ background: '#FFFFFF', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: 700, marginBottom: '1.5rem' }}>Gym Plan Distribution</h3>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', flex: 1 }}>
            {/* Donut SVG */}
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
                  stroke="#10B981"
                  strokeWidth="4"
                  strokeDasharray="44, 100"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#0284C7"
                  strokeWidth="4"
                  strokeDasharray="33, 100"
                  strokeDashoffset="-44"
                />
                <path
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="4"
                  strokeDasharray="23, 100"
                  strokeDashoffset="-77"
                />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>18</span>
              </div>
            </div>

            {/* Legend */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.875rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#0284C7' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Starter</span>
                <span style={{ fontWeight: 700, marginLeft: 'auto' }}>6</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Growth</span>
                <span style={{ fontWeight: 700, marginLeft: 'auto' }}>8</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#7C3AED' }} />
                <span style={{ color: 'var(--text-secondary)' }}>Pro</span>
                <span style={{ fontWeight: 700, marginLeft: 'auto' }}>4</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
