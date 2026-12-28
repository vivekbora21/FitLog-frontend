'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Check,
  Dumbbell,
  Flame,
  Play,
  Users,
  X,
  Zap,
} from 'lucide-react';
import {
  AnimatedBar,
  AnimatedRing,
  CINEMATIC_EASE,
  CountUpNumber,
  FloatingWidget,
  TiltCard,
} from './MotionPrimitives';
import styles from './landing.module.css';

const HEADLINE_LINES = [
  { text: 'Train Smarter.', accent: false },
  { text: 'Track Everything.', accent: false },
  { text: 'Achieve More.', accent: true },
];

const HERO_PILLARS = [
  { icon: LayersIcon, title: 'Train', sub: 'With Data' },
  { icon: BarChart3, title: 'Track', sub: 'Macros & Progress' },
  { icon: Users, title: 'Manage', sub: 'Clients & Gyms' },
];

function LayersIcon(props: { size?: number; className?: string }) {
  return <Zap size={props.size ?? 18} className={props.className} />;
}

const PUSH_EXERCISES = [
  { name: 'Bench Press', sets: '4 × 8–10' },
  { name: 'Shoulder Press', sets: '3 × 10' },
  { name: 'Triceps Pushdown', sets: '3 × 12' },
];

const INTAKE_MACROS = [
  { label: 'Protein', value: 168, max: 185, color: '#22C55E', dot: '#22C55E' },
  { label: 'Carbs', value: 182, max: 250, color: '#0EA5A0', dot: '#38BDF8' },
  { label: 'Fat', value: 48, max: 65, color: '#FBBF24', dot: '#FBBF24' },
];

const SPARKLINE_PATH = 'M 4 38 C 18 36, 26 26, 40 28 C 54 30, 64 20, 78 22 C 92 24, 102 14, 118 16 C 128 17, 136 10, 144 8';
const SPARKLINE_AREA = `${SPARKLINE_PATH} L 144 46 L 4 46 Z`;

