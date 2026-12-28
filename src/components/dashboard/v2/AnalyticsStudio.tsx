'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, Ruler, Scale, Utensils } from 'lucide-react';
import { BodyMeasurement, DashboardStats, JourneyPacingData, WeightEntry } from '@/lib/types';
import { ChartDataTable } from '@/components/ui/ChartDataTable';
import styles from '@/app/(app)/dashboard/dashboard.module.css';

export type StudioMetricTab = 'weight' | 'waist' | 'nutrition' | 'volume';
export type StudioTimeRange = '7D' | '30D' | '60D' | '90D';

interface AnalyticsStudioProps {
  stats: DashboardStats | null;
  pacingData: JourneyPacingData | null;
  weightsList: WeightEntry[];
  measurementsList: BodyMeasurement[];
  targetWeight: number;
  proteinTarget: number;
}

const SVG_W = 680;
const SVG_H = 220;
const PAD_L = 44;
const PAD_R = 20;
const PAD_T = 18;
const PAD_B = 30;
const PLOT_W = SVG_W - PAD_L - PAD_R;
const PLOT_H = SVG_H - PAD_T - PAD_B;

/** Catmull-Rom → cubic-Bézier: an interpolating spline through every point
 *  (not an approximation), so trend lines read as smooth curves instead of
 *  straight jagged segments, without inventing values between real points. */
function smoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length < 3) {
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  }
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)} `;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += `C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)} `;
  }
  return d.trim();
}

export const AnalyticsStudio: React.FC<AnalyticsStudioProps> = ({
  stats,
  pacingData,
  weightsList,
  measurementsList,
  targetWeight,
  proteinTarget,
}) => {
  const [tab, setTab] = useState<StudioMetricTab>('weight');
  const [range, setRange] = useState<StudioTimeRange>('30D');
  const [showRolling, setShowRolling] = useState(true);
  const [showGoal, setShowGoal] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const lineModel = useMemo(() => {
    if (tab !== 'weight' && tab !== 'waist') return null;
    const isWeight = tab === 'weight';
    const unit = isWeight ? 'kg' : 'cm';

    let entries: Array<{ date: string; val: number; rolling: number | null; label: string }> = [];

    if (isWeight) {
      const src = weightsList.length > 0
        ? weightsList
            .filter((w) => w.weight_kg != null)
            .map((w) => ({ date: w.date, val: Number(w.weight_kg), rolling: null as number | null, label: '' }))
            .sort((a, b) => a.date.localeCompare(b.date))
        : (stats?.trends?.weight || [])
            .filter((w) => w.weight_kg != null)
            .map((w) => ({
              date: w.date,
              val: Number(w.weight_kg),
              rolling: w.rolling_avg_7d ?? null,
              label: w.label,
            }))
            .sort((a, b) => a.date.localeCompare(b.date));

      entries = src.map((item, idx) => {
        const parts = item.date.split('-');
        const d = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : new Date(item.date);
        const slice = src.slice(Math.max(0, idx - 6), idx + 1);
        const calcRoll = Math.round((slice.reduce((s, r) => s + r.val, 0) / slice.length) * 100) / 100;
        return {
          date: item.date,
          val: item.val,
          rolling: item.rolling ?? calcRoll,
          label: item.label || d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        };
      });
    } else {
      const src = measurementsList.length > 0
        ? measurementsList
            .filter((m) => m.waist_cm != null && Number(m.waist_cm) > 0)
            .map((m) => ({ date: m.date, val: Number(m.waist_cm), label: '' }))
        : (stats?.trends?.weight || [])
            .filter((w) => w.waist_cm != null && Number(w.waist_cm) > 0)
            .map((w) => ({ date: w.date, val: Number(w.waist_cm), label: w.label || '' }));

      entries = src
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((m) => {
          const parts = m.date.split('-');
          const d = parts.length === 3 ? new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])) : new Date(m.date);
          return {
            date: m.date,
            val: m.val,
            rolling: null,
            label: m.label || d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          };
        });
    }

    if (entries.length === 0) {
      return { hasData: false as const, unit };
    }

    const days = range === '7D' ? 7 : range === '30D' ? 30 : range === '60D' ? 60 : 90;
    const latest = new Date(entries[entries.length - 1].date + 'T00:00:00').getTime();
    const cutoff = latest - (days - 1) * 86400000;
    let filtered = entries.filter((e) => new Date(e.date + 'T00:00:00').getTime() >= cutoff);
    if (filtered.length === 0) filtered = [entries[entries.length - 1]];

    const trajMap = new Map<string, number>();
    if (isWeight && pacingData?.trajectory_curve) {
      pacingData.trajectory_curve.forEach((pt) => {
        if (pt.date && pt.target_weight != null) trajMap.set(pt.date, Number(pt.target_weight));
      });
    }

    const curr = filtered[filtered.length - 1].val;
    const start = filtered[0].val;
    const diff = Number((curr - start).toFixed(2));
    const goal = isWeight
      ? (targetWeight > 0 ? targetWeight : curr)
      : Number(stats?.journey?.target_waist || 80);

    const allVals = [
      ...filtered.map((e) => e.val),
      ...(showRolling ? filtered.map((e) => e.rolling).filter((v): v is number => v != null) : []),
      ...(showGoal && isWeight ? [goal, ...filtered.map((e) => trajMap.get(e.date)).filter((v): v is number => v != null)] : []),
    ];
    const minV = Math.floor(Math.min(...allVals) - 0.8);
    const maxV = Math.ceil(Math.max(...allVals) + 0.8);
    const span = maxV - minV || 1;
    const yFor = (v: number) => PAD_T + (1 - (v - minV) / span) * PLOT_H;

    const points = filtered.map((e, i) => ({
      x: PAD_L + (i / Math.max(1, filtered.length - 1)) * PLOT_W,
      y: yFor(e.val),
      label: e.label,
      val: e.val,
      rolling: e.rolling,
      rollY: e.rolling != null ? yFor(e.rolling) : null,
      goalVal: trajMap.get(e.date) ?? null,
    }));

    const linePath = smoothPath(points.map((p) => ({ x: p.x, y: p.y })));
    const areaPath = `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(PAD_T + PLOT_H).toFixed(1)} L ${points[0].x.toFixed(1)} ${(PAD_T + PLOT_H).toFixed(1)} Z`;

    const rollingPoints = points.filter((p) => p.rollY != null).map((p) => ({ x: p.x, y: p.rollY as number }));
    const rollingPath = isWeight ? smoothPath(rollingPoints) : '';

    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const val = minV + (1 - t) * span;
      return { y: PAD_T + t * PLOT_H, label: val.toFixed(1) };
    });

    return {
      hasData: true as const,
      unit,
      curr,
      diff,
      goal,
      goalY: yFor(goal),
      points,
      linePath,
      areaPath,
      rollingPath,
      yTicks,
    };
  }, [tab, range, weightsList, measurementsList, stats, pacingData, targetWeight, showRolling, showGoal]);

  const barModel = useMemo(() => {
    if (tab !== 'nutrition' && tab !== 'volume') return null;

    if (tab === 'nutrition') {
      const src = stats?.trends?.nutrition || [];
      const limit = range === '7D' ? 7 : range === '30D' ? 30 : 30;
      const sliced = src.slice(-limit);
      const logged = sliced.filter((d) => d.calories > 0 || d.protein > 0);
      if (logged.length === 0) {
        return { hasData: false as const, emptyTitle: 'No nutrition logs yet', emptySub: 'Log meals on the Nutrition page to track calories and protein consistency.' };
      }
      const avgCal = Math.round(logged.reduce((s, d) => s + d.calories, 0) / logged.length);
      const avgPro = Math.round(logged.reduce((s, d) => s + d.protein, 0) / logged.length);
      const maxVal = Math.max(...sliced.map((d) => Math.max(d.calories, d.calories_target || 0)), 100);
      const targets = sliced.map((d) => d.calories_target).filter((v): v is number => Boolean(v));
      const avgTarget = targets.length > 0 ? Math.round(targets.reduce((s, v) => s + v, 0) / targets.length) : null;

      return {
        hasData: true as const,
        color: 'var(--color-calories)',
        unit: 'kcal',
        goal: avgTarget,
        goalLabel: avgTarget != null ? `Target ${avgTarget.toLocaleString()} kcal` : null,
        items: sliced.map((d) => ({
          label: d.label,
          val: d.calories,
          extra: `Protein: ${d.protein}g / ${d.protein_target}g`,
          target: d.calories_target,
        })),
        maxVal,
        summary: [
          { label: 'Avg Calories', val: `${avgCal.toLocaleString()} kcal` },
          { label: 'Avg Protein', val: `${avgPro} g`, good: avgPro >= proteinTarget * 0.9 },
          { label: 'Logged Days', val: `${logged.length}/${sliced.length}` },
        ],
      };
    }

    const src = stats?.trends?.volume || [];
    const days = range === '7D' ? 7 : range === '30D' ? 30 : range === '60D' ? 60 : 90;
    const latestStr = src[src.length - 1]?.date;
    const filtered = latestStr
      ? src.filter((v) => {
          const diff = new Date(latestStr + 'T00:00:00').getTime() - new Date(v.date + 'T00:00:00').getTime();
          return diff <= (days - 1) * 86400000;
        })
      : src;

    if (filtered.length === 0) {
      return { hasData: false as const, emptyTitle: 'No volume sessions yet', emptySub: 'Complete workouts to visualize total session volume and calorie burn.' };
    }
    const totalVol = Math.round(filtered.reduce((s, v) => s + (v.volume_kg || 0), 0));
    const totalBurn = Math.round(filtered.reduce((s, v) => s + (v.calories_burned || 0), 0));
    const maxVal = Math.max(...filtered.map((v) => v.volume_kg), 100);

    return {
      hasData: true as const,
      color: 'var(--color-primary)',
      unit: 'kg',
      goal: null as number | null,
      goalLabel: null as string | null,
      items: filtered.map((v) => ({
        label: v.label,
        val: Math.round(v.volume_kg),
        extra: v.title,
        target: null as number | null,
      })),
      maxVal,
      summary: [
        { label: 'Total Volume', val: `${totalVol.toLocaleString()} kg`, good: true },
        { label: 'Active Burn', val: totalBurn > 0 ? `${totalBurn.toLocaleString()} kcal` : '—' },
        { label: 'Sessions', val: `${filtered.length}` },
      ],
    };
  }, [tab, range, stats, proteinTarget]);

  const tabs: Array<{ key: StudioMetricTab; label: string; icon: React.ReactNode }> = [
    { key: 'weight', label: 'Weight', icon: <Scale size={12} aria-hidden="true" /> },
    { key: 'waist', label: 'Waist', icon: <Ruler size={12} aria-hidden="true" /> },
    { key: 'nutrition', label: 'Nutrition', icon: <Utensils size={12} aria-hidden="true" /> },
    { key: 'volume', label: 'Volume', icon: <Activity size={12} aria-hidden="true" /> },
  ];

  const ranges: StudioTimeRange[] = ['7D', '30D', '60D', '90D'];

  return (
    <motion.section
      className={styles.surfaceCard}
      aria-label="Performance analytics studio"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className={styles.cardHead}>
        <div className={styles.cardTitleGroup}>
          <h2 className={styles.cardTitle}>Performance Analytics</h2>
          <p className={styles.cardSub}>
            {tab === 'weight'
              ? 'Weigh-ins, 7-day rolling trend & target trajectory'
              : tab === 'waist'
                ? 'Waist circumference check-ins over time'
                : tab === 'nutrition'
                  ? 'Daily calorie adherence & protein average'
                  : 'Total training volume lifted per session'}
          </p>
        </div>

        <div className={styles.segControl} role="tablist" aria-label="Time range">
          {ranges.map((r) => (
            <button
              key={r}
              type="button"
              role="tab"
              aria-selected={range === r}
              onClick={() => {
                setHoveredIdx(null);
                setRange(r);
              }}
              className={`${styles.segBtn} ${range === r ? styles.segBtnActive : ''}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Tabs + Summary KPIs */}
      <div className={styles.chartToolbar}>
        <div className={styles.segControl} role="tablist" aria-label="Metric">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={tab === t.key}
              onClick={() => {
                setHoveredIdx(null);
                setTab(t.key);
              }}
              className={`${styles.segBtn} ${tab === t.key ? styles.segBtnActive : ''}`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {tab === 'weight' && lineModel?.hasData && (
          <div className={styles.overlayToggleRow}>
            {/* Line keys, not boxes: each chip's swatch matches its line's own stroke so the
                legend and the mark can be matched at a glance. */}
            <button
              type="button"
              onClick={() => setShowRolling((v) => !v)}
              className={`${styles.overlayChip} ${showRolling ? styles.overlayChipOn : ''}`}
            >
              <svg width="12" height="8" aria-hidden="true">
                <line x1="0" y1="4" x2="12" y2="4" stroke="var(--color-cyan)" strokeWidth="2" strokeDasharray="3 2" />
              </svg>
              <span>7d Avg</span>
            </button>
            <button
              type="button"
              onClick={() => setShowGoal((v) => !v)}
              className={`${styles.overlayChip} ${showGoal ? styles.overlayChipOn : ''}`}
            >
              <svg width="12" height="8" aria-hidden="true">
                <line x1="0" y1="4" x2="12" y2="4" stroke="var(--text-muted)" strokeWidth="1.5" strokeDasharray="3 2" />
              </svg>
              <span>Goal Line</span>
            </button>
          </div>
        )}
      </div>

      {/* Summary Metrics Strip */}
      {lineModel?.hasData && (
        <div className={styles.chartSummaryStrip}>
          <div className={styles.chartStatItem}>
            <span className={styles.chartStatLbl}>Current</span>
            <span className={`${styles.chartStatVal} tabular-nums`}>
              {lineModel.curr} {lineModel.unit}
            </span>
          </div>
          <div className={styles.chartStatItem}>
            <span className={styles.chartStatLbl}>Net Change ({range})</span>
            <span
              className={`${styles.chartStatVal} tabular-nums`}
              style={{ color: lineModel.diff <= 0 ? 'var(--color-primary)' : 'var(--color-amber)' }}
            >
              {lineModel.diff <= 0 ? '↓' : '↑'} {Math.abs(lineModel.diff)} {lineModel.unit}
            </span>
          </div>
          <div className={styles.chartStatItem}>
            <span className={styles.chartStatLbl}>Target</span>
            <span className={`${styles.chartStatVal} tabular-nums`}>
              {lineModel.goal} {lineModel.unit}
            </span>
          </div>
        </div>
      )}

      {barModel?.hasData && (
        <div className={styles.chartSummaryStrip}>
          {barModel.summary.map((item) => (
            <div key={item.label} className={styles.chartStatItem}>
              <span className={styles.chartStatLbl}>{item.label}</span>
              <span
                className={`${styles.chartStatVal} tabular-nums`}
                style={item.good ? { color: 'var(--color-primary)' } : undefined}
              >
                {item.val}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Chart Canvas */}
      {(tab === 'weight' || tab === 'waist') && lineModel && (
        lineModel.hasData ? (
          <div className={styles.chartCanvasWrap} onMouseLeave={() => setHoveredIdx(null)}>
            <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
              <defs>
                <linearGradient id="fitlogAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--color-primary-light)" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="var(--color-primary-light)" stopOpacity="0" />
                </linearGradient>
              </defs>

              {lineModel.yTicks.map((tick, i) => (
                <g key={i}>
                  <line x1={PAD_L} x2={SVG_W - PAD_R} y1={tick.y} y2={tick.y} stroke="var(--border-subtle)" />
                  <text x={PAD_L - 8} y={tick.y + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)" fontWeight="600">
                    {tick.label}
                  </text>
                </g>
              ))}

              {showGoal && (
                <g>
                  <motion.line
                    x1={PAD_L}
                    x2={SVG_W - PAD_R}
                    y1={lineModel.goalY}
                    y2={lineModel.goalY}
                    stroke="var(--color-amber)"
                    strokeWidth="4"
                    strokeDasharray="1 7"
                    strokeLinecap="round"
                    style={{ filter: 'blur(2px)' }}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.45 }}
                    transition={{ delay: 0.4, duration: 0.4 }}
                  />
                  <line
                    x1={PAD_L}
                    x2={SVG_W - PAD_R}
                    y1={lineModel.goalY}
                    y2={lineModel.goalY}
                    stroke="var(--color-amber)"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <text x={SVG_W - PAD_R} y={lineModel.goalY - 5} textAnchor="end" fontSize="10" fontWeight="800" fill="var(--color-amber)">
                    Goal {lineModel.goal} {lineModel.unit}
                  </text>
                </g>
              )}

              <motion.path
                key={`area-${tab}-${range}`}
                d={lineModel.areaPath}
                fill="url(#fitlogAreaGrad)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.2 }}
              />

              {/* De-emphasized: thin and translucent so it reads as context for the
                  main trend, not a second competing series. */}
              {showRolling && lineModel.rollingPath && (
                <motion.path
                  key={`roll-${tab}-${range}`}
                  d={lineModel.rollingPath}
                  fill="none"
                  stroke="var(--color-cyan)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.55 }}
                  transition={{ duration: 0.8, ease: 'easeInOut' }}
                />
              )}

              {/* Glow echo of the main line — a blurred duplicate beneath the crisp stroke
                  gives it a lit, premium feel instead of a flat hairline. */}
              <motion.path
                key={`glow-${tab}-${range}`}
                d={lineModel.linePath}
                fill="none"
                stroke="var(--color-primary-light)"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ filter: 'blur(3px)' }}
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 0.4 }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
              />
              <motion.path
                key={`line-${tab}-${range}`}
                d={lineModel.linePath}
                fill="none"
                stroke="var(--color-primary)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, ease: 'easeInOut' }}
              />

              {lineModel.points.map((pt, i) => {
                const showLabel =
                  lineModel.points.length <= 7 ||
                  i === 0 ||
                  i === lineModel.points.length - 1 ||
                  i === Math.floor(lineModel.points.length / 2);
                const isHov = hoveredIdx === i;

                return (
                  <g key={`${pt.label}-${i}`}>
                    {isHov && (
                      <line
                        x1={pt.x}
                        x2={pt.x}
                        y1={PAD_T}
                        y2={PAD_T + PLOT_H}
                        stroke="var(--color-primary)"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                        opacity="0.6"
                      />
                    )}
                    {isHov && (
                      <circle cx={pt.x} cy={pt.y} r="11" fill="var(--color-primary)" opacity="0.2" style={{ filter: 'blur(3px)' }} />
                    )}
                    <motion.circle
                      cx={pt.x}
                      cy={pt.y}
                      fill="var(--color-primary)"
                      stroke="var(--bg-surface)"
                      strokeWidth="2"
                      initial={{ r: 0 }}
                      animate={{ r: isHov ? 7 : 4 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.9 + i * 0.03 }}
                    />
                    <rect
                      x={pt.x - 14}
                      y={PAD_T}
                      width={28}
                      height={PLOT_H}
                      fill="transparent"
                      onMouseEnter={() => setHoveredIdx(i)}
                      onFocus={() => setHoveredIdx(i)}
                      tabIndex={0}
                      role="button"
                      aria-label={`${pt.label}: ${pt.val} ${lineModel.unit}`}
                      style={{ cursor: 'crosshair' }}
                    />
                    {showLabel && (
                      <text
                        x={pt.x}
                        y={SVG_H - 8}
                        textAnchor="middle"
                        fontSize="10"
                        fill="var(--text-muted)"
                        fontWeight="600"
                      >
                        {pt.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            <AnimatePresence>
              {hoveredIdx != null && lineModel.points[hoveredIdx] && (
                <motion.div
                  className={styles.chartTooltip}
                  style={{
                    left: `${(lineModel.points[hoveredIdx].x / SVG_W) * 100}%`,
                    top: `${(lineModel.points[hoveredIdx].y / SVG_H) * 100}%`,
                  }}
                  initial={{ opacity: 0, scale: 0.9, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className={styles.chartTooltipDate}>{lineModel.points[hoveredIdx].label}</div>
                  <div style={{ fontWeight: 800 }}>
                    {lineModel.points[hoveredIdx].val} {lineModel.unit}
                  </div>
                  {lineModel.points[hoveredIdx].rolling != null && (
                    <div style={{ fontSize: '0.66rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 5 }}>
                      <svg width="10" height="8" aria-hidden="true" style={{ flexShrink: 0 }}>
                        <line x1="0" y1="4" x2="10" y2="4" stroke="var(--color-cyan)" strokeWidth="2" strokeDasharray="2.5 2" />
                      </svg>
                      7d avg: {lineModel.points[hoveredIdx].rolling} {lineModel.unit}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateTitle}>No {tab} entries yet</div>
            <div className={styles.emptyStateSub}>
              Log your first {tab === 'weight' ? 'weigh-in' : 'waist measurement'} using Check-in to unlock your trend curve.
            </div>
          </div>
        )
      )}

      {(tab === 'weight' || tab === 'waist') && lineModel?.hasData && (
        <ChartDataTable
          caption={`${tab === 'weight' ? 'Weight' : 'Waist'} entries over the selected range`}
          columns={[tab === 'weight' ? 'Weigh-in' : 'Check-in', `Value (${lineModel.unit})`, '7d avg']}
          rows={lineModel.points.map((pt) => [pt.label, pt.val, pt.rolling != null ? pt.rolling : '—'])}
        />
      )}

      {(tab === 'nutrition' || tab === 'volume') && barModel && (
        barModel.hasData ? (
          <div className={styles.chartCanvasWrap} onMouseLeave={() => setHoveredIdx(null)}>
            <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
              <defs>
                <linearGradient id={`barGrad-${tab}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={tab === 'nutrition' ? '#FDBA74' : '#5EEAD4'} />
                  <stop offset="100%" stopColor={tab === 'nutrition' ? '#EA580C' : '#0F766E'} />
                </linearGradient>
              </defs>

              {[0, 0.5, 1].map((t, i) => {
                const y = PAD_T + t * PLOT_H;
                const val = Math.round((1 - t) * barModel.maxVal);
                return (
                  <g key={i}>
                    <line x1={PAD_L} x2={SVG_W - PAD_R} y1={y} y2={y} stroke="var(--border-subtle)" />
                    <text x={PAD_L - 8} y={y + 4} textAnchor="end" fontSize="10" fill="var(--text-muted)" fontWeight="600">
                      {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                    </text>
                  </g>
                );
              })}

              {barModel.items.map((item, i) => {
                const slotW = PLOT_W / Math.max(1, barModel.items.length);
                const barW = Math.max(4, Math.min(28, slotW * 0.6));
                const slotX = PAD_L + i * slotW;
                const x = slotX + (slotW - barW) / 2;
                const h = Math.max(2, (item.val / barModel.maxVal) * PLOT_H);
                const y = PAD_T + PLOT_H - h;
                const isHov = hoveredIdx === i;
                const r = Math.min(9, barW / 2);
                const showLbl =
                  barModel.items.length <= 10 ||
                  i === 0 ||
                  i === barModel.items.length - 1 ||
                  i % Math.ceil(barModel.items.length / 6) === 0;

                return (
                  <g
                    key={`${item.label}-${i}`}
                    onMouseEnter={() => setHoveredIdx(i)}
                    onFocus={() => setHoveredIdx(i)}
                    tabIndex={0}
                    role="button"
                    aria-label={`${item.label}: ${item.val.toLocaleString()} ${barModel.unit}`}
                    style={{ cursor: 'pointer' }}
                  >
                    {/* Hit target is the full slot, bigger than the capped-width bar. */}
                    <rect x={slotX} y={PAD_T} width={slotW} height={PLOT_H} fill="transparent" />
                    {item.val > 0 && (
                      <motion.rect
                        x={x - 2}
                        width={barW + 4}
                        rx={r + 2}
                        fill={tab === 'nutrition' ? '#F97316' : '#2DD4BF'}
                        style={{ filter: 'blur(6px)' }}
                        initial={{ y: PAD_T + PLOT_H, height: 0, opacity: 0 }}
                        animate={{ y: y - 2, height: h + 4, opacity: isHov ? 0.5 : 0.28 }}
                        transition={{ delay: i * 0.03, type: 'spring', stiffness: 150, damping: 18 }}
                      />
                    )}
                    <motion.rect
                      x={x}
                      width={barW}
                      rx={r}
                      fill={`url(#barGrad-${tab})`}
                      initial={{ y: PAD_T + PLOT_H, height: 0, opacity: 0.8 }}
                      animate={{ y, height: h, opacity: isHov ? 1 : 0.88 }}
                      transition={{ delay: i * 0.03, type: 'spring', stiffness: 150, damping: 18 }}
                    />
                    {showLbl && (
                      <text x={slotX + slotW / 2} y={SVG_H - 8} textAnchor="middle" fontSize="9.5" fill="var(--text-muted)" fontWeight="600">
                        {item.label}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Average-target reference line (nutrition tab only), named + numbered. */}
              {tab === 'nutrition' && barModel.goal != null && (
                <g>
                  <line
                    x1={PAD_L}
                    x2={SVG_W - PAD_R}
                    y1={PAD_T + PLOT_H - Math.min(1, barModel.goal / barModel.maxVal) * PLOT_H}
                    y2={PAD_T + PLOT_H - Math.min(1, barModel.goal / barModel.maxVal) * PLOT_H}
                    stroke="var(--color-amber)"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={SVG_W - PAD_R}
                    y={PAD_T + PLOT_H - Math.min(1, barModel.goal / barModel.maxVal) * PLOT_H - 5}
                    textAnchor="end"
                    fontSize="10"
                    fontWeight="800"
                    fill="var(--color-amber)"
                  >
                    {barModel.goalLabel}
                  </text>
                </g>
              )}
            </svg>

            <AnimatePresence>
              {hoveredIdx != null && barModel.items[hoveredIdx] && (
                <motion.div
                  className={styles.chartTooltip}
                  style={{
                    left: `${((PAD_L + (hoveredIdx + 0.5) * (PLOT_W / Math.max(1, barModel.items.length))) / SVG_W) * 100}%`,
                    top: `${((PAD_T + PLOT_H - (barModel.items[hoveredIdx].val / barModel.maxVal) * PLOT_H) / SVG_H) * 100}%`,
                  }}
                  initial={{ opacity: 0, scale: 0.9, y: 4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.15 }}
                >
                  <div className={styles.chartTooltipDate}>{barModel.items[hoveredIdx].label}</div>
                  <div style={{ fontWeight: 800 }}>
                    {barModel.items[hoveredIdx].val.toLocaleString()} {barModel.unit}
                  </div>
                  <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                    {barModel.items[hoveredIdx].extra}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateTitle}>{barModel.emptyTitle}</div>
            <div className={styles.emptyStateSub}>{barModel.emptySub}</div>
          </div>
        )
      )}

      {(tab === 'nutrition' || tab === 'volume') && barModel?.hasData && (
        <ChartDataTable
          caption={tab === 'nutrition' ? 'Daily calories over the selected range' : 'Session volume over the selected range'}
          columns={['Day', `Value (${barModel.unit})`, 'Detail']}
          rows={barModel.items.map((item) => [item.label, item.val.toLocaleString(), item.extra || '—'])}
        />
      )}
    </motion.section>
  );
};
