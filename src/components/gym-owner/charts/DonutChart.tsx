import React from 'react';

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  centerValue: string;
  centerLabel: string;
  size?: number;
}

export const DonutChart: React.FC<DonutChartProps> = ({ slices, centerValue, centerLabel, size = 180 }) => {
  const total = slices.reduce((acc, s) => acc + s.value, 0) || 1;
  const radius = 60;
  const circumference = 2 * Math.PI * radius;

  const segments = slices.reduce<{ slice: DonutSlice; dash: number; offset: number }[]>((acc, slice) => {
    const dash = (slice.value / total) * circumference;
    const previousOffset = acc.length > 0 ? acc[acc.length - 1].offset + acc[acc.length - 1].dash : 0;
    return [...acc, { slice, dash, offset: previousOffset }];
  }, []);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
      <svg width={size} height={size} viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="var(--track-subtle)" strokeWidth="18" />
        {segments.map(({ slice, dash, offset }) => (
          <circle
            key={slice.label}
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke={slice.color}
            strokeWidth="18"
            strokeDasharray={`${dash} ${circumference - dash}`}
            strokeDashoffset={-offset}
            strokeLinecap="butt"
            transform="rotate(-90 80 80)"
          />
        ))}
        <text x="80" y="76" textAnchor="middle" fontFamily="Outfit, sans-serif" fontSize="22" fontWeight="800" fill="var(--text-primary)">
          {centerValue}
        </text>
        <text x="80" y="94" textAnchor="middle" fontSize="10" fill="var(--text-muted)">
          {centerLabel}
        </text>
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        {slices.map((slice) => (
          <div key={slice.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem' }}>
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: slice.color, flexShrink: 0 }} />
            <span style={{ color: 'var(--text-secondary)' }}>{slice.label}</span>
            <span style={{ color: 'var(--text-primary)', fontWeight: 700, marginLeft: 'auto' }}>
              {slice.value} ({Math.round((slice.value / total) * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
