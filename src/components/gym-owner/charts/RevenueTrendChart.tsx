import React from 'react';
import { RevenuePoint } from '../gymOwnerTypes';

interface RevenueTrendChartProps {
  data: RevenuePoint[];
}

const WIDTH = 520;
const HEIGHT = 220;
const PAD_LEFT = 44;
const PAD_BOTTOM = 26;
const PAD_TOP = 16;

function formatLakhs(value: number): string {
  return `₹${(value / 100000).toFixed(1)}L`;
}

export const RevenueTrendChart: React.FC<RevenueTrendChartProps> = ({ data }) => {
  if (data.length === 0) {
    return <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No data in this window yet.</p>;
  }
  const rawMax = Math.max(0, ...data.map((d) => d.revenue));
  const rawMin = Math.min(...data.map((d) => d.revenue));
  const maxValue = rawMax > 0 ? rawMax * 1.1 : 1;
  const minValue = rawMax > rawMin ? rawMin * 0.9 : 0;
  const span = Math.max(1, maxValue - minValue);
  const plotHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const plotWidth = WIDTH - PAD_LEFT - 16;
  const slot = plotWidth / Math.max(1, data.length - 1);

  const yFor = (v: number) => PAD_TOP + plotHeight - ((v - minValue) / span) * plotHeight;
  const xFor = (i: number) => PAD_LEFT + i * slot;
  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => minValue + span * f);

  const linePoints = data.map((d, i) => `${xFor(i)},${yFor(d.revenue)}`).join(' ');
  const areaPoints = `${PAD_LEFT},${PAD_TOP + plotHeight} ${linePoints} ${xFor(data.length - 1)},${PAD_TOP + plotHeight}`;

  return (
    <div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} width="100%" height={HEIGHT}>
        {gridValues.map((gv, i) => (
          <g key={i}>
            <line x1={PAD_LEFT} y1={yFor(gv)} x2={WIDTH - 6} y2={yFor(gv)} stroke="#E2E8F0" strokeDasharray="3 3" />
            <text x={2} y={yFor(gv) + 3} fontSize="9" fill="#94A3B8">{formatLakhs(gv)}</text>
          </g>
        ))}

        <polygon points={areaPoints} fill="rgba(15, 118, 110, 0.12)" stroke="none" />
        <polyline points={linePoints} fill="none" stroke="#0F766E" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

        {data.map((d, i) => (
          <g key={d.month}>
            <circle cx={xFor(i)} cy={yFor(d.revenue)} r="3.5" fill="#0F766E" />
            <text x={xFor(i)} y={HEIGHT - 6} fontSize="10" fill="#94A3B8" textAnchor="middle">
              {d.month}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
