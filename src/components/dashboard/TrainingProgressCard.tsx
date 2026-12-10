'use client';

import React, { useId } from 'react';
import { BarChart3, ChevronDown, Dumbbell } from 'lucide-react';
import styles from '@/app/app/page.module.css';

export interface TrainingExerciseProgression {
  exercise: string;
  curr: number;
  // null when no real prior session weight exists for this lift — render as
  // "no prior data" rather than inventing one.
  prev: number | null;
}

interface TrainingProgressCardProps {
  trainingProgressExercises: TrainingExerciseProgression[];
  trainingRange: 'Last 4 Weeks' | 'Last 8 Weeks';
  onTrainingRangeChange: (range: 'Last 4 Weeks' | 'Last 8 Weeks') => void;
  isDropdownOpen: boolean;
  onToggleDropdown: () => void;
}

function splitExerciseLabel(name: string): [string, string | null] {
  if (name.length <= 16) return [name, null];
  const words = name.split(/\s+/);
  let line1 = '';
  let line2 = '';
  for (const w of words) {
    if (!line2 && (line1 ? `${line1} ${w}` : w).length <= 15) {
      line1 = line1 ? `${line1} ${w}` : w;
    } else {
      line2 = line2 ? `${line2} ${w}` : w;
    }
  }
  if (!line1) return [name.slice(0, 14), name.slice(14)];
  return [line1, line2 || null];
}

export const TrainingProgressCard: React.FC<TrainingProgressCardProps> = ({
  trainingProgressExercises,
  trainingRange,
  onTrainingRangeChange,
  isDropdownOpen,
  onToggleDropdown,
}) => {
  const barGradId = useId();

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.cardTitle}>
          <BarChart3 size={18} className={styles.cardIcon} />
          Training Progress
        </span>

        <div className={styles.cardHeaderLeft}>
          <div className={styles.trainingLegend}>
            <div className={styles.legendItem}>
              <span className={styles.mintDot} />
              <span>Previous</span>
            </div>
            <div className={styles.legendItem}>
              <span className={styles.tealDot} />
              <span>Current (kg)</span>
            </div>
          </div>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={onToggleDropdown}
              className={styles.timeDropdown}
            >
              <span>{trainingRange}</span>
              <ChevronDown size={13} />
            </button>

            {isDropdownOpen && (
              <div className={styles.dropdownMenu}>
                {(['Last 4 Weeks', 'Last 8 Weeks'] as const).map((opt) => (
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

      {/* Grouped Bar Chart or Clean Empty State */}
      {trainingProgressExercises.length > 0 ? (() => {
        const rawMax = Math.max(
          1,
          ...trainingProgressExercises.flatMap((item) => [item.curr, item.prev ?? 0])
        );
        const step = Math.max(5, Math.ceil(rawMax / 4 / 5) * 5);
        const chartMax = step * 4;

        return (
          <div className={styles.chartContainer}>
            <svg viewBox="0 0 500 218" className={styles.chartSvg}>
              <defs>
                <linearGradient id={barGradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary-light)" />
                  <stop offset="100%" stopColor="var(--color-primary)" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines */}
              {[1, 0.75, 0.5, 0.25, 0].map((frac) => {
                const tick = Math.round(chartMax * frac);
                const y = 26 + (1 - frac) * 140;
                return (
                  <g key={tick}>
                    <line
                      x1="36"
                      y1={y}
                      x2="484"
                      y2={y}
                      stroke="var(--border-subtle)"
                      strokeWidth="1"
                      strokeDasharray={frac === 0 ? undefined : '3 3'}
                    />
                    <text
                      x="28"
                      y={y + 4}
                      fill="var(--text-muted)"
                      fontSize="10"
                      fontWeight="500"
                      textAnchor="end"
                      fontFamily="inherit"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Grouped Bars */}
              {trainingProgressExercises.map((item, idx) => {
                const total = trainingProgressExercises.length;
                const colWidth = 440 / Math.max(1, total);
                const center = 42 + colWidth * idx + colWidth / 2;
                const barWidth = 24;
                const barGap = 6;
                const hasPrev = item.prev != null;
                const prevX = center - barWidth - barGap / 2;
                const currX = hasPrev ? center + barGap / 2 : center - barWidth / 2;
                const prevHeight = hasPrev ? Math.min(140, ((item.prev as number) / chartMax) * 140) : 0;
                const currHeight = Math.min(140, (item.curr / chartMax) * 140);
                const prevY = 166 - prevHeight;
                const currY = 166 - currHeight;
                const delta = hasPrev ? Math.round((item.curr - (item.prev as number)) * 10) / 10 : 0;
                const [line1, line2] = splitExerciseLabel(item.exercise);

                return (
                  <g key={item.exercise}>
                    <title>
                      {`${item.exercise}: ${item.curr} kg${hasPrev ? ` (prev ${item.prev} kg)` : ''}`}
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
                          {item.prev}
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
                      {item.curr}
                    </text>

                    {delta > 0 && (
                      <text
                        x={currX + barWidth / 2}
                        y={currY - 17}
                        fill="var(--color-primary)"
                        fontSize="9"
                        fontWeight="800"
                        textAnchor="middle"
                      >
                        +{delta}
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
