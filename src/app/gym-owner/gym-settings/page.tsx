'use client';

import React, { useState } from 'react';
import { Building2, Clock, Dumbbell, UserCircle } from 'lucide-react';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { GymProfileTab } from '@/components/gym-owner/gym-settings/GymProfileTab';
import { BranchesTab } from '@/components/gym-owner/gym-settings/BranchesTab';
import { OpeningHoursTab } from '@/components/gym-owner/gym-settings/OpeningHoursTab';
import { FacilitiesTab } from '@/components/gym-owner/gym-settings/FacilitiesTab';
import pageStyles from '@/app/gym-owner/gym-owner.module.css';

type TabKey = 'profile' | 'branches' | 'hours' | 'facilities';

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: 'profile', label: 'Gym Profile', icon: UserCircle },
  { key: 'branches', label: 'Branches', icon: Building2 },
  { key: 'hours', label: 'Opening Hours', icon: Clock },
  { key: 'facilities', label: 'Facilities', icon: Dumbbell },
];

export default function GymSettingsPage() {
  const { gymProfile, gymProfileLoading } = useGymOwner();
  const [activeTab, setActiveTab] = useState<TabKey>('profile');

  return (
    <div>
      <GymOwnerPageHeader
        title="Gym Settings"
        subtitle="Manage your gym profile, locations and business information."
      />

      <div className={pageStyles.pageTabs}>
        {TABS.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              className={`${pageStyles.pageTab} ${activeTab === tab.key ? pageStyles.pageTabActive : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <Icon size={15} />
              {tab.label}
              {tab.key === 'branches' && !gymProfileLoading && (
                <span className={pageStyles.pageTabCount}>{gymProfile?.branches?.length ?? 0}</span>
              )}
            </button>
          );
        })}
      </div>

      {activeTab === 'profile' && <GymProfileTab />}
      {activeTab === 'branches' && <BranchesTab />}
      {activeTab === 'hours' && <OpeningHoursTab />}
      {activeTab === 'facilities' && <FacilitiesTab />}
    </div>
  );
}
