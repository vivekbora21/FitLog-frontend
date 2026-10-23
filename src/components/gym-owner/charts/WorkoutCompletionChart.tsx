import React from 'react';
import { WorkoutCompletionPoint } from '../gymOwnerTypes';

interface WorkoutCompletionChartProps {
  data: WorkoutCompletionPoint[];
}

const WIDTH = 440;
const HEIGHT = 170;
const PAD_LEFT = 24;
const PAD_BOTTOM = 22;
const PAD_TOP = 12;

export const WorkoutCompletionChart: React.FC<WorkoutCompletionChartProps> = ({ data }) => {
  const maxValue = Math.max(10, ...data.map((d) => d.count));
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const plotWidth = WIDTH - PAD_LEFT - 10;
  const slot = plotWidth / data.length;
  const barWidth = Math.min(22, slot * 0.55);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height={HEIGHT}>
      {[0, 5, 10].map((gv) => {
        const y = PAD_TOP + plotHeight - (gv / maxValue) * plotHeight;
        return (
          <g key={gv}>
            <line x1={PAD_LEFT} y1={y} x2={WIDTH - 6} y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
            <text x={2} y={y + 3} fontSize="9" fill="#94A3B8">{gv}</text>
          </g>
        );
      })}
      {data.map((point, i) => {
        const x = PAD_LEFT + i * slot + slot / 2 - barWidth / 2;
        const barHeight = (point.count / maxValue) * plotHeight;
        const y = PAD_TOP + plotHeight - barHeight;
        return (
          <g key={point.label}>
            <rect x={x} y={y} width={barWidth} height={barHeight} rx="4" fill="#10B981" />
            <text x={x + barWidth / 2} y={HEIGHT - 5} fontSize="9" fill="#94A3B8" textAnchor="middle">
              {point.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
