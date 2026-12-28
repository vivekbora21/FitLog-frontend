'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
} from 'lucide-react';
import styles from './AdminTable.module.css';

export interface Column<T> {
  key: string;
  header: string;
  width?: string;
  align?: 'left' | 'center' | 'right';
  render?: (row: T, index: number) => React.ReactNode;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface TableFilter {
  id: string;
  placeholder: string;
  options: FilterOption[];
  filterFn?: (row: unknown, value: string) => boolean;
}

export interface RowAction<T> {
  label: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  danger?: boolean;
  isVisible?: (row: T) => boolean;
  onClick: (row: T) => void;
}

interface AdminTableProps<T> {
  data: T[];
  columns: Column<T>[];
  filters?: TableFilter[];
  searchPlaceholder?: string;
  searchFilterFn?: (row: T, query: string) => boolean;
  actionsSlot?: React.ReactNode;
  rowActions?: RowAction<T>[];
  pageSize?: number;
  totalCountOverride?: number;
  itemNoun?: string; // e.g. "gyms", "users", "subscriptions", "logs"
}

export function StatusBadge({ status }: { status: string }) {
  let badgeClass = styles.badgeInactive;
  const s = status.toLowerCase();

  if (s === 'active') {
    badgeClass = styles.badgeActive;
  } else if (s === 'trial' || s === 'warning' || s === 'attention') {
    badgeClass = styles.badgeTrial;
  } else if (s === 'past due' || s === 'failed' || s === 'danger') {
    badgeClass = styles.badgePastDue;
  } else if (s === 'suspended' || s === 'inactive') {
    badgeClass = styles.badgeSuspended;
  }

  return <span className={`${styles.badge} ${badgeClass}`}>{status}</span>;
}

export function AdminTable<T extends { id?: string | number }>({
  data,
  columns,
  filters = [],
  searchPlaceholder = 'Search...',
  searchFilterFn,
  actionsSlot,
  rowActions,
  pageSize = 6,
  totalCountOverride,
  itemNoun = 'items',
}: AdminTableProps<T>) {
  const [search, setSearch] = useState('');
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const [openRowActionId, setOpenRowActionId] = useState<string | number | null>(null);

  // Close row action menu on click outside
  const menuContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target as Node)) {
        setOpenRowActionId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleFilterChange = (filterId: string, val: string) => {
    setSelectedFilters((prev) => ({ ...prev, [filterId]: val }));
    setCurrentPage(1);
  };

  // Filtered dataset
  const filteredData = useMemo(() => {
    return data.filter((row) => {
      // 1. Text Search
      if (search.trim()) {
        if (searchFilterFn) {
          if (!searchFilterFn(row, search.trim())) return false;
        } else {
          // Default string match on all string fields
          const query = search.toLowerCase();
          const match = Object.values(row).some((val) =>
            typeof val === 'string' && val.toLowerCase().includes(query)
          );
          if (!match) return false;
        }
      }

      // 2. Dropdown Filters
      for (const filter of filters) {
        const selectedVal = selectedFilters[filter.id];
        if (selectedVal && selectedVal !== 'ALL') {
          if (filter.filterFn) {
            if (!filter.filterFn(row, selectedVal)) return false;
          } else {
            const rowVal = (row as Record<string, unknown>)[filter.id];
            if (rowVal !== undefined && String(rowVal).toLowerCase() !== selectedVal.toLowerCase()) {
              return false;
            }
          }
        }
      }

      return true;
    });
  }, [data, search, searchFilterFn, filters, selectedFilters]);

  const totalItems = totalCountOverride !== undefined ? totalCountOverride : filteredData.length;
  const totalPages = Math.max(1, Math.ceil(filteredData.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  // Slice for current page
  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  const startItem = filteredData.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, filteredData.length);

  return (
    <div className={styles.tableContainer} ref={menuContainerRef}>
      {/* Top Controls Bar */}
      <div className={styles.controlsBar}>
        <div className={styles.filtersGroup}>
          <div className={styles.searchWrap}>
            <Search size={16} className={styles.searchIcon} />
            <input
              type="text"
              className={styles.searchInput}
              placeholder={searchPlaceholder}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {filters.map((filter) => (
            <select
              key={filter.id}
              className={styles.filterSelect}
              value={selectedFilters[filter.id] || 'ALL'}
              onChange={(e) => handleFilterChange(filter.id, e.target.value)}
            >
              <option value="ALL">{filter.placeholder}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          ))}
        </div>

        {actionsSlot && <div className={styles.actionsGroup}>{actionsSlot}</div>}
      </div>

      {/* Table Data */}
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{
                    width: col.width,
                    textAlign: col.align || 'left',
                  }}
                >
                  {col.header}
                </th>
              ))}
              {rowActions && rowActions.length > 0 && (
                <th style={{ width: '60px', textAlign: 'center' }}>Actions</th>
              )}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (rowActions ? 1 : 0)}
                  className={styles.emptyState}
                >
                  No matching {itemNoun} found.
                </td>
              </tr>
            ) : (
              paginatedData.map((row, index) => {
                const rowKey = row.id ?? index;
                const isMenuOpen = openRowActionId === rowKey;

                return (
                  <tr key={rowKey}>
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        style={{ textAlign: col.align || 'left' }}
                      >
                        {col.render
                          ? col.render(row, index)
                          : String((row as Record<string, unknown>)[col.key] ?? '')}
                      </td>
                    ))}

                    {/* Row Action Menu */}
                    {rowActions && rowActions.length > 0 && (
                      <td style={{ textAlign: 'center' }}>
                        <div className={styles.actionMenuWrap}>
                          <button
                            className={styles.actionBtn}
                            onClick={() =>
                              setOpenRowActionId(isMenuOpen ? null : rowKey)
                            }
                            aria-label="Row actions"
                          >
                            <MoreHorizontal size={18} />
                          </button>

                          {isMenuOpen && (
                            <div className={styles.actionMenu}>
                              {rowActions
                                .filter((action) => !action.isVisible || action.isVisible(row))
                                .map((action, aIdx) => {
                                const Icon = action.icon;
                                return (
                                  <button
                                    key={aIdx}
                                    className={`${styles.actionMenuItem} ${
                                      action.danger
                                        ? styles.actionMenuItemDanger
                                        : ''
                                    }`}
                                    onClick={() => {
                                      setOpenRowActionId(null);
                                      action.onClick(row);
                                    }}
                                  >
                                    {Icon && <Icon size={14} />}
                                    <span>{action.label}</span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer and Pagination */}
      <div className={styles.footer}>
        <div className={styles.showingText}>
          Showing {startItem}-{endItem} of {totalItems} {itemNoun}
        </div>

        <div className={styles.pagination}>
          <button
            className={styles.pageBtn}
            onClick={() => setCurrentPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
            disabled={safePage <= 1}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <button
              key={pageNum}
              className={`${styles.pageBtn} ${
                safePage === pageNum ? styles.pageBtnActive : ''
              }`}
              onClick={() => setCurrentPage(pageNum)}
            >
              {pageNum}
            </button>
          ))}

          <button
            className={styles.pageBtn}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1))}
            disabled={safePage >= totalPages}
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
