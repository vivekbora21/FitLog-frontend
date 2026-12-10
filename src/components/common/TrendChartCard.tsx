'use client';

import React, { useId } from 'react';
import { TrendingUp, Scale, Ruler, Target } from 'lucide-react';
import styles from './TrendChartCard.module.css';

export interface TrendAnalysis {
  hasData: boolean;
  unit: string;
  currentText: string;
  changeText: string;
  isChangeNegative: boolean;
  goalText: string;
  points: Array<{ x: number; y: number; val: number; date: string; rawDate: string }>;
  pathD: string;
  goalY: number;
  yTicks: number[];
  minVal: number;
  maxVal: number;
  padTop: number;
  usableH: number;
  range: number;
}

export interface MetricTabOption<T extends string = string> {
  key: T;
  label: string;
  icon?: React.ReactNode;
}

export interface TrendChartCardProps<T extends string = string> {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  activeMetricTab: T;
  onMetricTabChange: (tab: T) => void;
  metricTabs?: MetricTabOption<T>[];
  timeRange: '7D' | '30D' | '60D';
  onTimeRangeChange: (range: '7D' | '30D' | '60D') => void;
  trendAnalysis: TrendAnalysis;
  hoveredPoint: { x: number; y: number; date: string; value: number; unit: string } | null;
  onHoverPoint: (pt: { x: number; y: number; date: string; value: number; unit: string } | null) => void;
  showGoal?: boolean;
  showLatestBadge?: boolean;
}

