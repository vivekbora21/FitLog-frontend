'use client';

import React, { useId, useState } from 'react';
import { TrendingUp, Scale, Ruler, Target } from 'lucide-react';
import styles from './TrendChartCard.module.css';

export interface TrendAnalysis {
  hasData: boolean;
  unit: string;
  currentText: string;
  changeText: string;
  isChangeNegative: boolean;
  goalText: string;
  points: Array<{
    x: number;
    y: number;
    val: number;
    date: string;
    rawDate: string;
    rollingAvg?: number | null;
    targetVal?: number | null;
  }>;
  rollingPoints?: Array<{ x: number; y: number; val: number }>;
  corridorPoints?: Array<{ x: number; y: number; val: number }>;
  pathD: string;
  goalY: number;
  yTicks: number[];
  minVal: number;
  maxVal: number;
  padTop: number;
  usableH: number;
  range: number;
}

export interface BarTrendItem {
  label: string;
  rawDate: string;
  primaryVal: number;
  primaryLabel: string;
  targetVal?: number | null;
  secondaryVal?: number | null;
  secondaryLabel?: string;
}

export interface BarTrendConfig {
  hasData: boolean;
  emptyTitle: string;
  emptySub: string;
  items: BarTrendItem[];
  primaryName: string;
  primaryColor: string;
  secondaryName?: string;
  secondaryColor?: string;
  targetLineLabel?: string;
  unit: string;
  secondaryUnit?: string;
  summaryStats: Array<{ label: string; value: string; isPositive?: boolean }>;
}

export interface MetricTabOption<T extends string = string> {
  key: T;
  label: string;
  icon?: React.ReactNode;
}

export interface TrendChartCardProps<T extends string = string, R extends string = '7D' | '30D' | '60D'> {
  title?: string;
  subtitle?: string;
  icon?: React.ReactNode;
  activeMetricTab: T;
  onMetricTabChange: (tab: T) => void;
  metricTabs?: MetricTabOption<T>[];
  timeRange: R;
  onTimeRangeChange: (range: R) => void;
  ranges?: R[];
  trendAnalysis: TrendAnalysis;
  barTrend?: BarTrendConfig | null;
  hoveredPoint: { x: number; y: number; date: string; value: number; unit: string; extra?: string } | null;
  onHoverPoint: (pt: { x: number; y: number; date: string; value: number; unit: string; extra?: string } | null) => void;
  showGoal?: boolean;
  showLatestBadge?: boolean;
  enableOverlayToggles?: boolean;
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

    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    const cp1y = Math.min(maxY, Math.max(minY, p1.y + (p2.y - p0.y) / 6));
    const cp2y = Math.min(maxY, Math.max(minY, p2.y - (p3.y - p1.y) / 6));

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function TrendChartCard<T extends string = string, R extends string = '7D' | '30D' | '60D'>({
  title = 'Bodyweight & Waist Trend',
  subtitle,
  icon,
  activeMetricTab,
  onMetricTabChange,
  metricTabs,
  timeRange,
  onTimeRangeChange,
  ranges,
  trendAnalysis,
  barTrend = null,
  hoveredPoint,
  onHoverPoint,
  showGoal = true,
  showLatestBadge = false,
  enableOverlayToggles = false,
}: TrendChartCardProps<T, R>) {
  const gradId = useId();
  const [showRolling, setShowRolling] = useState(true);
  const [showCorridor, setShowCorridor] = useState(true);
  const [hoveredBarIdx, setHoveredBarIdx] = useState<number | null>(null);

  const tabs: MetricTabOption<T>[] = metricTabs || [
    { key: 'weight' as unknown as T, label: 'Weight', icon: <Scale size={12} /> },
    { key: 'waist' as unknown as T, label: 'Waist', icon: <Ruler size={12} /> },
  ];
  const rangeList = (ranges || (['7D', '30D', '60D'] as R[]));

  const isBarMode = Boolean(barTrend);

  const smoothD =
    trendAnalysis.points.length >= 2
      ? buildSmoothSpline(trendAnalysis.points)
      : trendAnalysis.pathD;

  const rollingD =
    trendAnalysis.rollingPoints && trendAnalysis.rollingPoints.length >= 2
      ? buildSmoothSpline(trendAnalysis.rollingPoints)
      : '';

  const corridorD =
    trendAnalysis.corridorPoints && trendAnalysis.corridorPoints.length >= 2
      ? trendAnalysis.corridorPoints
          .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
          .join(' ')
      : '';

  const baseBottomY = trendAnalysis.padTop + trendAnalysis.usableH;
  const areaD =
    trendAnalysis.points.length >= 2 && smoothD
      ? `${smoothD} L ${trendAnalysis.points[trendAnalysis.points.length - 1].x} ${baseBottomY} L ${trendAnalysis.points[0].x} ${baseBottomY} Z`
      : '';

  const hasRollingOverlay = Boolean(enableOverlayToggles && rollingD);
  const hasCorridorOverlay = Boolean(enableOverlayToggles && corridorD);

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderLeft}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span className={styles.cardTitle}>
              {icon || <TrendingUp size={18} className={styles.cardIcon} />}
              {title}
            </span>
            {subtitle && <span className={styles.cardSubtitle}>{subtitle}</span>}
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

