'use client';

import React, { useMemo, useState } from 'react';
import { Award, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import styles from './planHistory.module.css';

export interface ExerciseStatItem {
  exercise: string;
  category: string;
  best_weight_kg: number;
  best_reps: number;
  total_volume_kg: number;
  estimated_1rm: number;
  best_date: string;
}

interface ExercisePerformanceTableProps {
  exerciseStats?: ExerciseStatItem[];
}

const PAGE_SIZE = 10;

export const ExercisePerformanceTable: React.FC<ExercisePerformanceTableProps> = ({
  exerciseStats,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [page, setPage] = useState(1);

  const list: ExerciseStatItem[] = useMemo(
    () => (exerciseStats && exerciseStats.length > 0 ? exerciseStats : []),
    [exerciseStats]
  );

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(list.map((item) => item.category))).sort()],
    [list]
  );

  const filtered = list.filter((item) =>
    (categoryFilter === 'ALL' || item.category === categoryFilter) &&
    (item.exercise.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedList = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className={styles.panelCard}>
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleWrap}>
          <div className={styles.metricIconBox}>
            <Award size={18} />
          </div>
          <div>
            <h2 className={styles.panelTitle}>Exercise Stats &amp; Performance</h2>
            <div className={styles.panelSubtitle}>
              Best lifts, calculated 1RM and cumulative volume
            </div>
          </div>
        </div>

        {/* Search input */}
        <div className={styles.searchWrap}>
          <Search size={14} className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search exercises..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            className={styles.searchInput}
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className={styles.filterTabs} style={{ flexWrap: 'wrap' }}>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`${styles.filterBtn} ${categoryFilter === c ? styles.filterBtnActive : ''}`}
            onClick={() => {
              setCategoryFilter(c);
              setPage(1);
            }}
          >
            {c === 'ALL' ? 'All' : c}
          </button>
        ))}
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.perfTable}>
          <thead>
            <tr>
              <th>Movement</th>
              <th>Category</th>
              <th>Best Set</th>
              <th>Total Vol</th>
              <th>Est. 1RM</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {pagedList.map((item, idx) => (
              <tr key={idx}>
                <td>
                  <div className={styles.exerciseCell}>
                    <span className={styles.exerciseNameText}>{item.exercise}</span>
                  </div>
                </td>
                <td>
                  <span className={styles.exerciseCategoryBadge}>{item.category}</span>
                </td>
                <td>
                  <span className={styles.bestSetPill}>
                    {item.best_weight_kg}kg &times; {item.best_reps}
                  </span>
                </td>
                <td>
                  <strong>{item.total_volume_kg.toLocaleString()}</strong> kg
                </td>
                <td>
                  <span className={styles.oneRmValue}>{item.estimated_1rm} kg</span>
                </td>
                <td className={styles.tableDateCell}>
                  {item.best_date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className={styles.tableEmptyState}>
            No exercises match your filters.
          </div>
        )}
      </div>

      {filtered.length > 0 && (
        <div className={styles.scheduleFooterRow}>
          <span className={styles.paginationInfo}>
            Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} exercises
          </span>
          {totalPages > 1 && (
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
          )}
        </div>
      )}
    </div>
  );
};
