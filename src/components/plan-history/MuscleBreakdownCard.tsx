'use client';

import React, { useState } from 'react';
import { Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import { JourneyMuscleBreakdownEntry } from '@/lib/types';
import styles from './planHistory.module.css';

interface MuscleBreakdownCardProps {
  muscleBreakdown: JourneyMuscleBreakdownEntry[];
}

const PAGE_SIZE = 8;

export const MuscleBreakdownCard: React.FC<MuscleBreakdownCardProps> = ({ muscleBreakdown }) => {
  const data = muscleBreakdown && muscleBreakdown.length > 0 ? muscleBreakdown : [];

  const [page, setPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(data.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedData = data.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const maxSets = Math.max(...data.map((m) => m.sets), 1);

  return (
    <div className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleWrap}>
          <div className={styles.metricIconBox}>
            <Layers size={18} />
          </div>
          <div>
            <h2 className={styles.panelTitle}>Muscle Group Breakdown</h2>
            <div className={styles.panelSubtitle}>
              Set volume distribution across primary muscle targets
            </div>
          </div>
        </div>
      </div>

      <div className={styles.muscleList}>
        {pagedData.length === 0 ? (
          <div className={styles.tableEmptyState}>
            Log workouts in this plan to see your muscle group volume breakdown.
          </div>
        ) : (
          pagedData.map((item, idx) => {
            const pct = Math.round((item.sets / maxSets) * 100);
            return (
              <div key={idx} className={styles.muscleItem}>
                <div className={styles.muscleHeaderRow}>
                  <span className={styles.muscleName}>{item.muscle}</span>
                  <span className={styles.muscleSets}>{item.sets} sets</span>
                </div>
                <div className={styles.muscleBarTrack}>
                  <div className={styles.muscleBarFill} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })
        )}
      </div>

      {totalPages > 1 && (
        <div className={styles.scheduleFooterRow}>
          <span className={styles.paginationInfo}>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, data.length)} of {data.length} muscle groups
          </span>
          <div className={styles.paginationControls}>
            <button
              type="button"
              className={styles.pageBtn}
              onClick={() => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
              disabled={safePage === 1}
              aria-label="Previous page"
            >
              <ChevronLeft size={14} />
            </button>
            <span className={styles.paginationInfo}>
              Page {safePage} of {totalPages}
            </span>
            <button
              type="button"
              className={styles.pageBtn}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={safePage === totalPages}
              aria-label="Next page"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
