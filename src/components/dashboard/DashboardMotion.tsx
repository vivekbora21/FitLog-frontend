'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion, type HTMLMotionProps } from 'framer-motion';

export const DASH_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const DASH_SPRING = {
  type: 'spring' as const,
  stiffness: 360,
  damping: 32,
  mass: 0.85,
};

export const DASH_VIEWPORT = {
  once: true,
  amount: 'some' as const,
};

interface DashboardRevealProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}

export function DashboardReveal({
  children,
  delay = 0,
  y = 14,
  duration = 0.48,
  className,
  ...rest
}: DashboardRevealProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return (
      <div className={className} {...(rest as React.HTMLAttributes<HTMLDivElement>)}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration, delay, ease: DASH_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedStatNumberProps {
  value: number;
  decimals?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function AnimatedStatNumber({
  value,
  decimals = 0,
  duration = 750,
  prefix = '',
  suffix = '',
  className,
}: AnimatedStatNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<string>(() =>
    decimals > 0 ? (0).toFixed(decimals) : '0'
  );
  const prevValue = useRef<number>(0);

  const formatVal = (n: number) =>
    decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString('en-US');

  useEffect(() => {
    if (!inView || prefersReduced) return;

    const from = prevValue.current;
    const to = value;
    if (from === to) {
      const id = requestAnimationFrame(() => setDisplay(formatVal(to)));
      return () => cancelAnimationFrame(id);
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (to - from) * eased;
      setDisplay(formatVal(current));

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevValue.current = to;
        setDisplay(formatVal(to));
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, duration, decimals, prefersReduced]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {prefersReduced ? formatVal(value) : display}
      {suffix}
    </span>
  );
}
