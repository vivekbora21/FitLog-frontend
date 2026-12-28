'use client';

import React from 'react';
import styles from './KpiTile.module.css';

/**
 * A metric's accent also fixes its meaning across the app (see KPI_ACCENT_SEMANTICS
 * below) so the same color never represents two different things on different pages.
 */
export type KpiAccent = 'emerald' | 'coral' | 'sky' | 'violet';

export const KPI_ACCENT_SEMANTICS: Record<KpiAccent, string> = {
  emerald: 'Body weight / training consistency',
  coral: 'Cardio & energy burn',
  sky: 'Steps / session duration',
  violet: 'Strength volume & PRs',
};

export const KPI_ACCENT_ICON_COLOR: Record<KpiAccent, string> = {
  emerald: '#059669',
  coral: '#EA580C',
  sky: '#0284C7',
  violet: '#7C3AED',
};

export const KPI_ACCENT_BAR_GRADIENT: Record<KpiAccent, string> = {
  emerald: 'linear-gradient(90deg, #059669, #10B981)',
  coral: 'linear-gradient(90deg, #F97316, #FB923C)',
  sky: 'linear-gradient(90deg, #0284C7, #38BDF8)',
  violet: 'linear-gradient(90deg, #7C3AED, #A78BFA)',
};

const ACCENT_TINT_CLASS: Record<KpiAccent, string> = {
  emerald: styles.tintEmerald,
  coral: styles.tintCoral,
  sky: styles.tintSky,
  violet: styles.tintViolet,
};

interface KpiTileProps {
  label: string;
  icon: React.ReactNode;
  accent: KpiAccent;
  value: React.ReactNode;
  /** Rendered next to the value, e.g. a sparkline. */
  valueExtra?: React.ReactNode;
  /** Rendered below the value row, e.g. a progress bar, delta text, or dots. */
  footer?: React.ReactNode;
  onClick?: () => void;
  ariaLabel?: string;
}

export const KpiTile: React.FC<KpiTileProps> = ({
  label,
  icon,
  accent,
  value,
  valueExtra,
  footer,
  onClick,
  ariaLabel,
}) => {
  // Render as a plain div when there's nowhere for it to navigate — a summary
  // stat that looks clickable (hover lift, button semantics) but does nothing
  // on click is a worse affordance than one that's clearly just informational.
  const interactive = Boolean(onClick);
  const Tag: React.ElementType = interactive ? 'button' : 'div';

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      className={`${styles.tile} ${ACCENT_TINT_CLASS[accent]} ${interactive ? '' : styles.static}`}
      onClick={onClick}
      aria-label={interactive ? ariaLabel || label : undefined}
    >
      <div className={styles.head}>
        <span className={styles.label}>{label}</span>
        <span
          className={styles.iconBox}
          style={{ color: KPI_ACCENT_ICON_COLOR[accent] }}
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <div className={styles.valueRow}>
        <span className={`${styles.value} tabular-nums`}>{value}</span>
        {valueExtra}
      </div>
      {footer && <div className={styles.footer}>{footer}</div>}
    </Tag>
  );
};

/** Styles a unit suffix next to a KpiTile's value, e.g. "72.4<Unit>kg</Unit>". */
export const KpiUnit: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className={styles.unit}>{children}</span>
);

/** Exposes the module's delta/neutral text classes for custom footer content. */
export const kpiTileClasses = styles;

/** Shared progress-bar footer for a KpiTile, pre-colored to its accent. */
export const KpiProgressBar: React.FC<{ accent: KpiAccent; pct: number; height?: number }> = ({
  accent,
  pct,
  height = 6,
}) => (
  <div className={styles.barTrack} style={{ height }}>
    <div
      className={styles.barFill}
      style={{ width: `${Math.min(100, Math.max(0, pct))}%`, background: KPI_ACCENT_BAR_GRADIENT[accent] }}
    />
  </div>
);
