'use client';

import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  BarChart3,
  Check,
  ClipboardList,
  Dumbbell,
  Flame,
  LayoutDashboard,
  Scale,
  Users,
  Utensils,
} from 'lucide-react';
import {
  CINEMATIC_EASE,
  CountUpNumber,
  StaggerGroup,
  StaggerItem,
  VIEWPORT_ONCE,
} from './MotionPrimitives';
import styles from './landing.module.css';

const WORKFLOW_BULLETS = [
  'Plan & assign workouts',
  'Track macros & calories',
  'Manage clients and gyms',
  'Monitor progress in real time',
];

const WEEKLY_BARS = [
  { day: 'Mon', pct: 46 },
  { day: 'Tue', pct: 68 },
  { day: 'Wed', pct: 58 },
  { day: 'Thu', pct: 84 },
  { day: 'Fri', pct: 74 },
  { day: 'Sat', pct: 92 },
  { day: 'Sun', pct: 64 },
];

const DONUT_SEGMENTS = [
  { label: 'Protein', grams: '168 g', pct: 40, color: '#22C55E', offset: 0 },
  { label: 'Carbs', grams: '182 g', pct: 38, color: '#0EA5A0', offset: 40 },
  { label: 'Fat', grams: '48 g', pct: 22, color: '#A855F7', offset: 78 },
];

