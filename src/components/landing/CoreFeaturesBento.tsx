'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Building2,
  ChevronRight,
  Clock,
  Dumbbell,
  Layers,
  Users,
} from 'lucide-react';
import {
  CINEMATIC_EASE,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';
import styles from './landing.module.css';

const SECONDARY_FEATURES = [
  {
    id: 'macro-feature',
    icon: Layers,
    title: 'Macro & Calorie Intelligence',
    desc: 'Personalized calorie and macro targets that adapt to your training.',
    href: '/signup',
  },
  {
    id: 'logger-feature',
    icon: Clock,
    title: 'Live Set Logger',
    desc: 'Real-time set tracking with smart rest timers and cues.',
    href: '/signup',
    interactiveTimer: true,
  },
  {
    id: 'trainer-feature',
    icon: Users,
    title: 'Trainer & Coach Hub',
    desc: 'Assign programs, track client progress, and give feedback.',
    href: '/login',
  },
  {
    id: 'branches-feature',
    icon: Building2,
    title: 'Multi-Branch Operations',
    desc: 'Manage multiple gyms, members, and trainers from one dashboard.',
    href: '/gym-owner-setup',
  },
];

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CoreFeaturesBento() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const [showTimer, setShowTimer] = useState(false);
  const [demoRestSec, setDemoRestSec] = useState(105);

  return (
    <section id="features" className={styles.featuresSection}>
      <div className={styles.sectionInner}>
        <Reveal className={styles.featuresHeader}>
          <div className={styles.darkEyebrow}>CORE CAPABILITIES</div>
          <h2 className={styles.darkSectionTitle}>
            Powerful Features for
            <br />
            Individuals, Coaches &amp; Gyms.
          </h2>
        </Reveal>

        <StaggerGroup stagger={0.09} className={styles.bentoGrid}>
          {/* Featured Large Left Card */}
          <StaggerItem className={styles.bentoFeaturedWrap}>
            <motion.button
              type="button"
              onClick={() => router.push('/signup')}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
              className={styles.bentoFeatured}
            >
              <Image
                src="/images/hero-studio-backdrop.jpg"
                alt="Barbell weight plate in dark studio lighting"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className={styles.bentoFeaturedImg}
              />
              <div className={styles.bentoFeaturedScrim} aria-hidden="true" />

              <div className={styles.bentoFeaturedContent}>
                <span className={styles.bentoIconLarge}>
                  <Dumbbell size={26} />
                </span>
                <h3 className={styles.bentoFeaturedTitle}>
                  Workout Logging
                  <br />
                  &amp; Programming
                </h3>
                <p className={styles.bentoFeaturedDesc}>
                  Log sets, reps, RPE, and build custom training programs.
                </p>
              </div>

              <span className={styles.bentoCircleArrowActive} aria-hidden="true">
                <ChevronRight size={18} strokeWidth={2.5} />
              </span>
            </motion.button>
          </StaggerItem>

          {/* Right 2x2 Grid */}
          <div className={styles.bentoRightGrid}>
            {SECONDARY_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <StaggerItem key={feat.id} id={feat.id}>
                  <motion.div
                    whileHover={prefersReduced ? undefined : { y: -3 }}
                    transition={{ duration: 0.22, ease: CINEMATIC_EASE }}
                    className={styles.bentoSmall}
                    onClick={() => {
                      if (feat.interactiveTimer) {
                        setShowTimer((v) => !v);
                      } else {
                        router.push(feat.href);
                      }
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (feat.interactiveTimer) {
                          setShowTimer((v) => !v);
                        } else {
                          router.push(feat.href);
                        }
                      }
                    }}
                  >
                    <div className={styles.bentoSmallTop}>
                      <span className={styles.bentoSmallIcon}>
                        <Icon size={22} />
                      </span>
                      <div className={styles.bentoSmallText}>
                        <h3 className={styles.bentoSmallTitle}>{feat.title}</h3>
                        <p className={styles.bentoSmallDesc}>{feat.desc}</p>
                      </div>
                      <span className={styles.bentoCircleArrow} aria-hidden="true">
                        <ChevronRight size={15} strokeWidth={2.2} />
                      </span>
                    </div>

                    {feat.interactiveTimer && (
                      <AnimatePresence>
                        {showTimer && (
                          <motion.div
                            initial={{ opacity: 0, height: 0, marginTop: 0 }}
                            animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
                            exit={{ opacity: 0, height: 0, marginTop: 0 }}
                            transition={{ duration: 0.24, ease: CINEMATIC_EASE }}
                            className={styles.inlineTimer}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span className={`${styles.inlineTimerDigits} tabular-nums`}>
                              {formatTimer(demoRestSec)}
                            </span>
                            <div className={styles.inlineTimerBtns}>
                              <button
                                type="button"
                                onClick={() => setDemoRestSec((s) => Math.max(15, s - 15))}
                              >
                                -15s
                              </button>
                              <button
                                type="button"
                                onClick={() => setDemoRestSec((s) => Math.min(300, s + 15))}
                              >
                                +15s
                              </button>
                              <button
                                type="button"
                                className={styles.inlineTimerReset}
                                onClick={() => setDemoRestSec(105)}
                              >
                                Reset
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    )}
                  </motion.div>
                </StaggerItem>
              );
            })}
          </div>
        </StaggerGroup>
      </div>
    </section>
  );
}
