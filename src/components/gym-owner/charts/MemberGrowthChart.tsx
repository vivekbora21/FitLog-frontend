import React from 'react';
import { MemberGrowthPoint } from '../gymOwnerTypes';

interface MemberGrowthChartProps {
  data: MemberGrowthPoint[];
}

const CHART_WIDTH = 520;
const CHART_HEIGHT = 220;
const PAD_LEFT = 36;
const PAD_BOTTOM = 26;
const PAD_TOP = 16;

export const MemberGrowthChart: React.FC<MemberGrowthChartProps> = ({ data }) => {
  if (data.length === 0) {
    return <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No member growth data yet.</p>;
  }
  const rawMax = Math.max(0, ...data.map((d) => Math.max(d.newMembers, d.activeMembers)));
  // A brand-new gym with no members yet has every point at 0 — fall back to a
  // non-zero scale so the axis divisions below don't divide by zero (NaN).
  const maxValue = rawMax > 0 ? rawMax * 1.15 : 1;
  const plotHeight = CHART_HEIGHT - PAD_TOP - PAD_BOTTOM;
  const plotWidth = CHART_WIDTH - PAD_LEFT - 10;
  const groupWidth = plotWidth / data.length;
  const barWidth = Math.min(16, groupWidth / 3.2);

  const yFor = (v: number) => PAD_TOP + plotHeight - (v / maxValue) * plotHeight;
  const gridValues = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxValue * f));

  return (
    <div>
      <svg viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} width="100%" height={CHART_HEIGHT}>
        {gridValues.map((gv, i) => (
          <g key={i}>
            <line x1={PAD_LEFT} y1={yFor(gv)} x2={CHART_WIDTH - 6} y2={yFor(gv)} stroke="#E2E8F0" strokeDasharray="3 3" />
            <text x={4} y={yFor(gv) + 3} fontSize="9" fill="#94A3B8">{gv}</text>
          </g>
        ))}

        {data.map((point, i) => {
          const groupX = PAD_LEFT + i * groupWidth + groupWidth / 2;
          const newH = plotHeight - (yFor(point.newMembers) - PAD_TOP);
          const activeH = plotHeight - (yFor(point.activeMembers) - PAD_TOP);
          return (
            <g key={point.month}>
              <rect
                x={groupX - barWidth - 2}
                y={yFor(point.newMembers)}
                width={barWidth}
                height={newH}
                rx="3"
                fill="#6EE7B7"
              />
              <rect
                x={groupX + 2}
                y={yFor(point.activeMembers)}
                width={barWidth}
                height={activeH}
                rx="3"
                fill="#0F766E"
              />
              <text x={groupX} y={CHART_HEIGHT - 6} fontSize="10" fill="#94A3B8" textAnchor="middle">
                {point.month}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: 'flex', gap: '1.25rem', marginTop: '0.25rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 9, height: 9, borderRadius: 2, background: '#6EE7B7', display: 'inline-block' }} />
          New Members
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ width: 9, height: 9, borderRadius: 2, background: '#0F766E', display: 'inline-block' }} />
          Active Members
        </span>
      </div>
    </div>
  );
};