export function WorkflowShowcase() {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const laptopY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [26, -22]);
  const laptopRotateY = useTransform(scrollYProgress, [0, 0.5, 1], prefersReduced ? [0, 0, 0] : [-10, -4, 0]);
  const mistY = useTransform(scrollYProgress, [0, 1], prefersReduced ? [0, 0] : [40, -40]);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;

  return (
    <section ref={sectionRef} id="workflow" className={styles.workflowSection}>
      {/* Parallax subtle emerald mist */}
      <motion.div
        className={styles.workflowMist}
        style={{ y: mistY }}
        aria-hidden="true"
      />

      <div className={styles.workflowInner}>
        <div className={styles.workflowCopy}>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.55, ease: CINEMATIC_EASE }}
            className={styles.workflowBadge}
          >
            PRECISION FITNESS ARCHITECTURE
          </motion.div>

          <motion.h2
            initial={prefersReduced ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.65, delay: 0.08, ease: CINEMATIC_EASE }}
            className={styles.workflowTitle}
          >
            Every Workflow
            <br />
            in One System.
          </motion.h2>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.65, delay: 0.16, ease: CINEMATIC_EASE }}
            className={styles.workflowDesc}
          >
            A purpose-built, modular platform that brings workouts, nutrition, clients, and gym
            operations together seamlessly.
          </motion.p>

          <StaggerGroup stagger={0.08} delayChildren={0.22} className={styles.workflowBullets}>
            {WORKFLOW_BULLETS.map((text) => (
              <StaggerItem key={text} className={styles.workflowBullet}>
                <span className={styles.workflowCheck}>
                  <Check size={12} strokeWidth={3} />
                </span>
                <span>{text}</span>
              </StaggerItem>
            ))}
          </StaggerGroup>
        </div>

        {/* Perspective Laptop Dashboard Mockup */}
        <div className={styles.laptopStage}>
          <motion.div
            style={{
              y: laptopY,
              rotateY: laptopRotateY,
              transformPerspective: 1200,
            }}
            initial={prefersReduced ? false : { opacity: 0, y: 36, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 0.85, ease: CINEMATIC_EASE }}
            className={styles.laptopMockup}
          >
            <div className={styles.laptopScreen}>
              {/* Sidebar */}
              <div className={styles.mockSidebar}>
                <div className={styles.mockLogo}>
                  <span className={styles.mockLogoDot}>
                    <Dumbbell size={11} color="#FFFFFF" />
                  </span>
                  <span>FITLOG <span className={styles.brandPro}>PRO</span></span>
                </div>
                <div className={`${styles.mockNavItem} ${styles.mockNavActive}`}>
                  <LayoutDashboard size={12} /> Dashboard
                </div>
                <div className={styles.mockNavItem}><Dumbbell size={12} /> Workouts</div>
                <div className={styles.mockNavItem}><ClipboardList size={12} /> Programs</div>
                <div className={styles.mockNavItem}><Utensils size={12} /> Nutrition</div>
                <div className={styles.mockNavItem}><Flame size={12} /> Macros</div>
                <div className={styles.mockNavItem}><Users size={12} /> Clients</div>
                <div className={styles.mockNavItem}><BarChart3 size={12} /> Reports</div>
              </div>

              {/* Main Content */}
              <div className={styles.mockMain}>
                <div className={styles.mockHeader}>
                  <div>
                    <div className={styles.mockGreeting}>Good Morning, Alex</div>
                    <div className={styles.mockSub}>
                      Keep the momentum going. You&apos;re 72% towards your weekly goal!
                    </div>
                  </div>
                  <div className={styles.mockPeriod}>This Week</div>
                </div>

                {/* KPI Strip */}
                <div className={styles.mockKpiRow}>
                  <div className={styles.mockKpi}>
                    <span className={`${styles.mockKpiIcon} ${styles.kpiGreen}`}>
                      <Dumbbell size={11} />
                    </span>
                    <div>
                      <div className={styles.mockKpiLbl}>Workouts</div>
                      <div className={`${styles.mockKpiVal} tabular-nums`}>4 / 6</div>
                    </div>
                  </div>
                  <div className={styles.mockKpi}>
                    <span className={`${styles.mockKpiIcon} ${styles.kpiOrange}`}>
                      <Flame size={11} />
                    </span>
                    <div>
                      <div className={styles.mockKpiLbl}>Calories</div>
                      <div className={`${styles.mockKpiVal} tabular-nums`}>
                        <CountUpNumber value={2180} duration={1200} /> kcal
                      </div>
                    </div>
                  </div>
                  <div className={styles.mockKpi}>
                    <span className={`${styles.mockKpiIcon} ${styles.kpiTeal}`}>
                      <Utensils size={11} />
                    </span>
                    <div>
                      <div className={styles.mockKpiLbl}>Protein</div>
                      <div className={`${styles.mockKpiVal} tabular-nums`}>168 g</div>
                    </div>
                  </div>
                  <div className={styles.mockKpi}>
                    <span className={`${styles.mockKpiIcon} ${styles.kpiEmerald}`}>
                      <Scale size={11} />
                    </span>
                    <div>
                      <div className={styles.mockKpiLbl}>Weight</div>
                      <div className={`${styles.mockKpiVal} tabular-nums`}>78.0 kg</div>
                    </div>
                  </div>
                </div>

                {/* Charts Grid */}
                <div className={styles.mockChartsGrid}>
                  <div className={styles.mockChartCard}>
                    <div className={styles.mockChartTitle}>Training Load</div>
                    <div className={styles.barChart}>
                      {WEEKLY_BARS.map((b, i) => (
                        <div key={b.day} className={styles.barCol}>
                          <div className={styles.barTrack}>
                            <motion.div
                              className={styles.barFill}
                              initial={prefersReduced ? { height: `${b.pct}%` } : { height: '0%' }}
                              whileInView={{ height: `${b.pct}%` }}
                              viewport={VIEWPORT_ONCE}
                              transition={{
                                duration: 0.85,
                                delay: 0.25 + i * 0.06,
                                ease: CINEMATIC_EASE,
                              }}
                            />
                          </div>
                          <span className={styles.barDay}>{b.day}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className={styles.mockChartCard}>
                    <div className={styles.mockChartTitle}>Macro Intake</div>
                    <div className={styles.donutRow}>
                      <div className={styles.donutWrap}>
                        <svg width="96" height="96" viewBox="0 0 96 96" style={{ transform: 'rotate(-90deg)' }}>
                          <circle
                            cx="48"
                            cy="48"
                            r={radius}
                            fill="none"
                            stroke="rgba(255,255,255,0.06)"
                            strokeWidth="10"
                          />
                          {DONUT_SEGMENTS.map((seg, i) => {
                            const segLen = (seg.pct / 100) * circumference;
                            const strokeOffset = -(seg.offset / 100) * circumference;
                            return (
                              <motion.circle
                                key={seg.label}
                                cx="48"
                                cy="48"
                                r={radius}
                                fill="none"
                                stroke={seg.color}
                                strokeWidth="10"
                                strokeDasharray={`${segLen} ${circumference}`}
                                strokeDashoffset={strokeOffset}
                                initial={
                                  prefersReduced
                                    ? { opacity: 1 }
                                    : { strokeDasharray: `0 ${circumference}` }
                                }
                                whileInView={{ strokeDasharray: `${segLen} ${circumference}` }}
                                viewport={VIEWPORT_ONCE}
                                transition={{
                                  duration: 0.9,
                                  delay: 0.3 + i * 0.14,
                                  ease: CINEMATIC_EASE,
                                }}
                              />
                            );
                          })}
                        </svg>
                        <div className={styles.donutCenter}>
                          <span className={`${styles.donutNum} tabular-nums`}>2,180</span>
                          <span className={styles.donutLbl}>kcal</span>
                        </div>
                      </div>

                      <div className={styles.donutLegend}>
                        {DONUT_SEGMENTS.map((seg) => (
                          <div key={seg.label} className={styles.legendRow}>
                            <span className={styles.legendDot} style={{ background: seg.color }} />
                            <span className={styles.legendName}>{seg.label}</span>
                            <span className={`${styles.legendVal} tabular-nums`}>{seg.grams}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={styles.laptopBase} aria-hidden="true" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
