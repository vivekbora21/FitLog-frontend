import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import styles from '@/app/gym-owner/gym-owner.module.css';

interface PaginationProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  itemLabel?: string;
}

export const Pagination: React.FC<PaginationProps> = ({ page, pageSize, totalItems, onPageChange, itemLabel = 'items' }) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const from = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, totalItems);

  const pageNumbers: number[] = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, start + 4);
  for (let p = start; p <= end; p += 1) pageNumbers.push(p);

  return (
    <div className={styles.paginationRow}>
      <span className={styles.paginationSummary}>
        Showing {from}-{to} of {totalItems} {itemLabel}
      </span>
      <div className={styles.paginationButtons}>
        <button className={styles.pageBtn} disabled={page <= 1} onClick={() => onPageChange(page - 1)} aria-label="Previous page">
          <ChevronLeft size={14} />
        </button>
        {start > 1 && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>&hellip;</span>}
        {pageNumbers.map((p) => (
          <button
            key={p}
            className={`${styles.pageBtn} ${p === page ? styles.pageBtnActive : ''}`}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        {end < totalPages && <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>&hellip;</span>}
        <button className={styles.pageBtn} disabled={page >= totalPages} onClick={() => onPageChange(page + 1)} aria-label="Next page">
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
};
