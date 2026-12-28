'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ChevronRight, Trophy } from 'lucide-react';
import { StrengthProgressionItem } from '@/lib/types';
import { ChartDataTable } from '@/components/ui/ChartDataTable';
import styles from '@/app/(app)/dashboard/dashboard.module.css';

// Dumbbell-lane geometry (viewBox units, scaled by the row's own width via 100%).
const DB_W = 400;
const DB_PAD_L = 4;
const DB_PAD_R = 56;
const DB_TRACK_W = DB_W - DB_PAD_L - DB_PAD_R;
const DB_H = 24;

interface StrengthRadarProps {
  progression?: Record<'4w' | '8w' | '12w', StrengthProgressionItem[]>;
  fallbackPrs: Array<{
    exercise?: string;
    exercise_name?: string;
    max_weight_kg?: number;
    estimated_1rm?: number;
  }>;
}

type MetricView = 'top' | 'e1rm' | 'volume';
type WindowKey = '4w' | '8w' | '12w';

export const StrengthRadar: React.FC<StrengthRadarProps> = ({
  progression,
  fallbackPrs,
}) => {
  const [metric, setMetric] = useState<MetricView>('top');
  const [windowKey, setWindowKey] = useState<WindowKey>('4w');

  const items = useMemo(() => {
    const src = progression?.[windowKey];
    if (src && src.length > 0) {
      return src.slice(0, 5).map((item) => {
        const curr = metric === 'e1rm' ? item.curr_e1rm : metric === 'volume' ? item.curr_volume : item.curr_max_weight;
        const prev = metric === 'e1rm' ? item.prev_e1rm : metric === 'volume' ? item.prev_volume : item.prev_max_weight;
        return {
          name: item.exercise,
          curr: Math.round(curr || 0),
          prev: prev != null ? Math.round(prev) : null,
          isPr: item.is_pr,
        };
      });
    }

    return fallbackPrs.slice(0, 5).map((pr) => ({
      name: pr.exercise || pr.exercise_name || 'Lift',
      curr: Math.round(Number(metric === 'e1rm' ? (pr.estimated_1rm || pr.max_weight_kg || 0) : (pr.max_weight_kg || 0))),
      prev: null as number | null,
      isPr: true,
    }));
  }, [progression, fallbackPrs, metric, windowKey]);

  const maxVal = useMemo(() => {
    return Math.max(...items.map((i) => Math.max(i.curr, i.prev || 0)), 1);
  }, [items]);

  const formatVal = (v: number) => {
    if (metric === 'volume' && v >= 1000) return `${(v / 1000).toFixed(1)}k`;
    return `${v}`;
  };

  return (
    <motion.section
      className={styles.surfaceCard}
      aria-label="Strength progression radar"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.cardHead}>
        <div className={styles.cardTitleGroup}>
          <h2 className={styles.cardTitle}>Strength Radar</h2>
          <p className={styles.cardSub}>Current vs previous window</p>
        </div>
        <Link href="/progress" className={styles.cardLink}>
          <span>Full Report</span>
          <ChevronRight size={13} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.chartToolbar}>
        <div className={styles.segControl} role="tablist" aria-label="Strength metric">
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'top'}
            onClick={() => setMetric('top')}
            className={`${styles.segBtn} ${metric === 'top' ? styles.segBtnActive : ''}`}
          >
            Top Wt
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'e1rm'}
            onClick={() => setMetric('e1rm')}
            className={`${styles.segBtn} ${metric === 'e1rm' ? styles.segBtnActive : ''}`}
          >
            Est. 1RM
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={metric === 'volume'}
            onClick={() => setMetric('volume')}
            className={`${styles.segBtn} ${metric === 'volume' ? styles.segBtnActive : ''}`}
          >
            Volume
          </button>
        </div>

        <div className={styles.segControl} role="tablist" aria-label="Strength window">
          {(['4w', '8w', '12w'] as WindowKey[]).map((wk) => (
            <button
              key={wk}
              type="button"
              role="tab"
              aria-selected={windowKey === wk}
              onClick={() => setWindowKey(wk)}
              className={`${styles.segBtn} ${windowKey === wk ? styles.segBtnActive : ''}`}
            >
              {wk.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {items.length > 0 ? (
        <>
          {/* Before→after per item is the dumbbell chart's job: one hue, two shades
              (solid = current, light = previous) on a shared scale per row, rather
              than two stacked bars at different heights. */}
          {items.some((i) => i.prev != null) && (
            <div className={styles.radarLegend} aria-hidden="true">
              <span className={styles.radarLegendItem}>
                <svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="var(--color-primary)" /></svg>
                Current
              </span>
              <span className={styles.radarLegendItem}>
                <svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="var(--color-primary)" fillOpacity="0.28" /></svg>
                Previous ({windowKey} ago)
              </span>
            </div>
          )}

          <div className={styles.radarList}>
            {items.map((item, idx) => {
              const diff = item.prev != null ? item.curr - item.prev : null;
              const currX = DB_PAD_L + Math.max(0, Math.min(1, item.curr / maxVal)) * DB_TRACK_W;
              const prevX = item.prev != null ? DB_PAD_L + Math.max(0, Math.min(1, item.prev / maxVal)) * DB_TRACK_W : null;
              const cy = DB_H / 2;
              const gradId = `dbline-${idx}`;

              return (
                <div key={item.name} className={styles.radarItem}>
                  <div className={styles.radarTop}>
                    <span className={styles.radarName}>
                      <span>{item.name}</span>
                      {item.isPr && (
                        <span className={styles.prTag}>
                          PR
                        </span>
                      )}
                    </span>
                    <div className={styles.radarValGroup}>
                      {diff != null && diff !== 0 && (
                        <span
                          className={`${styles.radarDelta} tabular-nums`}
                          style={{ color: diff > 0 ? 'var(--color-primary)' : 'var(--color-rose)' }}
                        >
                          {diff > 0 ? `+${formatVal(diff)}` : formatVal(diff)}
                        </span>
                      )}
                      <span className={`${styles.radarVal} tabular-nums`}>
                        {formatVal(item.curr)} kg
                      </span>
                    </div>
                  </div>

                  <svg
                    className={styles.radarLane}
                    viewBox={`0 0 ${DB_W} ${DB_H}`}
                    width="100%"
                    height={DB_H}
                    style={{ overflow: 'visible' }}
                    role="img"
                    aria-label={
                      prevX != null
                        ? `${item.name}: ${formatVal(item.curr)} kg now, ${formatVal(item.prev!)} kg ${windowKey} ago`
                        : `${item.name}: ${formatVal(item.curr)} kg`
                    }
                  >
                    <title>
                      {prevX != null
                        ? `${item.name} — now ${formatVal(item.curr)} kg, ${windowKey} ago ${formatVal(item.prev!)} kg`
                        : `${item.name} — ${formatVal(item.curr)} kg`}
                    </title>
                    <defs>
                      <linearGradient id={gradId} gradientUnits="userSpaceOnUse" x1={prevX ?? currX} y1={cy} x2={currX} y2={cy}>
                        <stop offset="0%" stopColor="var(--color-primary-light)" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="1" />
                      </linearGradient>
                    </defs>
                    <line x1={DB_PAD_L} x2={DB_PAD_L + DB_TRACK_W} y1={cy} y2={cy} stroke="var(--border-subtle)" strokeWidth="1" />
                    {prevX != null && (
                      <motion.line
                        y1={cy}
                        y2={cy}
                        stroke={`url(#${gradId})`}
                        strokeWidth="3"
                        strokeLinecap="round"
                        initial={{ x1: prevX, x2: prevX }}
                        animate={{ x1: prevX, x2: currX }}
                        transition={{ delay: idx * 0.08, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      />
                    )}
                    {/* Pulsing glow ring flags a PR without competing with the current/previous color coding */}
                    {item.isPr && (
                      <motion.circle
                        cx={currX}
                        cy={cy}
                        r="6"
                        fill="none"
                        stroke="#F59E0B"
                        strokeWidth="2"
                        initial={{ opacity: 0.7, scale: 1 }}
                        animate={{ opacity: [0.7, 0, 0.7], scale: [1, 2.1, 1] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut', delay: idx * 0.15 }}
                        style={{ transformOrigin: `${currX}px ${cy}px` }}
                      />
                    )}
                    {prevX != null && (
                      <motion.circle
                        cx={prevX}
                        cy={cy}
                        fill="var(--color-primary)"
                        fillOpacity="0.3"
                        stroke="var(--bg-surface)"
                        strokeWidth="2"
                        initial={{ r: 0 }}
                        animate={{ r: 4 }}
                        transition={{ delay: idx * 0.08, type: 'spring', stiffness: 320, damping: 18 }}
                      />
                    )}
                    <circle cx={currX} cy={cy} r="9" fill="var(--color-primary)" opacity="0.3" style={{ filter: 'blur(3px)' }} />
                    <motion.circle
                      cx={currX}
                      cy={cy}
                      fill="var(--color-primary)"
                      stroke="var(--bg-surface)"
                      strokeWidth="2"
                      initial={{ r: 0 }}
                      animate={{ r: 6 }}
                      transition={{ delay: idx * 0.08 + 0.1, type: 'spring', stiffness: 320, damping: 16 }}
                    />
                  </svg>
                </div>
              );
            })}
          </div>

          <ChartDataTable
            caption={`Top lifts — current vs ${windowKey} ago`}
            columns={['Exercise', 'Current (kg)', `Previous, ${windowKey} ago (kg)`, 'Change']}
            rows={items.map((item) => {
              const diff = item.prev != null ? item.curr - item.prev : null;
              return [
                item.name,
                formatVal(item.curr),
                item.prev != null ? formatVal(item.prev) : '—',
                diff != null ? (diff > 0 ? `+${formatVal(diff)}` : formatVal(diff)) : '—',
              ];
            })}
          />
        </>
      ) : (
        <div className={styles.emptyState}>
          <Trophy size={22} aria-hidden="true" />
          <div className={styles.emptyStateTitle}>No lifts tracked yet</div>
          <div className={styles.emptyStateSub}>
            Log strength workouts with working sets to see your progressive overload curve.
          </div>
        </div>
      )}
    </motion.section>
  );
};
