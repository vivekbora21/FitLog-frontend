'use client';

import React, { useId, useState } from 'react';
import { BarChart3, ChevronDown, Dumbbell } from 'lucide-react';
import styles from '@/app/(app)/page.module.css';

export type TrainingRangeOption = 'Last 4 Weeks' | 'Last 8 Weeks' | 'Last 12 Weeks';
export type StrengthMetricMode = 'weight' | 'e1rm' | 'volume';

export interface TrainingExerciseProgression {
  exercise: string;
  curr: number;
  prev: number | null;
  currE1rm?: number;
  prevE1rm?: number | null;
  currVolume?: number;
  prevVolume?: number | null;
  isPr?: boolean;
}

interface TrainingProgressCardProps {
  trainingProgressExercises: TrainingExerciseProgression[];
  trainingRange: TrainingRangeOption;
  onTrainingRangeChange: (range: TrainingRangeOption) => void;
  isDropdownOpen: boolean;
  onToggleDropdown: () => void;
}

function splitExerciseLabel(name: string): [string, string | null] {
  if (name.length <= 15) return [name, null];
  const words = name.split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if (!line2 && (line1 ? `${line1} ${w}` : w).length <= 14) {
      line1 = line1 ? `${line1} ${w}` : w;
    } else {
      line2 = line2 ? `${line2} ${w}` : w;
    }
  }
  if (!line1) return [name.slice(0, 13), name.slice(13, 24)];
  return [line1, line2.length > 16 ? line2.slice(0, 14) + '...' : line2 || null];
}

function formatMetricVal(v: number, mode: StrengthMetricMode): string {
  if (mode === 'volume' && v >= 1000) {
    return `${(v / 1000).toFixed(1)}k`;
  }
  return String(Math.round(v * 10) / 10);
}