          {/* Timeframe Toggle */}
          <div className={styles.pillGroup}>
            {rangeList.map((range) => (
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

          {(hasRollingOverlay || hasCorridorOverlay) && !isBarMode && (
            <div className={styles.overlayToggleRow}>
              {hasRollingOverlay && (
                <label className={styles.overlayToggleLabel}>
                  <input
                    type="checkbox"
                    checked={showRolling}
                    onChange={(e) => setShowRolling(e.target.checked)}
                  />
                  <span>7d Avg</span>
                </label>
              )}
              {hasCorridorOverlay && (
                <label className={styles.overlayToggleLabel}>
                  <input
                    type="checkbox"
                    checked={showCorridor}
                    onChange={(e) => setShowCorridor(e.target.checked)}
                  />
                  <span>Trajectory</span>
                </label>
              )}
            </div>
          )}
        </div>

        {/* Stat Summary Right */}
        {isBarMode && barTrend?.hasData ? (
          <div className={styles.trendStatsRight}>
            {barTrend.summaryStats.map((st) => (
              <div key={st.label} className={styles.statItem}>
                <span className={styles.statLabel}>{st.label}</span>
                <span className={`${st.isPositive ? styles.statValueGreen : styles.statValue} tabular-nums`}>
                  {st.value}
                </span>
              </div>
            ))}
          </div>
        ) : !isBarMode && trendAnalysis.hasData ? (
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
        ) : null}
      </div>

      {/* Bar Mode (Nutrition / Volume & Burn) */}
      {isBarMode && barTrend ? (
        barTrend.hasData ? (
          (() => {
            const items = barTrend.items;
            const svgW = 740;
            const svgH = 196;
            const pL = 46;
            const pR = 24;
            const pT = 18;
            const pB = 30;
            const uW = svgW - pL - pR;
            const uH = svgH - pT - pB;

            const maxPrimary = Math.max(
              1,
              ...items.flatMap((it) => [it.primaryVal, it.targetVal ?? 0])
            );
            const niceMax = Math.ceil((maxPrimary * 1.12) / 50) * 50 || 100;
            const yOf = (v: number) => pT + (1 - Math.min(1, v / niceMax)) * uH;
            const colW = uW / Math.max(1, items.length);
            const barW = Math.min(28, Math.max(8, colW * 0.56));

            const maxSecondary = Math.max(1, ...items.map((it) => it.secondaryVal ?? 0));
            const hasSecondary = items.some((it) => (it.secondaryVal ?? 0) > 0);
            const secondaryPoints = hasSecondary
              ? items.map((it, idx) => ({
                  x: pL + idx * colW + colW / 2,
                  y: pT + (1 - (it.secondaryVal ?? 0) / (maxSecondary * 1.15)) * uH,
                }))
              : [];
            const secondaryPath = secondaryPoints.length >= 2 ? buildSmoothSpline(secondaryPoints) : '';

            const firstTarget = items.find((it) => it.targetVal && it.targetVal > 0)?.targetVal ?? null;
            const activeItem = hoveredBarIdx != null ? items[hoveredBarIdx] : null;
            const activeX = hoveredBarIdx != null ? pL + hoveredBarIdx * colW + colW / 2 : 0;
            const activeY = hoveredBarIdx != null ? yOf(items[hoveredBarIdx].primaryVal) : 0;

            return (
              <>
                <div className={styles.chartContainer}>
                  <svg viewBox={`0 0 ${svgW} ${svgH}`} className={styles.chartSvg} role="img" aria-label={title}>
                    {[0, 0.33, 0.66, 1].map((f) => {
                      const val = Math.round(niceMax * f);
                      const y = pT + (1 - f) * uH;
                      return (
                        <g key={val}>
                          <line
                            x1={pL}
                            y1={y}
                            x2={svgW - pR}
                            y2={y}
                            stroke="var(--border-subtle)"
                            strokeWidth="1"
                            strokeDasharray={f === 0 ? undefined : '3 3'}
                          />
                          <text
                            x={pL - 8}
                            y={y + 4}
                            fill="var(--text-muted)"
                            fontSize="10"
                            textAnchor="end"
                            fontFamily="inherit"
                          >
                            {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                          </text>
                        </g>
                      );
                    })}

                    {firstTarget && (
                      <line
                        x1={pL}
                        y1={yOf(firstTarget)}
                        x2={svgW - pR}
                        y2={yOf(firstTarget)}
                        stroke={barTrend.primaryColor}
                        strokeWidth="1.5"
                        strokeDasharray="5 4"
                        opacity="0.75"
                      />
                    )}

                    {items.map((item, idx) => {
                      const cx = pL + idx * colW + colW / 2;
                      const y = yOf(item.primaryVal);
                      const h = pT + uH - y;
                      const isHov = hoveredBarIdx === idx;
                      const showLabel =
                        items.length <= 12 || idx === 0 || idx === items.length - 1 || idx % Math.ceil(items.length / 10) === 0;

                      return (
                        <g key={item.rawDate + idx}>
                          <rect
                            x={cx - barW / 2}
                            y={y}
                            width={barW}
                            height={Math.max(2, h)}
                            rx="4"
                            fill={barTrend.primaryColor}
                            opacity={isHov ? 1 : 0.82}
                            tabIndex={0}
                            style={{ cursor: 'pointer', transition: 'opacity 150ms ease' }}
                            aria-label={`${item.label}: ${item.primaryLabel}`}
                            onMouseEnter={() => setHoveredBarIdx(idx)}
                            onFocus={() => setHoveredBarIdx(idx)}
                            onMouseLeave={() => setHoveredBarIdx(null)}
                            onBlur={() => setHoveredBarIdx(null)}
                          />
                          {showLabel && (
                            <text
                              x={cx}
                              y="184"
                              fill="var(--text-muted)"
                              fontSize="9.5"
                              fontWeight="500"
                              textAnchor="middle"
                              fontFamily="inherit"
                            >
                              {item.label}
                            </text>
                          )}
                        </g>
                      );
                    })}

                    {secondaryPath && (
                      <path
                        d={secondaryPath}
                        fill="none"
                        stroke={barTrend.secondaryColor || 'var(--color-protein)'}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                        style={{ pointerEvents: 'none' }}
                      />
                    )}
                    {secondaryPoints.map((pt, idx) => (
                      <circle
                        key={idx}
                        cx={pt.x}
                        cy={pt.y}
                        r={hoveredBarIdx === idx ? 4.5 : 3}
                        fill={barTrend.secondaryColor || 'var(--color-protein)'}
                        stroke="var(--bg-surface)"
                        strokeWidth="1.5"
                        style={{ pointerEvents: 'none' }}
                      />
                    ))}
                  </svg>

                  {activeItem && (
                    <div
                      className={styles.tooltip}
                      style={{
                        left: `${Math.min(84, Math.max(16, (activeX / svgW) * 100))}%`,
                        top: `${Math.max(12, (activeY / svgH) * 100)}%`,
                      }}
                    >
                      <div>
                        <strong>{activeItem.label}</strong>: {activeItem.primaryLabel}
                      </div>
                      {activeItem.secondaryLabel && (
                        <div>{activeItem.secondaryLabel}</div>
                      )}
                    </div>
                  )}
                </div>

                <div className={styles.chartLegend}>
                  <div className={styles.legendItem}>
                    <span className={styles.legendDotGreen} style={{ background: barTrend.primaryColor }} />
                    <span>{barTrend.primaryName}</span>
                  </div>
                  {hasSecondary && barTrend.secondaryName && (
                    <div className={styles.legendItem}>
                      <span
                        className={styles.legendSolidLine}
                        style={{ background: barTrend.secondaryColor || 'var(--color-protein)' }}
                      />
                      <span>{barTrend.secondaryName}</span>
                    </div>
                  )}
                  {firstTarget && barTrend.targetLineLabel && (
                    <div className={styles.legendItem}>
                      <span className={styles.legendDashedGreen} style={{ borderColor: barTrend.primaryColor }} />
                      <span>{barTrend.targetLineLabel}</span>
                    </div>
                  )}
                </div>
              </>
            );
          })()
        ) : (
          <div className={styles.emptyCardMessage}>
            <Scale size={28} className={styles.emptyIcon} />
            <h4 className={styles.emptyCardTitle}>{barTrend.emptyTitle}</h4>
            <p className={styles.emptyCardSub}>{barTrend.emptySub}</p>
          </div>
        )
      ) : (
        /* Line / Spline Mode (Weight / Waist / Measurements) */
        <>
          {trendAnalysis.hasData ? (
            <div className={styles.chartContainer}>
              <svg viewBox="0 0 740 196" className={styles.chartSvg} role="img" aria-label={title}>
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {trendAnalysis.yTicks.map((tickVal) => {
                  const y =
                    trendAnalysis.padTop +
                    (1 - (tickVal - trendAnalysis.minVal) / trendAnalysis.range) * trendAnalysis.usableH;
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
                        <rect x="0" y="0" width="74" height="16" rx="8" fill="var(--color-primary)" />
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

                {hasCorridorOverlay && showCorridor && corridorD && (
                  <path
                    d={corridorD}
                    fill="none"
                    stroke="var(--color-cyan)"
                    strokeWidth="1.6"
                    strokeDasharray="4 4"
                    opacity="0.85"
                  />
                )}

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

                {areaD && <path d={areaD} fill={`url(#${gradId})`} />}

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

                {hasRollingOverlay && showRolling && rollingD && (
                  <path
                    d={rollingD}
                    fill="none"
                    stroke="var(--color-violet)"
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    opacity="0.9"
                  />
                )}

                {trendAnalysis.points.map((pt, idx) => {
                  const isLast = idx === trendAnalysis.points.length - 1;
                  const isHovered = hoveredPoint?.date === pt.date;
                  const extraParts: string[] = [];
                  if (pt.rollingAvg != null && showRolling) extraParts.push(`7d avg: ${pt.rollingAvg} ${trendAnalysis.unit}`);
                  if (pt.targetVal != null && showCorridor) extraParts.push(`Target: ${pt.targetVal} ${trendAnalysis.unit}`);
                  const extraStr = extraParts.join(' · ') || undefined;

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
                        tabIndex={0}
                        aria-label={`${pt.date}: ${pt.val} ${trendAnalysis.unit}`}
                        style={{ cursor: 'pointer', transition: 'all 150ms ease' }}
                        onMouseEnter={() =>
                          onHoverPoint({ x: pt.x, y: pt.y, date: pt.date, value: pt.val, unit: trendAnalysis.unit, extra: extraStr })
                        }
                        onFocus={() =>
                          onHoverPoint({ x: pt.x, y: pt.y, date: pt.date, value: pt.val, unit: trendAnalysis.unit, extra: extraStr })
                        }
                        onMouseLeave={() => onHoverPoint(null)}
                        onBlur={() => onHoverPoint(null)}
                      />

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

              {hoveredPoint && (
                <div
                  className={styles.tooltip}
                  style={{
                    left: `${Math.min(84, Math.max(16, (hoveredPoint.x / 740) * 100))}%`,
                    top: `${Math.max(12, (hoveredPoint.y / 196) * 100)}%`,
                  }}
                >
                  <div>
                    {hoveredPoint.date}: <strong>{hoveredPoint.value} {hoveredPoint.unit}</strong>
                  </div>
                  {hoveredPoint.extra && (
                    <div style={{ opacity: 0.85, marginTop: 2 }}>{hoveredPoint.extra}</div>
                  )}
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

          {trendAnalysis.hasData && (
            <div className={styles.chartLegend}>
              <div className={styles.legendItem}>
                <span className={styles.legendDotGreen} />
                <span>{String(activeMetricTab).toUpperCase()} ({trendAnalysis.unit})</span>
              </div>
              {hasRollingOverlay && showRolling && (
                <div className={styles.legendItem}>
                  <span className={styles.legendSolidLine} style={{ background: 'var(--color-violet)' }} />
                  <span>7-Day Rolling Avg</span>
                </div>
              )}
              {hasCorridorOverlay && showCorridor && (
                <div className={styles.legendItem}>
                  <span className={styles.legendDashedGreen} style={{ borderColor: 'var(--color-cyan)' }} />
                  <span>Target Corridor</span>
                </div>
              )}
              {showGoal && trendAnalysis.goalText !== '—' && (
                <div className={styles.legendItem}>
                  <span className={styles.legendDashedGreen} />
                  <span>Goal ({trendAnalysis.goalText})</span>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
