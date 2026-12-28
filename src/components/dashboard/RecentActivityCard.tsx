'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Clock, Heart, Dumbbell, MoreVertical } from 'lucide-react';
import styles from '@/app/(app)/page.module.css';

export interface RecentActivityItem {
  id: string;
  sessionId?: string | null;
  date: string;
  title: string;
  sub: string;
  volume: string;
  notes: string;
  status: string;
  icon: 'dumbbell' | 'heart';
}

interface RecentActivityCardProps {
  recentActivities: RecentActivityItem[];
  onNavigateToWorkouts: () => void;
}

export const RecentActivityCard: React.FC<RecentActivityCardProps> = ({
  recentActivities,
  onNavigateToWorkouts,
}) => {
  const [filter, setFilter] = useState<'all' | 'strength' | 'cardio'>('all');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const filtered = recentActivities.filter((row) => {
    if (filter === 'strength') return row.icon === 'dumbbell';
    if (filter === 'cardio') return row.icon === 'heart';
    return true;
  });

  return (
    <section className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <span className={styles.cardTitle}>
            <Clock size={18} className={styles.cardIcon} />
            Recent Activity
          </span>

          <div className={styles.pillGroup}>
            {(
              [
                { key: 'all', label: 'All' },
                { key: 'strength', label: 'Strength' },
                { key: 'cardio', label: 'Cardio' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setFilter(opt.key)}
                className={`${styles.pillBtn} ${filter === opt.key ? styles.pillBtnActive : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onNavigateToWorkouts}
          className={styles.viewAllBtn}
        >
          View All
        </button>
      </div>

      {filtered.length > 0 ? (
        <div className={styles.tableWrap}>
          <table className={styles.customTable}>
            <thead>
              <tr>
                <th style={{ width: '115px' }}>Date</th>
                <th style={{ width: 'auto', minWidth: '185px' }}>Activity</th>
                <th style={{ width: '135px' }}>Volume / Output</th>
                <th style={{ width: 'auto' }}>Notes</th>
                <th style={{ width: '105px' }}>Status</th>
                <th style={{ width: '36px', textAlign: 'center' }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id}>
                  <td style={{ color: 'var(--text-secondary)', fontWeight: 500, whiteSpace: 'nowrap' }} className="tabular-nums">
                    {row.date}
                  </td>
                  <td>
                    <div className={styles.activityTitleGroup}>
                      <div className={row.icon === 'heart' ? styles.activityIconWrapRed : styles.activityIconWrapMint}>
                        {row.icon === 'heart' ? <Heart size={15} /> : <Dumbbell size={15} />}
                      </div>
                      <div>
                        {row.sessionId ? (
                          <Link href={`/workouts/${row.sessionId}`} className={styles.activityLink}>
                            {row.title}
                          </Link>
                        ) : (
                          <div className={styles.activityName}>{row.title}</div>
                        )}
                        <div className={styles.activitySub}>{row.sub}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 600, color: 'var(--text-primary)', whiteSpace: 'nowrap' }} className="tabular-nums">
                    {row.volume}
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>
                    <span className={styles.activityNotes} title={row.notes}>{row.notes}</span>
                  </td>
                  <td>
                    <span className={styles.statusCompleted}>
                      <span className={styles.greenDot} />
                      {row.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'center', position: 'relative' }}>
                    <button
                      type="button"
                      className={styles.moreDotsBtn}
                      aria-label={`Details for ${row.title}`}
                      aria-expanded={openMenuId === row.id}
                      onClick={() => setOpenMenuId((prev) => (prev === row.id ? null : row.id))}
                    >
                      <MoreVertical size={14} />
                    </button>
                    {openMenuId === row.id && (
                      <div className={styles.dropdownMenu}>
                        {row.sessionId && (
                          <Link
                            href={`/workouts/${row.sessionId}`}
                            className={styles.dropdownItem}
                            style={{ display: 'block' }}
                            onClick={() => setOpenMenuId(null)}
                          >
                            View Session
                          </Link>
                        )}
                        <button
                          type="button"
                          className={styles.dropdownItem}
                          onClick={() => {
                            setOpenMenuId(null);
                            onNavigateToWorkouts();
                          }}
                        >
                          All Workouts
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={styles.emptyCardMessage}>
          <Clock size={28} className={styles.emptyIcon} />
          <h4 className={styles.emptyCardTitle}>No Recent Activities Logged</h4>
          <p className={styles.emptyCardSub}>
            Completed workout sessions and cardio will automatically appear here.
          </p>
        </div>
      )}
    </section>
  );
};
