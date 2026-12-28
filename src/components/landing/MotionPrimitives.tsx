'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type HTMLMotionProps,
  type Variants,
} from 'framer-motion';

export const CINEMATIC_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 30,
  mass: 0.8,
};

export const SPRING_SOFT = {
  type: 'spring' as const,
  stiffness: 200,
  damping: 26,
  mass: 1,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 'some' as const,
};

export const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: CINEMATIC_EASE },
  },
};

export const staggerContainerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.09,
      delayChildren: 0.04,
    },
  },
};

interface RevealProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  duration?: number;
  className?: string;
}

export function Reveal({
  children,
  delay = 0,
  y = 24,
  duration = 0.65,
  className,
  ...rest
}: RevealProps) {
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
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration, delay, ease: CINEMATIC_EASE }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

interface StaggerGroupProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  stagger?: number;
  delayChildren?: number;
  className?: string;
}

export function StaggerGroup({
  children,
  stagger = 0.08,
  delayChildren = 0.05,
  className,
  ...rest
}: StaggerGroupProps) {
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
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
      variants={{
        hidden: { opacity: 0 },
        visible: {
          opacity: 1,
          transition: { staggerChildren: stagger, delayChildren },
        },
      }}
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  ...rest
}: HTMLMotionProps<'div'>) {
  return (
    <motion.div variants={fadeUpVariants} className={className} {...rest}>
      {children}
    </motion.div>
  );
}

interface CountUpNumberProps {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  onComplete?: () => void;
  startImmediately?: boolean;
}

export function CountUpNumber({
  value,
  duration = 1400,
  decimals = 0,
  prefix = '',
  suffix = '',
  className,
  onComplete,
  startImmediately = false,
}: CountUpNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 'some' });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState<string>(() =>
    prefersReduced ? value.toFixed(decimals) : (0).toFixed(decimals)
  );
  const hasRun = useRef(false);

  const shouldStart = startImmediately || inView;

  const formatNumber = (n: number) =>
    decimals > 0 ? n.toFixed(decimals) : Math.round(n).toLocaleString('en-US');

  useEffect(() => {
    if (!shouldStart || hasRun.current || prefersReduced) return;
    hasRun.current = true;

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = value * eased;

      setDisplay(
        decimals > 0
          ? current.toFixed(decimals)
          : Math.round(current).toLocaleString('en-US')
      );

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplay(
          decimals > 0
            ? value.toFixed(decimals)
            : Math.round(value).toLocaleString('en-US')
        );
        onComplete?.();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [shouldStart, value, duration, decimals, prefersReduced, onComplete]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {prefersReduced ? formatNumber(value) : display}
      {suffix}
    </span>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number;
  style?: React.CSSProperties;
}

export function TiltCard({
  children,
  className,
  maxTilt = 6,
  style,
}: TiltCardProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 220,
    damping: 22,
  });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    if (typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches) {
      return;
    }
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        ...style,
        rotateX: prefersReduced ? 0 : rotateX,
        rotateY: prefersReduced ? 0 : rotateY,
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface FloatingWidgetProps {
  children: React.ReactNode;
  className?: string;
  amplitude?: number;
  duration?: number;
  delay?: number;
  entranceDelay?: number;
  entranceX?: number;
  entranceY?: number;
}

export function FloatingWidget({
  children,
  className,
  amplitude = 7,
  duration = 6,
  delay = 0,
  entranceDelay = 0.45,
  entranceX = 0,
  entranceY = 22,
}: FloatingWidgetProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: entranceX, y: entranceY, scale: 0.94 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      transition={{ duration: 0.85, delay: entranceDelay, ease: CINEMATIC_EASE }}
      className={className}
    >
      <motion.div
        animate={{ y: [-amplitude, amplitude, -amplitude] }}
        transition={{
          duration,
          delay,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

interface AnimatedRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  duration?: number;
  delay?: number;
  className?: string;
  children?: React.ReactNode;
}

export function AnimatedRing({
  percent,
  size = 64,
  strokeWidth = 7,
  color = '#22C55E',
  trackColor = 'rgba(255,255,255,0.08)',
  duration = 1.25,
  delay = 0.4,
  className,
  children,
}: AnimatedRingProps) {
  const prefersReduced = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference * (1 - percent / 100);
  const gradId = `ring-grad-${size}-${Math.round(percent)}`;

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#22C55E" />
            <stop offset="100%" stopColor="#0EA5A0" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color === '#22C55E' ? `url(#${gradId})` : color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={prefersReduced ? { strokeDashoffset: targetOffset } : { strokeDashoffset: circumference }}
          whileInView={{ strokeDashoffset: targetOffset }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration, delay, ease: CINEMATIC_EASE }}
        />
      </svg>
      {children && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

interface AnimatedBarProps {
  percent: number;
  color: string;
  height?: number;
  delay?: number;
  trackColor?: string;
}

export function AnimatedBar({
  percent,
  color,
  height = 5,
  delay = 0.25,
  trackColor = 'rgba(255, 255, 255, 0.08)',
}: AnimatedBarProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      style={{
        width: '100%',
        height,
        borderRadius: 999,
        background: trackColor,
        overflow: 'hidden',
      }}
    >
      <motion.div
        initial={prefersReduced ? { width: `${percent}%` } : { width: '0%' }}
        whileInView={{ width: `${percent}%` }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.95, delay, ease: CINEMATIC_EASE }}
        style={{
          height: '100%',
          borderRadius: 999,
          background: color,
        }}
      />
    </div>
  );
}
