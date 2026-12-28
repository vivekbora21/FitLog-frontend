'use client';

import React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Building2,
  Check,
  ChevronRight,
  User,
  Users,
} from 'lucide-react';
import {
  CINEMATIC_EASE,
  Reveal,
  StaggerGroup,
  StaggerItem,
} from './MotionPrimitives';
import styles from './landing.module.css';

const ROLES = [
  {
    id: 'for-gyms',
    title: 'For Gym Owners',
    icon: Building2,
    image: '/images/role-gym-owner.jpg',
    imageAlt: 'Modern boutique gym interior with emerald-teal lighting',
    href: '/gym-owner-setup',
    bullets: [
      'Multi-branch gym management',
      'Member & trainer administration',
      'Custom workout templates',
    ],
  },
  {
    id: 'for-trainers',
    title: 'For Coaches & Trainers',
    icon: Users,
    image: '/images/role-coach-trainer.jpg',
    imageAlt: 'Fitness coach reviewing workout plan on tablet with athlete',
    href: '/login',
    bullets: [
      'Build and assign programs',
      'Track client progress & adherence',
      'Provide real-time feedback',
    ],
  },
  {
    id: 'for-members',
    title: 'For Members & Athletes',
    icon: User,
    image: '/images/role-member-athlete.jpg',
    imageAlt: 'Determined athlete in hoodie looking upward',
    href: '/signup',
    bullets: [
      'Log workouts anywhere',
      'Track macros, calories & goals',
      'View progress, PRs & history',
    ],
  },
];

export function RolesSection() {
  const router = useRouter();
  const prefersReduced = useReducedMotion();

  return (
    <section id="roles" className={styles.rolesSection}>
      <div className={styles.sectionInner}>
        <Reveal className={styles.rolesHeader}>
          <h2 className={styles.rolesTitle}>Built for Every Role in Fitness</h2>
        </Reveal>

        <StaggerGroup stagger={0.11} className={styles.rolesGrid}>
          {ROLES.map((role) => {
            const Icon = role.icon;
            return (
              <StaggerItem key={role.id} id={role.id}>
                <motion.div
                  whileHover={prefersReduced ? undefined : { y: -5 }}
                  transition={{ duration: 0.28, ease: CINEMATIC_EASE }}
                  className={styles.roleCard}
                  onClick={() => router.push(role.href)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      router.push(role.href);
                    }
                  }}
                >
                  <Image
                    src={role.image}
                    alt={role.imageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className={styles.roleBgImg}
                  />
                  <div className={styles.roleScrim} aria-hidden="true" />
                  <div className={styles.roleAccentBorder} aria-hidden="true" />

                  <div className={styles.roleContent}>
                    <span className={styles.roleIconWrap}>
                      <Icon size={20} strokeWidth={2.2} />
                    </span>
                    <h3 className={styles.roleCardTitle}>{role.title}</h3>
                    <ul className={styles.roleBullets}>
                      {role.bullets.map((b) => (
                        <li key={b} className={styles.roleBullet}>
                          <Check size={14} strokeWidth={2.8} className={styles.roleCheck} />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <span className={styles.roleArrowBtn} aria-hidden="true">
                    <ChevronRight size={17} strokeWidth={2.5} />
                  </span>
                </motion.div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