export function HeroSection() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className={styles.heroSection} id="top">
      {/* Animated Ambient Gradient Backdrop */}
      <div className={styles.heroAmbientBg} aria-hidden="true">
        <div className={styles.heroGlowLeft} />
        <div className={styles.heroGlowRight} />
        <div className={styles.heroStreak} />
        <div className={styles.heroParticles}>
          <span className={styles.particle} />
          <span className={styles.particle} />
          <span className={styles.particle} />
          <span className={styles.particle} />
          <span className={styles.particle} />
          <span className={styles.particle} />
        </div>
      </div>

      <div className={styles.heroContainer}>
        {/* Left Copy Column */}
        <div className={styles.heroCopy}>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
            className={styles.heroEyebrow}
          >
            <Zap size={12} className={styles.heroEyebrowIcon} />
            <span>Unified Fitness Platform</span>
          </motion.div>

          <h1 className={styles.heroHeadline}>
            {HEADLINE_LINES.map((line, i) => (
              <span key={line.text} className={styles.headlineMask}>
                <motion.span
                  className={line.accent ? styles.headlineAccent : styles.headlineText}
                  initial={prefersReduced ? false : { y: '105%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.1 + i * 0.11,
                    ease: CINEMATIC_EASE,
                  }}
                >
                  {line.text}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.42, ease: CINEMATIC_EASE }}
            className={styles.heroDescription}
          >
            The all-in-one operating system for gyms, coaches, and serious lifters. Plan
            workouts, track macros, monitor progress, and run your fitness business — all in one
            place.
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.54, ease: CINEMATIC_EASE }}
            className={styles.heroCtaRow}
          >
            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { y: -2, scale: 1.015 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              className={styles.btnHeroPrimary}
              onClick={() => router.push('/signup')}
            >
              <span>Create Free Account</span>
              <ArrowRight size={16} className={styles.btnArrow} />
            </motion.button>

            <motion.button
              type="button"
              whileHover={prefersReduced ? undefined : { y: -2 }}
              whileTap={prefersReduced ? undefined : { scale: 0.98 }}
              className={styles.btnHeroSecondary}
              onClick={() => setDemoOpen(true)}
            >
              <span className={styles.playBadge}>
                <Play size={11} fill="#22C55E" color="#22C55E" />
              </span>
              <span>Watch 2-min Demo</span>
            </motion.button>
          </motion.div>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.66, ease: CINEMATIC_EASE }}
            className={styles.heroPillars}
          >
            {HERO_PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div key={p.title} className={styles.pillarItem}>
                  <span className={styles.pillarIcon}>
                    <Icon size={17} />
                  </span>
                  <div>
                    <div className={styles.pillarTitle}>{p.title}</div>
                    <div className={styles.pillarSub}>{p.sub}</div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* Right Cinematic Visual Stage */}
        <div className={styles.heroVisualStage}>
          {/* Glowing teal halo behind athlete */}
          <motion.div
            className={styles.athleteHalo}
            initial={prefersReduced ? false : { opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.15, ease: CINEMATIC_EASE }}
            aria-hidden="true"
          />

          {/* Athlete Portrait */}
          <motion.div
            className={styles.athleteFrame}
            initial={prefersReduced ? false : { opacity: 0, scale: 1.05, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.22, ease: CINEMATIC_EASE }}
          >
            <Image
              src="/images/hero-athlete.jpg"
              alt="FitLog Pro athlete looking upward in studio emerald lighting"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className={styles.athleteImg}
            />
            <div className={styles.athleteFadeBottom} aria-hidden="true" />
          </motion.div>

          {/* Floating Card 1: Weekly Goal */}
          <FloatingWidget
            className={`${styles.floatSlot} ${styles.slotWeekly}`}
            amplitude={6}
            duration={6.2}
            delay={0}
            entranceDelay={0.5}
            entranceX={-24}
          >
            <TiltCard maxTilt={8} className={styles.glassWidget}>
              <div className={styles.widgetHeader}>
                <Dumbbell size={14} className={styles.widgetIconGreen} />
                <span className={styles.widgetTitle}>Weekly Goal</span>
              </div>
              <div className={styles.weeklyRow}>
                <AnimatedRing percent={72} size={62} strokeWidth={7} delay={0.7}>
                  <span className={`${styles.ringPct} tabular-nums`}>
                    <CountUpNumber value={72} suffix="%" duration={1200} startImmediately />
                  </span>
                </AnimatedRing>
                <div className={styles.weeklyMeta}>
                  <span className={styles.weeklyCount}>4 of 6</span>
                  <span className={styles.weeklySub}>workouts</span>
                </div>
              </div>
            </TiltCard>
          </FloatingWidget>

          {/* Floating Card 2: Today's Intake */}
          <FloatingWidget
            className={`${styles.floatSlot} ${styles.slotIntake}`}
            amplitude={7}
            duration={7.1}
            delay={0.4}
            entranceDelay={0.62}
            entranceX={26}
          >
            <TiltCard maxTilt={7} className={styles.glassWidget}>
              <div className={styles.intakeHead}>
                <span className={styles.intakeFlame}>
                  <Flame size={14} />
                </span>
                <div>
                  <div className={styles.widgetSubLabel}>Today&apos;s Intake</div>
                  <div className={`${styles.intakeKcal} tabular-nums`}>
                    <CountUpNumber value={2180} duration={1350} startImmediately />{' '}
                    <span className={styles.intakeUnit}>kcal</span>
                  </div>
                </div>
              </div>

              <div className={styles.macroList}>
                {INTAKE_MACROS.map((m, idx) => (
                  <div key={m.label} className={styles.macroRow}>
                    <span className={styles.macroDot} style={{ background: m.dot }} />
                    <span className={styles.macroName}>{m.label}</span>
                    <div className={styles.macroBarWrap}>
                      <AnimatedBar
                        percent={Math.round((m.value / m.max) * 100)}
                        color={m.color}
                        height={5}
                        delay={0.75 + idx * 0.12}
                      />
                    </div>
                    <span className={`${styles.macroVal} tabular-nums`}>{m.value} g</span>
                  </div>
                ))}
              </div>
            </TiltCard>
          </FloatingWidget>

          {/* Floating Card 3: Upper Body Push */}
          <FloatingWidget
            className={`${styles.floatSlot} ${styles.slotWorkout}`}
            amplitude={5}
            duration={6.8}
            delay={0.9}
            entranceDelay={0.74}
            entranceX={-20}
          >
            <TiltCard maxTilt={7} className={styles.glassWidget}>
              <div className={styles.workoutCardHead}>
                <span className={styles.widgetTitle}>Upper Body Push</span>
                <span className={styles.workoutPlayPill}>
                  <Play size={10} fill="#062218" color="#062218" />
                </span>
              </div>
              <div className={styles.exerciseList}>
                {PUSH_EXERCISES.map((ex) => (
                  <div key={ex.name} className={styles.exerciseRow}>
                    <span className={styles.exCheck}>
                      <Check size={10} strokeWidth={3} />
                    </span>
                    <span className={styles.exName}>{ex.name}</span>
                    <span className={`${styles.exSets} tabular-nums`}>{ex.sets}</span>
                  </div>
                ))}
              </div>
            </TiltCard>
          </FloatingWidget>

          {/* Floating Card 4: Weight Sparkline */}
          <FloatingWidget
            className={`${styles.floatSlot} ${styles.slotWeight}`}
            amplitude={6}
            duration={5.8}
            delay={0.6}
            entranceDelay={0.86}
            entranceX={20}
          >
            <TiltCard maxTilt={8} className={styles.glassWidget}>
              <div className={styles.weightTop}>
                <div>
                  <div className={styles.widgetSubLabel}>Weight</div>
                  <div className={`${styles.weightVal} tabular-nums`}>
                    <CountUpNumber value={78.0} decimals={1} duration={1250} startImmediately />{' '}
                    <span className={styles.intakeUnit}>kg</span>
                  </div>
                </div>
                <span className={`${styles.weightDelta} tabular-nums`}>↓ -0.6 kg</span>
              </div>

              <svg
                viewBox="0 0 148 50"
                className={styles.sparklineSvg}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(34, 197, 94, 0.35)" />
                    <stop offset="100%" stopColor="rgba(34, 197, 94, 0)" />
                  </linearGradient>
                </defs>
                <motion.path
                  d={SPARKLINE_AREA}
                  fill="url(#sparkFill)"
                  initial={prefersReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.9, delay: 1.0 }}
                />
                <motion.path
                  d={SPARKLINE_PATH}
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={prefersReduced ? false : { pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, delay: 0.85, ease: CINEMATIC_EASE }}
                />
                <motion.circle
                  cx="144"
                  cy="8"
                  r="4"
                  fill="#22C55E"
                  initial={prefersReduced ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.35, delay: 1.95 }}
                />
              </svg>
            </TiltCard>
          </FloatingWidget>
        </div>
      </div>

      {/* Interactive Demo Modal */}
      <AnimatePresence>
        {demoOpen && (
          <motion.div
            className={styles.modalBackdrop}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDemoOpen(false)}
          >
            <motion.div
              className={styles.demoModal}
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="FitLog Pro 2-minute interactive walkthrough"
            >
              <div className={styles.demoModalHead}>
                <div>
                  <div className={styles.demoModalTag}>INTERACTIVE WALKTHROUGH</div>
                  <h3 className={styles.demoModalTitle}>FitLog Pro in 2 Minutes</h3>
                </div>
                <button
                  type="button"
                  className={styles.modalClose}
                  onClick={() => setDemoOpen(false)}
                  aria-label="Close demo preview"
                >
                  <X size={18} />
                </button>
              </div>
              <div className={styles.demoModalBody}>
                <div className={styles.demoTimeline}>
                  {[
                    { time: '0:00', title: 'Set up your gym or solo training profile', desc: 'Choose Gym Owner, Coach, or Member mode in under 60 seconds.' },
                    { time: '0:42', title: 'Log Warmup, Drop & Failure sets live', desc: 'Track RPE, progressive overload cues, and smart rest timers.' },
                    { time: '1:18', title: 'Color-locked calorie & macro tracking', desc: 'Dynamic metabolic adjustments keep Protein, Carbs, and Fat on target.' },
                    { time: '1:45', title: 'Offline-capable Expo mobile sync', desc: 'Zero signal? Log locally in SQLite and sync automatically.' },
                  ].map((step) => (
                    <div key={step.time} className={styles.demoStep}>
                      <span className={`${styles.demoStepTime} tabular-nums`}>{step.time}</span>
                      <div>
                        <div className={styles.demoStepTitle}>{step.title}</div>
                        <div className={styles.demoStepDesc}>{step.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
                <div className={styles.demoModalFoot}>
                  <button
                    type="button"
                    className={styles.btnHeroPrimary}
                    onClick={() => {
                      setDemoOpen(false);
                      router.push('/signup');
                    }}
                  >
                    <span>Start Free Account</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
