'use client';

import React, { useEffect, useState } from 'react';
import { Check, Info, Plus, X } from 'lucide-react';
import { useGymOwner } from '../gymOwnerContext';
import { useGymOwnerToast } from '../Toast';
import { Button } from '@/components/ui/Button';
import { defaultFacilityGroups } from './settingsConstants';
import { FacilityGroup } from '@/lib/types';
import styles from './gymSettingsTabs.module.css';

export const FacilitiesTab: React.FC = () => {
  const { gymProfile, gymProfileLoading, updateGymProfile } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const [groups, setGroups] = useState<FacilityGroup[]>(defaultFacilityGroups());
  const [custom, setCustom] = useState<string[]>([]);
  const [newCustom, setNewCustom] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!gymProfile) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      const saved = gymProfile.facilities;
      setGroups(saved?.groups?.length ? saved.groups : defaultFacilityGroups());
      setCustom(saved?.custom ?? []);
    });
    return () => {
      active = false;
    };
  }, [gymProfile]);

  const toggleItem = (category: string, itemId: string) => {
    setGroups((prev) =>
      prev.map((g) =>
        g.category === category
          ? { ...g, items: g.items.map((i) => (i.id === itemId ? { ...i, selected: !i.selected } : i)) }
          : g,
      ),
    );
  };

  const handleAddCustom = () => {
    const label = newCustom.trim();
    if (!label || custom.includes(label)) return;
    setCustom((prev) => [...prev, label]);
    setNewCustom('');
  };

  const handleRemoveCustom = (label: string) => {
    setCustom((prev) => prev.filter((c) => c !== label));
  };

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await updateGymProfile({ facilities: { groups, custom } });
      showToast('Facilities saved');
    } catch (err: any) {
      setError(err?.message || 'Could not save facilities. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (gymProfileLoading) {
    return <div className={styles.card}><div className={styles.cardPad}>Loading facilities...</div></div>;
  }

  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <div className={styles.cardHeaderText}>
          <h2 className={styles.cardTitle}>Facilities &amp; amenities</h2>
          <p className={styles.cardSubtitle}>Let members know what your gym offers.</p>
        </div>
      </div>
      <div className={styles.cardPad}>
        <div className={styles.localNote}>
          <Info size={15} style={{ marginTop: 1, flexShrink: 0 }} />
          <span>Facilities are stored on your gym&apos;s profile as a flexible list rather than a fixed catalog, so you can add anything that isn&apos;t already listed below.</span>
        </div>

        {error && <div className={styles.generalError}>{error}</div>}

        {groups.map((group) => (
          <div key={group.category} className={styles.facilityGroup}>
            <div className={styles.facilityGroupTitle}>{group.category}</div>
            <div className={styles.facilityGrid}>
              {group.items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.facilityCard} ${item.selected ? styles.facilityCardSelected : ''}`}
                  onClick={() => toggleItem(group.category, item.id)}
                  aria-pressed={item.selected}
                >
                  <span className={styles.facilityCheckbox}>{item.selected && <Check size={12} strokeWidth={3} />}</span>
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        ))}

        <div className={styles.facilityGroup}>
          <div className={styles.facilityGroupTitle}>Other facilities</div>
          {custom.length > 0 && (
            <div className={styles.customFacilityList}>
              {custom.map((label) => (
                <span key={label} className={styles.customFacilityRow}>
                  {label}
                  <button type="button" className={styles.iconBtnDanger} onClick={() => handleRemoveCustom(label)} aria-label={`Remove ${label}`}>
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}
          <div className={styles.addFacilityRow}>
            <input
              placeholder="e.g. Swimming Pool"
              value={newCustom}
              onChange={(e) => setNewCustom(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddCustom(); } }}
            />
            <Button type="button" variant="outline" size="sm" onClick={handleAddCustom} disabled={!newCustom.trim()}>
              <Plus size={14} /> Add
            </Button>
          </div>
        </div>

        <div style={{ marginTop: '1.5rem' }}>
          <Button type="button" variant="primary" disabled={saving} onClick={handleSave}>
            {saving ? 'Saving...' : 'Save Facilities'}
          </Button>
        </div>
      </div>
    </div>
  );
};
