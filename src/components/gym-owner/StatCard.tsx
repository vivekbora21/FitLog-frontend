import React from 'react';
import { LucideIcon } from 'lucide-react';
import styles from './StatCard.module.css';

export interface StatCardProps {
  label: string;
  value: string | number;
  change: string;
  supporting: string;
  icon: LucideIcon;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value, change, supporting, icon: Icon }) => (
  <div className={styles.card}>
    <div className={styles.header}>
      <span className={styles.label}>{label}</span>
      <div className={styles.icon}>
        <Icon size={17} />
      </div>
    </div>
    <div className={styles.valueRow}>
      <span className={styles.value}>{value}</span>
      <span className={styles.badge}>{change}</span>
    </div>
    <span className={styles.supporting}>{supporting}</span>
  </div>
);