export const TrainingProgressCard: React.FC<TrainingProgressCardProps> = ({
  trainingProgressExercises,
  trainingRange,
  onTrainingRangeChange,
  isDropdownOpen,
  onToggleDropdown,
}) => {
  const barGradId = useId();
  const [metricMode, setMetricMode] = useState<StrengthMetricMode>('weight');

  const items = trainingProgressExercises.slice(0, 4).map((ex) => {
    const currVal =
      metricMode === 'e1rm'
        ? (ex.currE1rm ?? ex.curr)
        : metricMode === 'volume'
          ? (ex.currVolume ?? ex.curr)
          : ex.curr;
    const prevVal =
      metricMode === 'e1rm'
        ? (ex.prevE1rm !== undefined ? ex.prevE1rm : ex.prev)
        : metricMode === 'volume'
          ? (ex.prevVolume !== undefined ? ex.prevVolume : null)
          : ex.prev;
    return {
      exercise: ex.exercise,
      curr: currVal,
      prev: prevVal,
      isPr: Boolean(ex.isPr),
    };
  });

  const unitLabel = metricMode === 'volume' ? 'kg vol' : 'kg';

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>
          <BarChart3 size={18} className={styles.cardIcon} />
          Training Progress
        </span>

        <div className={styles.cardHeaderLeft}>
          <div className={styles.pillGroup}>
            {(
              [
                { key: 'weight', label: 'Top Wt' },
                { key: 'e1rm', label: 'Est. 1RM' },
                { key: 'volume', label: 'Volume' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setMetricMode(opt.key)}
                className={`${styles.pillBtn} ${metricMode === opt.key ? styles.pillBtnActive : ''}`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={onToggleDropdown}
              className={styles.timeDropdown}
              aria-expanded={isDropdownOpen}
            >
              <span>{trainingRange}</span>
              <ChevronDown size={13} />
            </button>

            {isDropdownOpen && (
              <div className={styles.dropdownMenu}>
                {(['Last 4 Weeks', 'Last 8 Weeks', 'Last 12 Weeks'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onTrainingRangeChange(opt);
                      onToggleDropdown();
                    }}
                    className={`${styles.dropdownItem} ${
                      trainingRange === opt ? styles.dropdownItemActive : ''
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.trainingLegendRow}>
        <div className={styles.trainingLegend}>
          <div className={styles.legendItem}>
            <span className={styles.mintDot} />
            <span>Previous Window</span>
          </div>
          <div className={styles.legendItem}>
            <span className={styles.tealDot} />
            <span>Current ({unitLabel})</span>
          </div>
        </div>
      </div>

      {/* Grouped Bar Chart or Clean Empty State */}
      {items.length > 0 ? (() => {
        const rawMax = Math.max(1, ...items.flatMap((item) => [item.curr, item.prev ?? 0]));
        const step = metricMode === 'volume'
          ? Math.max(250, Math.ceil(rawMax / 4 / 250) * 250)
          : Math.max(5, Math.ceil(rawMax / 4 / 5) * 5);
        const chartMax = step * 4;

        return (
          <div className={styles.chartContainer}>
            <svg viewBox="0 0 500 220" className={styles.chartSvg} role="img" aria-label="Strength progression grouped bar chart">
              <defs>
                <linearGradient id={barGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary-light)" />
                  <stop offset="100%" stopColor="var(--color-primary)" />
                </linearGradient>
              </defs>

              {[1, 0.75, 0.5, 0.25, 0].map((frac) => {
                const tick = Math.round(chartMax * frac);
                const y = 28 + (1 - frac) * 138;
                return (
                  <g key={tick}>
                    <line
                      x1="40"
                      y1={y}
                      x2="484"
                      y2={y}
                      stroke="var(--border-subtle)"
                      strokeWidth="1"
                      strokeDasharray={frac === 0 ? undefined : '3 3'}
                    />
                    <text
                      x="34"
                      y={y + 4}
                      fill="var(--text-muted)"
                      fontSize="10"
                      fontWeight="500"
                      textAnchor="end"
                      fontFamily="inherit"
                    >
                      {tick >= 1000 ? `${(tick / 1000).toFixed(1)}k` : tick}
                    </text>
                  </g>
                );
              })}

              {items.map((item, idx) => {
                const total = items.length;
                const colWidth = 436 / Math.max(1, total);
                const center = 46 + colWidth * idx + colWidth / 2;
                const barWidth = 24;
                const barGap = 6;
                const hasPrev = item.prev != null && item.prev > 0;
                const prevX = center - barWidth - barGap / 2;
                const currX = hasPrev ? center + barGap / 2 : center - barWidth / 2;
                const prevHeight = hasPrev ? Math.min(138, ((item.prev as number) / chartMax) * 138) : 0;
                const currHeight = Math.min(138, (item.curr / chartMax) * 138);
                const prevY = 166 - prevHeight;
                const currY = 166 - currHeight;
                const delta = hasPrev ? Math.round((item.curr - (item.prev as number)) * 10) / 10 : 0;
                const [line1, line2] = splitExerciseLabel(item.exercise);

                return (
                  <g key={item.exercise}>
                    <title>
                      {`${item.exercise}: ${item.curr} ${unitLabel}${hasPrev ? ` (prev ${item.prev} ${unitLabel})` : ''}${item.isPr ? ' — New PR' : ''}`}
                    </title>

                    {hasPrev && (
                      <>
                        <rect
                          x={prevX}
                          y={prevY}
                          width={barWidth}
                          height={prevHeight}
                          fill="var(--text-muted)"
                          fillOpacity="0.32"
                          rx="5"
                        />
                        <text
                          x={prevX + barWidth / 2}
                          y={prevY - 6}
                          fill="var(--text-muted)"
                          fontSize="10"
                          fontWeight="600"
                          textAnchor="middle"
                        >
                          {formatMetricVal(item.prev as number, metricMode)}
                        </text>
                      </>
                    )}

                    <rect
                      x={currX}
                      y={currY}
                      width={barWidth}
                      height={currHeight}
                      fill={`url(#${barGradId})`}
                      rx="5"
                    />
                    <text
                      x={currX + barWidth / 2}
                      y={currY - 6}
                      fill="var(--text-primary)"
                      fontSize="10.5"
                      fontWeight="700"
                      textAnchor="middle"
                    >
                      {formatMetricVal(item.curr, metricMode)}
                    </text>

                    {(delta > 0 || item.isPr) && (
                      <text
                        x={currX + barWidth / 2}
                        y={currY - 17}
                        fill="var(--color-primary)"
                        fontSize="9"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        {delta > 0 ? `+${formatMetricVal(delta, metricMode)}` : ''}
                        {item.isPr ? ' ★' : ''}
                      </text>
                    )}

                    <text
                      x={center}
                      y="184"
                      fill="var(--text-secondary)"
                      fontSize="10.5"
                      fontWeight="600"
                      textAnchor="middle"
                      fontFamily="inherit"
                    >
                      <tspan x={center} dy="0">{line1}</tspan>
                      {line2 && <tspan x={center} dy="13">{line2}</tspan>}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        );
      })() : (
        <div className={styles.emptyCardMessage}>
          <Dumbbell size={28} className={styles.emptyIcon} />
          <h4 className={styles.emptyCardTitle}>No Strength PRs Logged Yet</h4>
          <p className={styles.emptyCardSub}>
            Complete workout sessions to track your compound lift progression across cycles.
          </p>
        </div>
      )}
    </div>
  );
};
