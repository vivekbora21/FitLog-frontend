'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  IndianRupee,
  Building2,
  Users,
  Award,
  UserPlus,
  AlertCircle,
  CreditCard,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/adminContext';
import styles from './overview.module.css';
import adminStyles from './admin.module.css';

export default function AdminOverviewPage() {
  const { gyms, users, subscriptions } = useAdmin();
  const [dateRange, setDateRange] = useState('30d');

  // Compute live values from actual data entities
  const activeGymsCount = gyms.filter((g) => g.status === 'Active').length;
  const activeSubs = subscriptions.filter((s) => s.status === 'Active');
  const computedMRR = activeSubs.reduce((acc, curr) => acc + curr.amount, 0);

  const displayMRR = `₹${computedMRR.toLocaleString('en-IN')}`;
  const displayGyms = activeGymsCount;
  const displayUsers = users.length;
  const displayPremium = users.filter((u) => u.isPremium).length;

  return (
    <div>
      {/* Page Header */}
      <div className={adminStyles.pageHeader}>
        <div className={adminStyles.pageHeaderLeft}>
          <h1 className={adminStyles.pageTitle}>Platform Overview</h1>
          <p className={adminStyles.pageSubtitle}>A snapshot of your FitLog platform.</p>
        </div>

        <div className={adminStyles.pageHeaderActions}>
          <select
            className={styles.chartSelect}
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

      {/* KPI Cards Grid */}
      <div className={adminStyles.kpiGrid}>
        {/* Card 1: MRR */}
        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Monthly recurring revenue</span>
            <div className={adminStyles.kpiIcon}>
              <IndianRupee size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{displayMRR}</span>
            <span className={adminStyles.kpiBadge}>+ 12%</span>
          </div>
        </div>

        {/* Card 2: Active Gyms */}
        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Active gyms</span>
            <div className={adminStyles.kpiIcon}>
              <Building2 size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{displayGyms}</span>
            <span className={adminStyles.kpiBadge}>+ 20%</span>
          </div>
        </div>

        {/* Card 3: Total Users */}
        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Total users</span>
            <div className={adminStyles.kpiIcon}>
              <Users size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{displayUsers.toLocaleString()}</span>
            <span className={adminStyles.kpiBadge}>+ 18%</span>
          </div>
        </div>

        {/* Card 4: Premium Users */}
        <div className={adminStyles.kpiCard}>
          <div className={adminStyles.kpiHeader}>
            <span className={adminStyles.kpiLabel}>Premium users</span>
            <div className={adminStyles.kpiIcon}>
              <Award size={18} />
            </div>
          </div>
          <div className={adminStyles.kpiValueRow}>
            <span className={adminStyles.kpiValue}>{displayPremium}</span>
            <span className={adminStyles.kpiBadge}>+ 24%</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={styles.chartsGrid}>
        {/* Revenue Trend Area Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Revenue Trend</h3>
            <select className={styles.chartSelect}>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>

          <div className={styles.svgWrap}>
            <svg viewBox="0 0 500 200" width="100%" height="100%">
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="40" y1="30" x2="480" y2="30" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="40" y1="90" x2="480" y2="90" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="40" y1="150" x2="480" y2="150" stroke="#E2E8F0" />

              {/* Y Axis Labels */}
              <text x="5" y="34" fontSize="10" fill="#94A3B8">₹4L</text>
              <text x="5" y="94" fontSize="10" fill="#94A3B8">₹2L</text>
              <text x="15" y="154" fontSize="10" fill="#94A3B8">₹0</text>

              {/* Area & Line */}
              <path
                d="M 50 140 Q 130 130 200 110 T 350 80 T 470 50 L 470 150 L 50 150 Z"
                fill="url(#revGrad)"
              />
              <path
                d="M 50 140 Q 130 130 200 110 T 350 80 T 470 50"
                fill="none"
                stroke="#10B981"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Dot on endpoint */}
              <circle cx="470" cy="50" r="4" fill="#0F766E" stroke="#FFFFFF" strokeWidth="2" />

              {/* X Axis Labels */}
              <text x="45" y="175" fontSize="11" fill="#94A3B8">Oct 1</text>
              <text x="145" y="175" fontSize="11" fill="#94A3B8">Oct 8</text>
              <text x="250" y="175" fontSize="11" fill="#94A3B8">Oct 15</text>
              <text x="355" y="175" fontSize="11" fill="#94A3B8">Oct 22</text>
              <text x="445" y="175" fontSize="11" fill="#94A3B8">Oct 31</text>
            </svg>
          </div>
        </div>

        {/* Gym Growth Bar Chart */}
        <div className={styles.chartCard}>
          <div className={styles.chartHeader}>
            <h3 className={styles.chartTitle}>Gym Growth</h3>
            <select className={styles.chartSelect}>
              <option>Last 30 days</option>
              <option>Last 90 days</option>
            </select>
          </div>

          <div className={styles.svgWrap}>
            <svg viewBox="0 0 500 200" width="100%" height="100%">
              {/* Grid Lines */}
              <line x1="30" y1="30" x2="480" y2="30" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="30" y1="70" x2="480" y2="70" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="30" y1="110" x2="480" y2="110" stroke="#E2E8F0" strokeDasharray="3 3" />
              <line x1="30" y1="150" x2="480" y2="150" stroke="#E2E8F0" />

              {/* Y Axis Labels */}
              <text x="10" y="34" fontSize="10" fill="#94A3B8">30</text>
              <text x="10" y="74" fontSize="10" fill="#94A3B8">20</text>
              <text x="10" y="114" fontSize="10" fill="#94A3B8">10</text>
              <text x="15" y="154" fontSize="10" fill="#94A3B8">0</text>

              {/* Bars with rounded top */}
              {[
                { x: 50, h: 40 },
                { x: 80, h: 55 },
                { x: 110, h: 35 },
                { x: 140, h: 70 },
                { x: 170, h: 60 },
                { x: 200, h: 85 },
                { x: 230, h: 65 },
                { x: 260, h: 95 },
                { x: 290, h: 80 },
                { x: 320, h: 105 },
                { x: 350, h: 90 },
                { x: 380, h: 115 },
                { x: 410, h: 100 },
                { x: 440, h: 125 },
              ].map((bar, idx) => (
                <rect
                  key={idx}
                  x={bar.x}
                  y={150 - bar.h}
                  width="18"
                  height={bar.h}
                  rx="4"
                  fill="#6EE7B7"
                  className="transition-all hover:fill-emerald-600"
                />
              ))}

              {/* X Axis Labels */}
              <text x="50" y="175" fontSize="11" fill="#94A3B8">Oct 1</text>
              <text x="145" y="175" fontSize="11" fill="#94A3B8">Oct 8</text>
              <text x="245" y="175" fontSize="11" fill="#94A3B8">Oct 15</text>
              <text x="345" y="175" fontSize="11" fill="#94A3B8">Oct 22</text>
              <text x="435" y="175" fontSize="11" fill="#94A3B8">Oct 31</text>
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
          {/* Item 1 */}
          <div className={styles.activityItem}>
            <div className={styles.activityLeft}>
              <div className={`${styles.activityIcon} ${styles.iconEmerald}`}>
                <UserPlus size={18} />
              </div>
              <div className={styles.activityContent}>
                <span className={styles.activityName}>New gym registration</span>
                <span className={styles.activityMeta}>PowerFit Gym</span>
              </div>
            </div>
            <div className={styles.activityRight}>
              <span className={styles.activityTime}>2 hours ago</span>
              <span className={styles.tagReview}>Review</span>
            </div>
          </div>

          {/* Item 2 */}
          <div className={styles.activityItem}>
            <div className={styles.activityLeft}>
              <div className={`${styles.activityIcon} ${styles.iconAmber}`}>
                <AlertCircle size={18} />
              </div>
              <div className={styles.activityContent}>
                <span className={styles.activityName}>Payment failed</span>
                <span className={styles.activityMeta}>Iron Den Fitness</span>
              </div>
            </div>
            <div className={styles.activityRight}>
              <span className={styles.activityTime}>5 hours ago</span>
              <span className={styles.tagAttention}>Attention</span>
            </div>
          </div>

          {/* Item 3 */}
          <div className={styles.activityItem}>
            <div className={styles.activityLeft}>
              <div className={`${styles.activityIcon} ${styles.iconEmerald}`}>
                <CreditCard size={18} />
              </div>
              <div className={styles.activityContent}>
                <span className={styles.activityName}>New premium subscription</span>
                <span className={styles.activityMeta}>User #10,394</span>
              </div>
            </div>
            <div className={styles.activityRight}>
              <span className={styles.activityTime}>1 day ago</span>
              <span className={styles.tagSuccess}>Success</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
