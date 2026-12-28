'use client';

import React from 'react';
import styles from './ChartDataTable.module.css';

interface ChartDataTableProps {
  /** Announced to screen readers and shown as the table's caption. */
  caption: string;
  columns: string[];
  rows: Array<Array<string | number>>;
}

/**
 * Every chart needs a table-view twin so its values are reachable without a
 * mouse hovering an SVG mark. Collapsed by default (a <details> disclosure)
 * so it doesn't compete visually with the chart above it.
 */
export const ChartDataTable: React.FC<ChartDataTableProps> = ({ caption, columns, rows }) => {
  if (rows.length === 0) return null;

  return (
    <details className={styles.details}>
      <summary className={styles.summary}>View as table</summary>
      <div className={styles.scroll}>
        <table className={styles.table}>
          <caption className={styles.caption}>{caption}</caption>
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col} scope="col">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j} className={j === 0 ? styles.rowHead : undefined}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
};
