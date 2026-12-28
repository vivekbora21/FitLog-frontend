'use client';

import React from 'react';
import { MotionConfig } from 'framer-motion';
import { LandingNavbar } from '@/components/landing/LandingNavbar';
import { HeroSection } from '@/components/landing/HeroSection';
import { StatsSection } from '@/components/landing/StatsSection';
import { WorkflowShowcase } from '@/components/landing/WorkflowShowcase';
import { CoreFeaturesBento } from '@/components/landing/CoreFeaturesBento';
import { RolesSection } from '@/components/landing/RolesSection';
import { FaqAndCta } from '@/components/landing/FaqAndCta';
import styles from '@/components/landing/landing.module.css';

export default function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className={styles.landingRoot}>
        <LandingNavbar />
        <main>
          <HeroSection />
          <StatsSection />
          <WorkflowShowcase />
          <CoreFeaturesBento />
          <RolesSection />
          <FaqAndCta />
        </main>
      </div>
    </MotionConfig>
  );
}
