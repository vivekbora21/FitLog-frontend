'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  Dumbbell,
  ArrowRight,
  Building2,
  Users,
  User,
  Check,
  Clock,
  Flame,
  ChevronDown,
  Zap,
  ClipboardList,
  ShieldCheck,
  Play,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import styles from './page.module.css';

const ROLE_CARDS = [
  {
    id: 'for-gyms',
    tag: 'Gym Owners',
    title: 'Multi-Branch Operations',
    icon: Building2,
    tone: 'emerald' as const,
    bullets: [
      '3-step guided facility & branch setup',
      'Member & trainer roster with invite links',
      'Approve join requests & assign coaches',
      'Publish gym-wide workout templates',
    ],
  },
  {
    id: 'for-trainers',
    tag: 'Coaches & Trainers',
    title: 'Precision Coaching Hub',
    icon: Users,
    tone: 'cyan' as const,
    bullets: [
      'Dedicated client roster & adherence pulse',
      'Assign routines onto client calendar dates',
      'Review weight trends & verified PRs',
      'Post direct coaching feedback on sessions',
    ],
  },
  {
    id: 'for-members',
    tag: 'Members & Athletes',
    title: 'Daily Training Cockpit',
    icon: User,
    tone: 'orange' as const,
    bullets: [
      'Day-by-day program pacing & rest-day logic',
      'Live Warmup, Drop & Failure set logging',
      'Daily macro rings & adjustment protocol',
      'Offline-capable Expo iOS & Android app',
    ],
  },
];

const MACRO_HIGHLIGHTS = [
  { label: 'Calories kcal', value: '2,040', pct: 82, tone: 'orange' },
  { label: 'Protein / 170g', value: '168g', pct: 94, tone: 'cyan' },
  { label: 'Carbs / 264g', value: '182g', pct: 69, tone: 'amber' },
  { label: 'Fat / 65g', value: '48g', pct: 74, tone: 'violet' },
];

