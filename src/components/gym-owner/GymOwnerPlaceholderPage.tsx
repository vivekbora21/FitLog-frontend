import React from 'react';
import { LucideIcon } from 'lucide-react';
import { GymOwnerPageHeader } from './GymOwnerPageHeader';
import pageStyles from '@/app/gym-owner/gym-owner.module.css';

interface GymOwnerPlaceholderPageProps {
  title: string;
  subtitle: string;
  icon: LucideIcon;
  message: string;
}

// Shared "coming soon" shell for the nav items this module doesn't fully
// implement yet, so navigation never 404s and nothing pretends to be
// functional that isn't.
export const GymOwnerPlaceholderPage: React.FC<GymOwnerPlaceholderPageProps> = ({ title, subtitle, icon: Icon, message }) => (
  <div>
    <GymOwnerPageHeader title={title} subtitle={subtitle} />
    <div className={pageStyles.card}>
      <div className={pageStyles.placeholderCard}>
        <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(15, 118, 110, 0.1)', color: '#0F766E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon size={24} />
        </div>
        <h2 style={{ fontFamily: 'Outfit, sans-serif', fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>Coming soon</h2>
        <p style={{ maxWidth: 420, fontSize: '0.875rem', lineHeight: 1.55 }}>{message}</p>
      </div>
    </div>
  </div>
);
