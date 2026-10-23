import React from 'react';
import pageStyles from '@/app/gym-owner/gym-owner.module.css';

interface GymOwnerPageHeaderProps {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}

export const GymOwnerPageHeader: React.FC<GymOwnerPageHeaderProps> = ({ title, subtitle, actions }) => (
  <div className={pageStyles.pageHeader}>
    <div className={pageStyles.pageHeaderLeft}>
      <h1 className={pageStyles.pageTitle}>{title}</h1>
      <p className={pageStyles.pageSubtitle}>{subtitle}</p>
    </div>
    {actions && <div className={pageStyles.pageHeaderActions}>{actions}</div>}
  </div>
);
