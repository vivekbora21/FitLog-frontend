import React from 'react';
import { WeightTrendPoint } from '../gymOwnerTypes';

interface WeightTrendChartProps {
  data: WeightTrendPoint[];
}

const WIDTH = 520;
const HEIGHT = 200;
const PAD_LEFT = 30;
const PAD_RIGHT = 10;
const PAD_BOTTOM = 24;
const PAD_TOP = 14;

export const WeightTrendChart: React.FC<WeightTrendChartProps> = ({ data }) => {
  const values = data.map((d) => d.weightKg);
  const rawMin = Math.min(...values);
  const rawMax = Math.max(...values);
  const span = Math.max(rawMax - rawMin, 5);
  const minValue = Math.floor((rawMin - span * 0.2) / 5) * 5;
  const maxValue = Math.ceil((rawMax + span * 0.2) / 5) * 5;

  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const plotWidth = WIDTH - PAD_LEFT - PAD_RIGHT;

  const xFor = (i: number) => PAD_LEFT + (data.length === 1 ? 0 : (i / (data.length - 1)) * plotWidth);
  const yFor = (v: number) => PAD_TOP + plotHeight - ((v - minValue) / (maxValue - minValue)) * plotHeight;

  const linePoints = data.map((d, i) => `${xFor(i)},${yFor(d.weightKg)}`).join(' ');
  const areaPoints = `${PAD_LEFT},${PAD_TOP + plotHeight} ${linePoints} ${PAD_LEFT + plotWidth},${PAD_TOP + plotHeight}`;

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(minValue + (maxValue - minValue) * f));
  const labelEvery = Math.ceil(data.length / 6);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height={HEIGHT}>
      <defs>
        <linearGradient id="weightTrendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0F766E" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#0F766E" stopOpacity="0" />
        </linearGradient>
      </defs>

      {gridValues.map((gv) => (
        <g key={gv}>
          <line x1={PAD_LEFT} y1={yFor(gv)} x2={WIDTH - PAD_RIGHT} y2={yFor(gv)} stroke="#E2E8F0" strokeDasharray="3 3" />
          <text x={2} y={yFor(gv) + 3} fontSize="9" fill="#94A3B8">{gv}</text>
        </g>
      ))}

      <polygon points={areaPoints} fill="url(#weightTrendFill)" />
      <polyline points={linePoints} fill="none" stroke="#0F766E" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

      {data.map((d, i) => (
        <circle key={d.label} cx={xFor(i)} cy={yFor(d.weightKg)} r="3" fill="#FFFFFF" stroke="#0F766E" strokeWidth="2" />
      ))}

      {data.map((d, i) => (
        i % labelEvery === 0 && (
          <text key={d.label} x={xFor(i)} y={HEIGHT - 6} fontSize="9" fill="#94A3B8" textAnchor="middle">
            {d.label}
          </text>
        )
      ))}
    </svg>
  );
};
