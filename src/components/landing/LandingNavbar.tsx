'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronDown, Dumbbell, Menu, X } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { needsOnboarding, onboardingSkipKey } from '@/lib/onboarding';
import { User } from '@/lib/types';
import { CINEMATIC_EASE } from './MotionPrimitives';
import styles from './landing.module.css';

export function getDashboardRoute(user: User): string {
  if (user.role === 'SUPER_ADMIN') return '/admin';
  if (user.role === 'GYM_OWNER') return '/gym-owner';
  if (user.role === 'TRAINER') return '/trainer';
  const skipped =
    typeof window !== 'undefined' && localStorage.getItem(onboardingSkipKey(user.id));
  if (!skipped && needsOnboarding(user.profile)) {
    return '/onboarding';
  }
  return '/dashboard';
}

const NAV_ITEMS = [
  { label: 'Platform', href: '#workflow' },
  { label: 'Workouts & PRs', href: '#features' },
  { label: 'Macro Tracking', href: '#macro-feature' },
  { label: 'For Gyms & Trainers', href: '#roles' },
  { label: 'Pricing', href: '#faq' },
];

const RESOURCE_LINKS = [
  { label: 'Data Ownership FAQ', href: '#faq' },
  { label: 'Gym Owner Setup', href: '/gym-owner-setup', isRoute: true },
  { label: 'Offline Mobile Sync', href: '#roles' },
  { label: 'Trainer Hub', href: '/login', isRoute: true },
];

export function LandingNavbar() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setResourcesOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header className={`${styles.navbar} ${scrolled ? styles.navbarScrolled : ''}`}>
        <div className={styles.navInner}>
          <Link href="/" className={styles.brand}>
            <span className={styles.brandMark}>
              <Dumbbell size={18} color="#FFFFFF" strokeWidth={2.5} />
            </span>
            <span className={styles.brandText}>
              FITLOG <span className={styles.brandPro}>PRO</span>
            </span>
          </Link>

          <nav className={styles.navLinks} aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <a key={item.label} href={item.href} className={styles.navLink}>
                <span>{item.label}</span>
              </a>
            ))}

            <div className={styles.dropdownWrap} ref={dropdownRef}>
              <button
                type="button"
                className={styles.navLinkBtn}
                onClick={() => setResourcesOpen((prev) => !prev)}
                aria-expanded={resourcesOpen}
                aria-haspopup="menu"
              >
                <span>Resources</span>
                <ChevronDown
                  size={14}
                  className={`${styles.dropdownChevron} ${resourcesOpen ? styles.dropdownChevronOpen : ''}`}
                />
              </button>

              <AnimatePresence>
                {resourcesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: CINEMATIC_EASE }}
                    className={styles.dropdownMenu}
                    role="menu"
                  >
                    {RESOURCE_LINKS.map((link) =>
                      link.isRoute ? (
                        <Link
                          key={link.label}
                          href={link.href}
                          className={styles.dropdownItem}
                          role="menuitem"
                          onClick={() => setResourcesOpen(false)}
                        >
                          {link.label}
                        </Link>
                      ) : (
                        <a
                          key={link.label}
                          href={link.href}
                          className={styles.dropdownItem}
                          role="menuitem"
                          onClick={() => setResourcesOpen(false)}
                        >
                          {link.label}
                        </a>
                      )
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          <div className={styles.navActions}>
            {!loading &&
              (user ? (
                <button
                  type="button"
                  className={styles.btnNavPrimary}
                  onClick={() => router.push(getDashboardRoute(user))}
                >
                  <span>Dashboard</span>
                  <ArrowRight size={14} className={styles.btnArrow} />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className={styles.btnNavGhost}
                    onClick={() => router.push('/login')}
                  >
                    Log In
                  </button>
                  <button
                    type="button"
                    className={styles.btnNavPrimary}
                    onClick={() => router.push('/signup')}
                  >
                    <span>Get Started Free</span>
                    <ArrowRight size={14} className={styles.btnArrow} />
                  </button>
                </>
              ))}

            <button
              type="button"
              className={styles.mobileMenuBtn}
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className={styles.mobileBackdrop}
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.34, ease: CINEMATIC_EASE }}
              className={styles.mobileDrawer}
              aria-label="Mobile navigation"
            >
              <div className={styles.mobileDrawerHead}>
                <Link href="/" className={styles.brand} onClick={() => setMobileOpen(false)}>
                  <span className={styles.brandMark}>
                    <Dumbbell size={18} color="#FFFFFF" strokeWidth={2.5} />
                  </span>
                  <span className={styles.brandText}>
                    FITLOG <span className={styles.brandPro}>PRO</span>
                  </span>
                </Link>
                <button
                  type="button"
                  className={styles.mobileCloseBtn}
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <div className={styles.mobileLinks}>
                {NAV_ITEMS.map((item, idx) => (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    className={styles.mobileLink}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + idx * 0.04, duration: 0.28, ease: CINEMATIC_EASE }}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </motion.a>
                ))}
                <motion.a
                  href="#faq"
                  className={styles.mobileLink}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.28, duration: 0.28, ease: CINEMATIC_EASE }}
                  onClick={() => setMobileOpen(false)}
                >
                  Resources &amp; FAQ
                </motion.a>
              </div>

              <div className={styles.mobileDrawerActions}>
                {!loading &&
                  (user ? (
                    <button
                      type="button"
                      className={styles.btnNavPrimary}
                      onClick={() => {
                        setMobileOpen(false);
                        router.push(getDashboardRoute(user));
                      }}
                    >
                      <span>Dashboard</span>
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={styles.btnNavGhost}
                        onClick={() => {
                          setMobileOpen(false);
                          router.push('/login');
                        }}
                      >
                        Log In
                      </button>
                      <button
                        type="button"
                        className={styles.btnNavPrimary}
                        onClick={() => {
                          setMobileOpen(false);
                          router.push('/signup');
                        }}
                      >
                        <span>Get Started Free</span>
                        <ArrowRight size={14} />
                      </button>
                    </>
                  ))}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
