'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import {
  CINEMATIC_EASE,
  CountUpNumber,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import styles from './landing.module.css';

const STATS = [
  { value: 10, suffix: 'K+', label: 'Active Lifters', decimals: 0 },
  { value: 500, suffix: '+', label: 'Gyms & Coaches', decimals: 0 },
  { value: 99, suffix: '%', label: 'Uptime', decimals: 0 },
  { value: 4.9, suffix: '', label: 'User Rating', decimals: 1, hasStar: true },
];

function LaurelLeft() {
  return (
    <svg width="24" height="44" viewBox="0 0 24 44" fill="none" className={styles.laurel} aria-hidden="true">
      <path d="M18 40C8 33 6 19 15 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <ellipse cx="10" cy="14" rx="4" ry="2" transform="rotate(-35 10 14)" fill="currentColor" opacity="0.55" />
      <ellipse cx="7" cy="22" rx="4.2" ry="2" transform="rotate(-12 7 22)" fill="currentColor" opacity="0.55" />
      <ellipse cx="9" cy="30" rx="4.2" ry="2" transform="rotate(18 9 30)" fill="currentColor" opacity="0.55" />
      <ellipse cx="14" cy="37" rx="3.8" ry="1.8" transform="rotate(40 14 37)" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

function LaurelRight() {
  return (
    <svg width="24" height="44" viewBox="0 0 24 44" fill="none" className={styles.laurel} aria-hidden="true">
      <path d="M6 40C16 33 18 19 9 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
      <ellipse cx="14" cy="14" rx="4" ry="2" transform="rotate(35 14 14)" fill="currentColor" opacity="0.55" />
      <ellipse cx="17" cy="22" rx="4.2" ry="2" transform="rotate(12 17 22)" fill="currentColor" opacity="0.55" />
      <ellipse cx="15" cy="30" rx="4.2" ry="2" transform="rotate(-18 15 30)" fill="currentColor" opacity="0.55" />
      <ellipse cx="10" cy="37" rx="3.8" ry="1.8" transform="rotate(-40 10 37)" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export function StatsSection() {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  return (
    <section className={styles.statsSection} aria-label="Platform statistics">
      <div className={styles.statsContainer}>
        {STATS.map((stat, idx) => {
          const isGlowing = Boolean(completed[stat.label]);
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.6, delay: idx * 0.09, ease: CINEMATIC_EASE }}
              className={`${styles.statItem} ${idx < STATS.length - 1 ? styles.statDivider : ''}`}
            >
              <LaurelLeft />
              <div className={styles.statCenter}>
                <div
                  className={`${styles.statValue} ${isGlowing ? styles.statValueGlow : ''} tabular-nums`}
                >
                  <CountUpNumber
                    value={stat.value}
                    decimals={stat.decimals}
                    suffix={stat.suffix}
                    duration={1400 + idx * 120}
                    onComplete={() =>
                      setCompleted((prev) => ({ ...prev, [stat.label]: true }))
                    }
                  />
                  {stat.hasStar && (
                    <Star size={18} fill="#F8FAFC" color="#F8FAFC" className={styles.statStar} />
                  )}
                </div>
                <div className={styles.statLabel}>{stat.label}</div>
              </div>
              <LaurelRight />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
