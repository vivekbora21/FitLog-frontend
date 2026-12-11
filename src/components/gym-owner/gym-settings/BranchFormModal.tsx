'use client';

import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import uiStyles from '@/components/ui/ui.module.css';
import styles from './gymSettingsTabs.module.css';
import { COUNTRIES, STATES_BY_COUNTRY, isValidPostalCode } from './settingsConstants';
import { BranchFormDraft } from '../gymOwnerTypes';

interface BranchFormModalProps {
  isOpen: boolean;
  title: string;
  initialDraft: BranchFormDraft;
  saving: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (draft: BranchFormDraft) => void;
}

export const BranchFormModal: React.FC<BranchFormModalProps> = ({
  isOpen, title, initialDraft, saving, error, onClose, onSubmit,
}) => {
  const [draft, setDraft] = useState<BranchFormDraft>(initialDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      setDraft(initialDraft);
      setErrors({});
    });
    return () => {
      active = false;
    };
  }, [isOpen]);

  const handleChange = (field: keyof BranchFormDraft, value: string) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleCountryChange = (country: string) => {
    setDraft((prev) => ({ ...prev, country, state: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!draft.name.trim()) nextErrors.name = 'Branch name is required';
    if (!draft.address.trim()) nextErrors.address = 'Street address is required';
    if (draft.email.trim() && !draft.email.includes('@')) nextErrors.email = 'Enter a valid email';
    if (draft.postalCode.trim() && !isValidPostalCode(draft.country, draft.postalCode)) nextErrors.postalCode = 'Enter a valid postal code';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onSubmit(draft);
  };

  const states = STATES_BY_COUNTRY[draft.country] || [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="lg">
      <form onSubmit={handleSubmit}>
        {error && <div className={styles.generalError}>{error}</div>}

        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Branch Name *</label>
          <input className={uiStyles.input} value={draft.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="e.g. Downtown Branch" autoFocus />
          {errors.name && <span className={styles.fieldError}>{errors.name}</span>}
        </div>

        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Street Address *</label>
          <input className={uiStyles.input} value={draft.address} onChange={(e) => handleChange('address', e.target.value)} placeholder="Street address" />
          {errors.address && <span className={styles.fieldError}>{errors.address}</span>}
        </div>

        <div className={styles.formGrid3}>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Country</label>
            <select className={uiStyles.select} value={draft.country} onChange={(e) => handleCountryChange(e.target.value)}>
              {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>State</label>
            <select className={uiStyles.select} value={draft.state} onChange={(e) => handleChange('state', e.target.value)}>
              <option value="">Select state</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Postal Code</label>
            <input className={uiStyles.input} value={draft.postalCode} onChange={(e) => handleChange('postalCode', e.target.value)} />
            {errors.postalCode && <span className={styles.fieldError}>{errors.postalCode}</span>}
          </div>
        </div>

        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>City</label>
          <input className={uiStyles.input} value={draft.city} onChange={(e) => handleChange('city', e.target.value)} />
        </div>

        <div className={styles.formGrid2}>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Phone</label>
            <input className={uiStyles.input} value={draft.phone} onChange={(e) => handleChange('phone', e.target.value)} placeholder="+91 98765 43210" />
          </div>
          <div className={uiStyles.inputGroup}>
            <label className={uiStyles.label}>Email</label>
            <input type="email" className={uiStyles.input} value={draft.email} onChange={(e) => handleChange('email', e.target.value)} />
            {errors.email && <span className={styles.fieldError}>{errors.email}</span>}
          </div>
        </div>

        <div className={uiStyles.inputGroup}>
          <label className={uiStyles.label}>Branch Manager (optional)</label>
          <input className={uiStyles.input} value={draft.managerName} onChange={(e) => handleChange('managerName', e.target.value)} placeholder="e.g. Priya Sharma" />
        </div>

        <div className={uiStyles.inputGroup} style={{ flexDirection: 'row', alignItems: 'center', gap: '0.75rem' }}>
          <label className={styles.toggle}>
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) => setDraft((prev) => ({ ...prev, isActive: e.target.checked }))}
              aria-label="Branch active"
            />
            <span className={styles.toggleTrack} />
          </label>
          <label className={uiStyles.label} style={{ margin: 0 }}>Branch is active</label>
        </div>

        <div className={styles.formActions}>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Branch'}
          </Button>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
};
