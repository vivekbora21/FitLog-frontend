'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronDown, Dumbbell } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { getDashboardRoute } from './LandingNavbar';
import { CINEMATIC_EASE, Reveal } from './MotionPrimitives';
import styles from './landing.module.css';

const FAQS = [
  {
    q: 'Do members lose their workout history if they leave a gym?',
    a: 'No. Your workout history, PRs, and macros stay with your account, even if you switch or leave a gym.',
  },
  {
    q: 'How do trainers assign workouts and monitor clients?',
    a: 'Gym owners connect trainers and members inside their workspace. Trainers can schedule routines onto client calendars, inspect weight trends and PRs, and leave feedback.',
  },
  {
    q: 'Can members log workouts offline on mobile?',
    a: 'Yes. The Expo mobile companion caches workouts locally in SQLite and queues mutations when offline, syncing automatically once connected.',
  },
  {
    q: 'How does FitLog Pro calculate calorie and macro targets?',
    a: 'FitLog Pro computes recommended daily targets from your body profile, goal mode (Cut, Recomp, Lean Bulk), and a 2–3 week metabolic adjustment protocol.',
  },
];

export function FaqAndCta() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const prefersReduced = useReducedMotion();
  const [openFaq, setOpenFaq] = useState<number>(0);

  return (
    <div className={styles.bottomDarkStage}>
      {/* Subtle Barbell Ambient Backdrop */}
      <div className={styles.faqAmbientBg} aria-hidden="true">
        <Image
          src="/images/hero-studio-backdrop.jpg"
          alt=""
          fill
          sizes="100vw"
          className={styles.faqAmbientImg}
        />
        <div className={styles.faqAmbientScrim} />
      </div>

      {/* ================= FAQ SECTION ================= */}
      <section id="faq" className={styles.faqSection}>
        <div className={styles.sectionInner}>
          <div className={styles.faqLayout}>
            <Reveal className={styles.faqLeft}>
              <span className={styles.faqPill}>FAQ</span>
              <h2 className={styles.faqTitle}>
                Frequently
                <br />
                Asked Questions
              </h2>
              <p className={styles.faqSubtitle}>
                Quick answers about FitLog Pro, features, and getting started.
              </p>
            </Reveal>

            <Reveal delay={0.12} className={styles.faqRight}>
              <div className={styles.faqList}>
                {FAQS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={item.q}
                      className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ''}`}
                    >
                      <button
                        type="button"
                        className={styles.faqTrigger}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                      >
                        <span>{item.q}</span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.25, ease: CINEMATIC_EASE }}
                          className={styles.faqChevronWrap}
                        >
                          <ChevronDown size={18} />
                        </motion.span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.26, ease: CINEMATIC_EASE }}
                            style={{ overflow: 'hidden' }}
                          >
                            <p className={styles.faqAnswer}>{item.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ================= FINAL CTA BANNER ================= */}
      <section className={styles.ctaSection}>
        <div className={styles.sectionInner}>
          <Reveal className={styles.ctaBanner}>
            <div className={styles.ctaAmbientGlow} aria-hidden="true" />
            <div className={styles.ctaAthleteWrap} aria-hidden="true">
              <Image
                src="/images/cta-athlete.jpg"
                alt=""
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                className={styles.ctaAthleteImg}
              />
            </div>

            <div className={styles.ctaContent}>
              <h2 className={styles.ctaTitle}>
                Ready to elevate every training session?
              </h2>
              <p className={styles.ctaDesc}>
                Launch as a Gym Owner, Trainer, or Independent Athlete in under two minutes.
              </p>
            </div>

            <div className={styles.ctaActions}>
              {!loading &&
                (user ? (
                  <motion.button
                    type="button"
                    whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    className={styles.btnCtaPrimary}
                    onClick={() => router.push(getDashboardRoute(user))}
                  >
                    <span>Dashboard</span>
                    <ArrowRight size={15} className={styles.btnArrow} />
                  </motion.button>
                ) : (
                  <>
                    <motion.button
                      type="button"
                      whileHover={prefersReduced ? undefined : { y: -2 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                      className={styles.btnCtaGhost}
                      onClick={() => router.push('/login')}
                    >
                      Log In
                    </motion.button>
                    <motion.button
                      type="button"
                      whileHover={prefersReduced ? undefined : { y: -2, scale: 1.02 }}
                      whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                      className={styles.btnCtaPrimary}
                      onClick={() => router.push('/signup')}
                    >
                      <span>Get Started Free</span>
                      <ArrowRight size={15} className={styles.btnArrow} />
                    </motion.button>
                  </>
                ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className={styles.footer}>
        <div className={styles.sectionInner}>
          <Reveal className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <Link href="/" className={styles.brand}>
                <span className={styles.brandMark}>
                  <Dumbbell size={18} color="#FFFFFF" strokeWidth={2.5} />
                </span>
                <span className={styles.brandText}>
                  FITLOG <span className={styles.brandPro}>PRO</span>
                </span>
              </Link>
              <p className={styles.footerTagline}>
                Precision workout, nutrition, and multi-role gym operations platform across Web and
                offline-capable Mobile.
              </p>
            </div>

            <div className={styles.footerCol}>
              <h4>Platform</h4>
              <Link href="/signup">Member Dashboard</Link>
              <Link href="/signup">Active Workout Logger</Link>
              <Link href="/signup">Nutrition &amp; Macros</Link>
              <a href="#roles">Mobile Companion</a>
            </div>

            <div className={styles.footerCol}>
              <h4>Portals</h4>
              <Link href="/gym-owner-setup">Gym Owner Setup</Link>
              <Link href="/login">Trainer Hub</Link>
              <Link href="/login">Client Roster</Link>
              <Link href="/login">Member Login</Link>
            </div>

            <div className={styles.footerCol}>
              <h4>Architecture</h4>
              <a href="#faq">Data Ownership FAQ</a>
              <a href="#for-gyms">Multi-Branch Support</a>
              <a href="#for-trainers">Routine Assignments</a>
              <a href="#for-members">Offline Mobile Sync</a>
            </div>

            <div className={styles.footerCol}>
              <h4>Resources</h4>
              <a href="#workflow">Platform Overview</a>
              <a href="#features">Core Capabilities</a>
              <Link href="/signup">Get Started</Link>
              <Link href="/login">Sign In</Link>
            </div>
          </Reveal>

          <div className={styles.footerBottom}>
            <span>© {new Date().getFullYear()} FitLog Pro. All rights reserved.</span>
            <span>Web (Next.js) · Mobile (Expo) · API (Django)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