function buildSmoothSpline(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;

    // Clamp Y control points within segment bounds to preserve monotonicity on flat runs
    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    const cp1y = Math.min(maxY, Math.max(minY, p1.y + (p2.y - p0.y) / 6));
    const cp2y = Math.min(maxY, Math.max(minY, p2.y - (p3.y - p1.y) / 6));

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function TrendChartCard<T extends string = string>({
  title = 'Bodyweight & Waist Trend',
  subtitle,
  icon,
  activeMetricTab,
  onMetricTabChange,
  metricTabs,
  timeRange,
  onTimeRangeChange,
  trendAnalysis,
  hoveredPoint,
  onHoverPoint,
  showGoal = true,
  showLatestBadge = false,
}: TrendChartCardProps<T>) {
  const gradId = useId();
  const tabs: MetricTabOption<T>[] = metricTabs || [
    { key: 'weight' as unknown as T, label: 'Weight', icon: <Scale size={12} /> },
    { key: 'waist' as unknown as T, label: 'Waist', icon: <Ruler size={12} /> },
  ];

  const smoothD =
    trendAnalysis.points.length >= 2
      ? buildSmoothSpline(trendAnalysis.points)
      : trendAnalysis.pathD;

  const baseBottomY = trendAnalysis.padTop + trendAnalysis.usableH;
  const areaD =
    trendAnalysis.points.length >= 2 && smoothD
      ? `${smoothD} L ${trendAnalysis.points[trendAnalysis.points.length - 1].x} ${baseBottomY} L ${trendAnalysis.points[0].x} ${baseBottomY} Z`
      : '';

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className={styles.cardTitle}>
              {icon || <TrendingUp size={18} className={styles.cardIcon} />}
              {title}
            </span>
            {subtitle && (
              <span className={styles.cardSubtitle}>
                {subtitle}
              </span>
            )}
          </div>

          {/* Metric Mode Toggle */}
          <div className={styles.pillGroup}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => onMetricTabChange(tab.key)}
                className={`${styles.pillBtn} ${activeMetricTab === tab.key ? styles.pillBtnActive : ''}`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

          {/* Timeframe Toggle (7D / 30D / 60D) */}
          <div className={styles.pillGroup}>
            {(['7D', '30D', '60D'] as const).map((range) => (
              <button
                key={range}
                type="button"
                onClick={() => onTimeRangeChange(range)}
                className={`${styles.pillBtn} ${timeRange === range ? styles.pillBtnActive : ''}`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Stat Summary Right */}
        {trendAnalysis.hasData && (
          <div className={styles.trendStatsRight}>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Latest</span>
              <span className={`${styles.statValue} tabular-nums`}>{trendAnalysis.currentText}</span>
            </div>
            <div className={styles.statItem}>
              <span className={styles.statLabel}>Change ({timeRange.toLowerCase()})</span>
              <span className={`${trendAnalysis.isChangeNegative ? styles.statValueGreen : styles.statValue} tabular-nums`}>
                {trendAnalysis.changeText}
              </span>
            </div>
            {showGoal && (
              <div className={styles.statItem}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                  <Target size={11} className={styles.cardIcon} />
                  <span className={styles.statLabel}>Goal</span>
                </div>
                <span className={`${styles.statValue} tabular-nums`}>{trendAnalysis.goalText}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Dynamic SVG Line Chart or Clean Empty State */}
      {trendAnalysis.hasData ? (
        <div className={styles.chartContainer}>
          <svg viewBox="0 0 740 196" className={styles.chartSvg}>
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines based on Y-ticks */}
            {trendAnalysis.yTicks.map((tickVal) => {
              const y = trendAnalysis.padTop + (1 - (tickVal - trendAnalysis.minVal) / trendAnalysis.range) * trendAnalysis.usableH;
              return (
                <g key={tickVal}>
                  <line
                    x1="40"
                    y1={y}
                    x2="710"
                    y2={y}
                    stroke="var(--border-subtle)"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  <text
                    x="32"
                    y={y + 4}
                    fill="var(--text-muted)"
                    fontSize="10"
                    textAnchor="end"
                    fontFamily="inherit"
                  >
                    {tickVal}
                  </text>
                </g>
              );
            })}

            {/* Goal Line + Pill Badge */}
            {showGoal && trendAnalysis.goalY > 0 && (
              <g>
                <line
                  x1="40"
                  y1={trendAnalysis.goalY}
                  x2="710"
                  y2={trendAnalysis.goalY}
                  stroke="var(--color-primary-light)"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                  opacity="0.85"
                />
                {trendAnalysis.goalText !== '—' && (
                  <g transform={`translate(636, ${Math.max(12, trendAnalysis.goalY - 14)})`}>
                    <rect
                      x="0"
                      y="0"
                      width="74"
                      height="16"
                      rx="8"
                      fill="var(--color-primary)"
                    />
                    <text
                      x="37"
                      y="11"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9"
                      fontWeight="700"
                      fontFamily="inherit"
                    >
                      Goal {trendAnalysis.goalText}
                    </text>
                  </g>
                )}
              </g>
            )}

            {/* Vertical Hover Crosshair */}
            {hoveredPoint && (
              <line
                x1={hoveredPoint.x}
                y1={trendAnalysis.padTop}
                x2={hoveredPoint.x}
                y2={baseBottomY}
                stroke="var(--color-primary)"
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity="0.6"
              />
            )}

            {/* Gradient Area Fill under trend curve */}
            {areaD && <path d={areaD} fill={`url(#${gradId})`} />}

            {/* Smooth Trend Curve */}
            {smoothD && (
              <path
                d={smoothD}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )}

            {/* Interactive Data Dots */}
            {trendAnalysis.points.map((pt, idx) => {
              const isLast = idx === trendAnalysis.points.length - 1;
              const isHovered = hoveredPoint?.date === pt.date;
              return (
                <g key={idx}>
                  {(isLast || isHovered) && (
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 10 : 8}
                      fill="var(--color-primary)"
                      opacity="0.2"
                      style={{ pointerEvents: 'none' }}
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isHovered ? 5.5 : isLast ? 4.8 : 3.5}
                    fill={isHovered || isLast ? 'var(--color-primary-light)' : 'var(--color-primary)'}
                    stroke="var(--bg-surface)"
                    strokeWidth="2"
                    style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
                    onMouseEnter={() =>
                      onHoverPoint({ x: pt.x, y: pt.y, date: pt.date, value: pt.val, unit: trendAnalysis.unit })
                    }
                    onMouseLeave={() => onHoverPoint(null)}
                  />

                  {/* Floating badge over latest point */}
                  {showLatestBadge && isLast && (
                    <g transform={`translate(${pt.x}, ${pt.y - 12})`}>
                      <rect x="-16" y="-13" width="32" height="16" rx="8" fill="var(--color-primary)" />
                      <text
                        x="0"
                        y="-2"
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize="9"
                        fontWeight="700"
                        fontFamily="Outfit, sans-serif"
                      >
                        {pt.val}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* X-axis Date Labels */}
            {trendAnalysis.points.map((pt, idx) => {
              const totalPoints = trendAnalysis.points.length;
              const shouldShow =
                totalPoints <= 12 || idx === 0 || idx === totalPoints - 1 || idx % Math.ceil(totalPoints / 12) === 0;
              if (!shouldShow) return null;

              return (
                <text
                  key={idx}
                  x={pt.x}
                  y="184"
                  fill="var(--text-muted)"
                  fontSize="9.5"
                  fontWeight="500"
                  textAnchor="middle"
                  fontFamily="inherit"
                >
                  {pt.date}
                </text>
              );
            })}
          </svg>

          {/* Tooltip */}
          {hoveredPoint && (
            <div
              className={styles.tooltip}
              style={{
                left: `${(hoveredPoint.x / 740) * 100}%`,
                top: `${(hoveredPoint.y / 196) * 100}%`,
              }}
            >
              {hoveredPoint.date}: <strong>{hoveredPoint.value} {hoveredPoint.unit}</strong>
            </div>
          )}
        </div>
      ) : (
        <div className={styles.emptyCardMessage}>
          <Scale size={28} className={styles.emptyIcon} />
          <h4 className={styles.emptyCardTitle}>No {activeMetricTab} Entries Found</h4>
          <p className={styles.emptyCardSub}>
            Log your check-in to track your physical transformation trend.
          </p>
        </div>
      )}

      {/* Chart Legend */}
      {trendAnalysis.hasData && (
        <div className={styles.chartLegend}>
          <div className={styles.legendItem}>
            <span className={styles.legendDotGreen} />
            <span>{String(activeMetricTab).toUpperCase()} ({trendAnalysis.unit})</span>
          </div>
          {showGoal && trendAnalysis.goalText !== '—' && (
            <div className={styles.legendItem}>
              <span className={styles.legendDashedGreen} />
              <span>Target ({trendAnalysis.goalText})</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