const FAQS = [
  {
    q: 'Do members lose their workout history if they leave a gym?',
    a: 'No. Member workouts, personal records, body measurements, and nutrition logs stay tied to your personal account independently of gym memberships.',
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

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function LandingPage() {
  const router = useRouter();
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [demoRestSec, setDemoRestSec] = useState<number>(105);

  return (
    <div className={styles.page}>
      {/* ================= OBSIDIAN STUDIO HERO STAGE ================= */}
      <section className={styles.heroStage}>
        <Image
          src="/images/hero-studio-backdrop.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className={styles.heroBgImg}
        />
        <div className={styles.heroScrim} aria-hidden="true" />

        <div className={styles.heroContainer}>
          {/* Floating Glass Header */}
          <header className={styles.navGlass}>
            <Link href="/" className={styles.brand}>
              <span className={styles.brandMark}>
                <Dumbbell size={18} color="#FFFFFF" strokeWidth={2.5} />
              </span>
              <span className={styles.brandText}>
                FITLOG <span className={styles.brandPro}>PRO</span>
              </span>
            </Link>

            <nav className={styles.navLinks} aria-label="Primary navigation">
              <a href="#bento">Platform</a>
              <a href="#bento">Workouts &amp; PRs</a>
              <a href="#nutrition">Macro Rings</a>
              <a href="#for-gyms">For Gyms &amp; Trainers</a>
              <a href="#faq">FAQ</a>
            </nav>

            <div className={styles.navActions}>
              <ThemeToggle />
              <button
                type="button"
                className={styles.btnGhostDark}
                onClick={() => router.push('/login')}
              >
                Log In
              </button>
              <button
                type="button"
                className={styles.btnEmerald}
                onClick={() => router.push('/signup')}
              >
                <span>Get Started Free</span>
                <ArrowRight size={14} />
              </button>
            </div>
          </header>

          {/* Kinetic Hero Split */}
          <div className={styles.heroGrid}>
            <div className={styles.heroCopy}>
              <div className={styles.eyebrowPill}>
                <span className={styles.pulseDot} aria-hidden="true" />
                <span>Unified Web Portal + Offline Mobile App</span>
              </div>

              <h1 className={styles.heroTitle}>
                Train With Precision.
                <br />
                <span className={styles.heroTitleAccent}>Own Every Rep &amp; Macro.</span>
              </h1>

              <p className={styles.heroLead}>
                The connected athletic operating system for gyms, coaches, and serious lifters.
                Schedule splits, log Warmup-to-Failure sets with live rest timers, track daily
                macros, and carry your training history anywhere—even offline.
              </p>

              <div className={styles.heroCtas}>
                <button
                  type="button"
                  className={styles.ctaPrimaryLg}
                  onClick={() => router.push('/signup')}
                >
                  <span>Create Free Account</span>
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className={styles.ctaSecondaryLg}
                  onClick={() => router.push('/gym-owner-setup')}
                >
                  Set Up Your Gym
                </button>
              </div>

              <div className={styles.heroTrustStrip}>
                <div className={styles.trustItem}>
                  <span className={styles.trustVal}>3 Role Portals</span>
                  <span className={styles.trustLbl}>Owner · Trainer · Member</span>
                </div>
                <div className={styles.trustItem}>
                  <span className={styles.trustVal}>Offline-First</span>
                  <span className={styles.trustLbl}>SQLite Sync on Expo Mobile</span>
                </div>
                <div className={styles.trustItem}>
                  <span className={styles.trustVal}>Lifetime PRs</span>
                  <span className={styles.trustLbl}>Stays With Athlete Forever</span>
                </div>
              </div>
            </div>

            {/* Overlapping Dual-Device Preview */}
            <div className={styles.deviceStage} aria-label="Web and Mobile workspace preview">
              <div className={styles.desktopFloat}>
                <div className={styles.dfHead}>
                  <div>
                    <div className={styles.dfTitle}>Day 14 of 60 · Upper Body Push</div>
                    <div className={styles.dfSub}>Recomp Phase · Real-time Web &amp; Expo Sync</div>
                  </div>
                  <span className={styles.dfLive}>● PROGRAM ACTIVE</span>
                </div>

                <div className={styles.dfKpis}>
                  <div className={styles.dfKpi}>
                    <div className={styles.dfKpiLbl}>Workouts</div>
                    <div className={`${styles.dfKpiVal} tabular-nums`}>18 / 24</div>
                    <span className={`${styles.dfKpiChip} ${styles.chipEmerald}`}>
                      75% ADHERENCE
                    </span>
                  </div>

                  <div className={styles.dfKpi}>
                    <div className={styles.dfKpiLbl}>Daily Calories</div>
                    <div className={`${styles.dfKpiVal} tabular-nums`}>
                      2,180 <span className={styles.dfUnit}>kcal</span>
                    </div>
                    <span className={`${styles.dfKpiChip} ${styles.chipOrange}`}>ON TARGET</span>
                  </div>

                  <div className={styles.dfKpi}>
                    <div className={styles.dfKpiLbl}>Protein Goal</div>
                    <div className={`${styles.dfKpiVal} tabular-nums`}>
                      168g <span className={styles.dfUnit}>/ 170g</span>
                    </div>
                    <span className={`${styles.dfKpiChip} ${styles.chipCyan}`}>98.8% HIT</span>
                  </div>
                </div>

                <div className={styles.dfSets}>
                  <div className={styles.dfSetsTop}>
                    <span className={styles.dfExercise}>Barbell Bench Press</span>
                    <span className={styles.dfPrTag}>+2.5 KG PR</span>
                  </div>
                  <div className={`${styles.dfSetRow} ${styles.dfSetDone}`}>
                    <span className={styles.dfSetDoneLabel}>Set 1 · Normal</span>
                    <span className={`${styles.dfSetData} tabular-nums`}>82.5 kg × 8</span>
                    <span className={styles.dfSetRpe}>RPE 8.0</span>
                  </div>
                  <div className={styles.dfSetRow}>
                    <span className={styles.dfSetNextLabel}>Set 2 · Drop</span>
                    <span className={`${styles.dfSetDataSoft} tabular-nums`}>70.0 kg × 10</span>
                    <span className={styles.dfSetRpe}>Rest 01:15</span>
                  </div>
                </div>
              </div>

              {/* Foreground Floating Mobile Companion */}
              <div className={styles.phoneFloat}>
                <div className={styles.phoneNotch} aria-hidden="true" />
                <div className={styles.phoneHeroCard}>
                  <div className={styles.phoneHeroTop}>
                    <span className={styles.phoneBadge}>TODAY&apos;S SESSION</span>
                    <span className={styles.phoneDay}>Day 14</span>
                  </div>
                  <div className={styles.phoneSessionTitle}>Upper Body Push</div>
                  <div className={styles.phoneSessionMeta}>6 exercises · ~55 min</div>
                  <div className={styles.phoneCta}>
                    <Play size={10} fill="#022C22" strokeWidth={2.5} />
                    <span>Start Session</span>
                  </div>
                </div>

                <div className={styles.phoneMacroCard}>
                  <div className={styles.phoneMacroTop}>
                    <span className={styles.phoneMacroHead}>Fuel Left</span>
                    <span className={`${styles.phoneKcal} tabular-nums`}>420 kcal</span>
                  </div>
                  <div className={styles.miniBarWrap}>
                    <div className={styles.miniBarLabel}>
                      <span>Protein</span>
                      <span className="tabular-nums">168/170g</span>
                    </div>
                    <div className={styles.miniBarTrack}>
                      <div className={styles.miniBarFill} style={{ width: '94%', background: '#38BDF8' }} />
                    </div>
                  </div>
                  <div className={styles.miniBarWrap}>
                    <div className={styles.miniBarLabel}>
                      <span>Carbs</span>
                      <span className="tabular-nums">182/264g</span>
                    </div>
                    <div className={styles.miniBarTrack}>
                      <div className={styles.miniBarFill} style={{ width: '69%', background: '#FBBF24' }} />
                    </div>
                  </div>
                  <div className={styles.miniBarWrap}>
                    <div className={styles.miniBarLabel}>
                      <span>Fat</span>
                      <span className="tabular-nums">48/65g</span>
                    </div>
                    <div className={styles.miniBarTrack}>
                      <div className={styles.miniBarFill} style={{ width: '74%', background: '#A78BFA' }} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= BENTO ARCHITECTURE ================= */}
      <section id="bento" className={styles.bentoSection}>
        <div className={styles.sectionInner}>
          <div className={styles.bentoHead}>
            <div>
              <Badge variant="emerald">Precision Bento Architecture</Badge>
              <h2 className={styles.sectionTitle}>Every Workflow in One System.</h2>
            </div>
            <p className={styles.bentoNote}>
              Purpose-built visual density inspired by modern athletic telemetry—zero bloated
              tables or fragmented apps.
            </p>
          </div>

          <div className={styles.bentoGrid}>
            {/* Interactive Set Logger & Smart Rest Timer */}
            <div className={`${styles.bentoCard} ${styles.span6}`}>
              <div>
                <div className={`${styles.bentoIcon} ${styles.iconEmerald}`}>
                  <Clock size={20} />
                </div>
                <h3 className={styles.bentoTitle}>Live Set Logger &amp; Smart Rest Timer</h3>
                <p className={styles.bentoBody}>
                  Log Warmup, Normal, Drop, and Failure sets with RPE targets, progressive overload
                  cues, and per-exercise rest countdowns with one-tap ±15s adjustments.
                </p>
              </div>
              <div className={styles.timerStage}>
                <div>
                  <div className={styles.timerExercise}>Incline DB Press · Rest</div>
                  <div className={`${styles.timerDigits} tabular-nums`}>
                    {formatTimer(demoRestSec)}
                  </div>
                </div>
                <div className={styles.timerControls}>
                  <button
                    type="button"
                    className={styles.timerBtn}
                    onClick={() => setDemoRestSec((s) => Math.max(15, s - 15))}
                  >
                    -15s
                  </button>
                  <button
                    type="button"
                    className={styles.timerBtn}
                    onClick={() => setDemoRestSec((s) => Math.min(300, s + 15))}
                  >
                    +15s
                  </button>
                  <button
                    type="button"
                    className={`${styles.timerBtn} ${styles.timerBtnPrimary}`}
                    onClick={() => setDemoRestSec(105)}
                  >
                    Reset ✓
                  </button>
                </div>
              </div>
            </div>

            {/* Color-Locked 4-Macro Intelligence */}
            <div id="nutrition" className={`${styles.bentoCard} ${styles.span6}`}>
              <div>
                <div className={`${styles.bentoIcon} ${styles.iconOrange}`}>
                  <Flame size={20} />
                </div>
                <h3 className={styles.bentoTitle}>Color-Locked Calorie &amp; Macro Intelligence</h3>
                <p className={styles.bentoBody}>
                  Consistent semantic macro tokens across Web and Expo Mobile so athletes spot
                  Protein, Carbs, Fat, and Calorie targets in a fraction of a second.
                </p>
              </div>
              <div className={styles.macroSpectrum}>
                {MACRO_HIGHLIGHTS.map((m) => (
                  <div key={m.label} className={styles.macroTile}>
                    <div className={`${styles.macroVal} ${styles[`macro_${m.tone}`]} tabular-nums`}>
                      {m.value}
                    </div>
                    <div className={styles.macroLbl}>{m.label}</div>
                    <div className={styles.macroBarTrack}>
                      <div
                        className={`${styles.macroBarFill} ${styles[`fill_${m.tone}`]}`}
                        style={{ width: `${m.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Offline SQLite Queue (Obsidian Spotlight Card) */}
            <div className={`${styles.bentoCard} ${styles.bentoDark} ${styles.span4}`}>
              <div>
                <div className={`${styles.bentoIcon} ${styles.iconDarkEmerald}`}>
                  <Zap size={20} />
                </div>
                <h3 className={styles.bentoTitle}>Offline SQLite Mobile Queue</h3>
                <p className={styles.bentoBody}>
                  Basement gyms have zero signal. Log sets, water, and meals offline in Expo Mobile;
                  mutations sync seamlessly once reconnected.
                </p>
              </div>
            </div>

            {/* Direct Coach Calendar Drops */}
            <div className={`${styles.bentoCard} ${styles.span4}`}>
              <div>
                <div className={`${styles.bentoIcon} ${styles.iconCyan}`}>
                  <ClipboardList size={20} />
                </div>
                <h3 className={styles.bentoTitle}>Direct Coach Calendar Drops</h3>
                <p className={styles.bentoBody}>
                  Trainers assign routines onto client calendar dates, inspect weight trajectories,
                  and comment directly on completed workouts.
                </p>
              </div>
            </div>

            {/* Lifetime Data Ownership */}
            <div className={`${styles.bentoCard} ${styles.span4}`}>
              <div>
                <div className={`${styles.bentoIcon} ${styles.iconViolet}`}>
                  <ShieldCheck size={20} />
                </div>
                <h3 className={styles.bentoTitle}>Lifetime Data Ownership</h3>
                <p className={styles.bentoBody}>
                  Your PRs, body measurements, progress photos, and logs stay permanently tied to
                  your personal account—even across gyms.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= THREE CONNECTED ROLE WORKFLOWS ================= */}
      <section className={styles.rolesSection}>
        <div className={styles.sectionInner}>
          <div className={styles.rolesGrid}>
            {ROLE_CARDS.map((role) => {
              const Icon = role.icon;
              return (
                <div key={role.id} id={role.id} className={styles.roleCard}>
                  <span className={`${styles.rolePill} ${styles[`pill_${role.tone}`]}`}>
                    <Icon size={13} />
                    <span>{role.tag}</span>
                  </span>
                  <h3 className={styles.roleTitle}>{role.title}</h3>
                  <ul className={styles.roleList}>
                    {role.bullets.map((b) => (
                      <li key={b}>
                        <Check size={15} className={styles[`check_${role.tone}`]} />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FAQ ACCORDION ================= */}
      <section id="faq" className={styles.faqSection}>
        <div className={styles.faqInner}>
          <h2 className={styles.faqTitle}>Frequently Asked Questions</h2>
          <div className={styles.faqList}>
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ''}`}>
                  <button
                    type="button"
                    className={styles.faqTrigger}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`${styles.faqChevron} ${isOpen ? styles.faqChevronOpen : ''}`}
                    />
                  </button>
                  {isOpen && <p className={styles.faqAnswer}>{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= OBSIDIAN FOOTER & CONVERSION BANNER ================= */}
      <footer className={styles.footer}>
        <div className={styles.sectionInner}>
          <div className={styles.ctaBanner}>
            <div>
              <h2>Ready to elevate every training session?</h2>
              <p>Launch as a Gym Owner, Trainer, or Independent Athlete in under two minutes.</p>
            </div>
            <div className={styles.ctaActions}>
              <button
                type="button"
                className={styles.btnGhostDark}
                onClick={() => router.push('/login')}
              >
                Log In
              </button>
              <button
                type="button"
                className={styles.btnEmerald}
                onClick={() => router.push('/signup')}
              >
                <span>Get Started Free</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <div className={styles.footerLogo}>FITLOG PRO</div>
              <p>
                Precision workout, nutrition, and multi-role gym operations platform across Web and
                offline-capable Mobile.
              </p>
            </div>
            <div className={styles.footerCol}>
              <h4>Platform</h4>
              <Link href="/signup">Member Dashboard</Link>
              <Link href="/signup">Active Workout Logger</Link>
              <Link href="/signup">Nutrition &amp; Macros</Link>
              <a href="#bento">Mobile Companion</a>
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
          </div>

          <div className={styles.footerBottom}>
            <span>© {new Date().getFullYear()} FitLog Pro. All rights reserved.</span>
            <span>Web (Next.js) · Mobile (Expo) · API (Django)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
