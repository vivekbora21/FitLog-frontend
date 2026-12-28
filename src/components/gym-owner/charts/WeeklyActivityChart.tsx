import React from 'react';
import { WorkoutCompletionPoint } from '../gymOwnerTypes';

interface WeeklyActivityChartProps {
  data: WorkoutCompletionPoint[];
}

const WIDTH = 440;
const HEIGHT = 190;
const PAD_LEFT = 30;
const PAD_BOTTOM = 24;
const PAD_TOP = 12;

export const WeeklyActivityChart: React.FC<WeeklyActivityChartProps> = ({ data }) => {
  if (data.length === 0) {
    return <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No workout activity logged yet.</p>;
  }
  const rawMax = Math.max(0, ...data.map((d) => d.count));
  const maxValue = rawMax > 0 ? rawMax * 1.15 : 1;
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const plotWidth = WIDTH - PAD_LEFT - 10;
  const slot = plotWidth / data.length;
  const barWidth = Math.min(36, slot * 0.55);
  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxValue * f));

  const yFor = (v: number) => PAD_TOP + plotHeight - (v / maxValue) * plotHeight;

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height={HEIGHT}>
      {gridValues.map((gv, i) => (
        <g key={i}>
          <line x1={PAD_LEFT} y1={yFor(gv)} x2={WIDTH - 6} y2={yFor(gv)} stroke="#E2E8F0" strokeDasharray="3 3" />
          <text x={2} y={yFor(gv) + 3} fontSize="9" fill="#94A3B8">{gv}</text>
        </g>
      ))}
      {data.map((point, i) => {
        const x = PAD_LEFT + i * slot + slot / 2 - barWidth / 2;
        const barHeight = (point.count / maxValue) * plotHeight;
        const y = PAD_TOP + plotHeight - barHeight;
        return (
          <g key={point.label}>
            <rect x={x} y={y} width={barWidth} height={barHeight} rx="5" fill="#10B981" />
            <text x={x + barWidth / 2} y={HEIGHT - 6} fontSize="9" fill="#94A3B8" textAnchor="middle">
              {point.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
