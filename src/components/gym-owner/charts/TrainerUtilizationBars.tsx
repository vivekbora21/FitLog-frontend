import React from 'react';
import { TrainerUtilizationPoint } from '../gymOwnerTypes';

interface TrainerUtilizationBarsProps {
  data: TrainerUtilizationPoint[];
}

export const TrainerUtilizationBars: React.FC<TrainerUtilizationBarsProps> = ({ data }) => {
  if (data.length === 0) {
    return <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No trainers at this gym yet.</p>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
      {data.map((t) => {
        const cap = Math.max(1, t.capacity);
        const pct = Math.min(100, Math.round((t.clients / cap) * 100));
        return (
          <div key={t.trainerId}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem', marginBottom: '0.3rem' }}>
              <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{t.trainerName}</span>
              <span style={{ color: 'var(--text-muted)' }}>{t.clients} client{t.clients === 1 ? '' : 's'}</span>
            </div>
            <div style={{ height: 8, borderRadius: 999, background: '#F1F5F9', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${pct}%`,
                  borderRadius: 999,
                  background: pct >= 90 ? '#D97706' : '#0F766E',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
