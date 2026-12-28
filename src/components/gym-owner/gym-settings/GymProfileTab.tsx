'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Building2, Check, Globe, Link2, Mail, MapPin, Phone, Upload } from 'lucide-react';
import { useGymOwner } from '../gymOwnerContext';
import { useGymOwnerToast } from '../Toast';
import { BUSINESS_TYPES, COUNTRIES, STATES_BY_COUNTRY, isValidPhone, isValidPostalCode, isValidWebsiteUrl } from './settingsConstants';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import uiStyles from '@/components/ui/ui.module.css';
import styles from './gymSettingsTabs.module.css';

interface FormState {
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  email: string;
  logo_url: string;
  business_type: string;
  website: string;
  country: string;
  state: string;
  postal_code: string;
  allow_open_join: boolean;
}

const emptyForm = (): FormState => ({
  name: '', description: '', address: '', city: '', phone: '', email: '', logo_url: '',
  business_type: BUSINESS_TYPES[0], website: '', country: 'India', state: '', postal_code: '',
  allow_open_join: true,
});

const CompletionRing: React.FC<{ percent: number }> = ({ percent }) => {
  const size = 72;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;
  return (
    <svg width={size} height={size} className={styles.completionRing}>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--border-subtle)" strokeWidth={stroke} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--color-primary)"
        strokeWidth={stroke}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central" fontSize="16" fontWeight="800" fill="var(--text-primary)">
        {percent}%
      </text>
    </svg>
  );
};

export const GymProfileTab: React.FC = () => {
  const { gymProfile, gymProfileLoading, updateGymProfile } = useGymOwner();
  const { showToast } = useGymOwnerToast();

  const [form, setForm] = useState<FormState>(emptyForm());
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [logoBroken, setLogoBroken] = useState(false);

  const resetForm = () => {
    if (!gymProfile) return;
    setForm({
      name: gymProfile.name,
      description: gymProfile.description,
      address: gymProfile.address,
      city: gymProfile.city,
      phone: gymProfile.phone,
      email: gymProfile.email,
      logo_url: gymProfile.logo_url ?? '',
      business_type: gymProfile.business_type || BUSINESS_TYPES[0],
      website: gymProfile.website ?? '',
      country: gymProfile.country || 'India',
      state: gymProfile.state ?? '',
      postal_code: gymProfile.postal_code ?? '',
      allow_open_join: gymProfile.allow_open_join ?? true,
    });
    setErrors({});
    setGeneralError(null);
    setLogoBroken(false);
  };

  useEffect(() => {
    if (!gymProfile) return;
    void Promise.resolve().then(() => resetForm());
  }, [gymProfile]);

  const handleChange = (field: keyof FormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (field === 'logo_url') setLogoBroken(false);
  };

  const handleCountryChange = (country: string) => {
    setForm((prev) => ({ ...prev, country, state: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Gym name is required';
    if (!form.address.trim()) nextErrors.address = 'Address is required';
    if (!form.city.trim()) nextErrors.city = 'City is required';
    if (form.email.trim() && !form.email.includes('@')) nextErrors.email = 'Enter a valid email';
    if (form.phone.trim() && !isValidPhone(form.phone)) nextErrors.phone = 'Enter a valid phone number';
    if (form.website.trim() && !isValidWebsiteUrl(form.website.trim())) nextErrors.website = 'Enter a valid website URL';
    if (form.postal_code.trim() && !isValidPostalCode(form.country, form.postal_code)) nextErrors.postalCode = 'Enter a valid postal code';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setGeneralError(null);
    setSaving(true);
    try {
      await updateGymProfile({
        name: form.name.trim(),
        description: form.description.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        logo_url: form.logo_url.trim() || null,
        business_type: form.business_type,
        website: form.website.trim(),
        country: form.country,
        state: form.state,
        postal_code: form.postal_code.trim(),
        allow_open_join: form.allow_open_join,
      });
      showToast('Gym profile updated');
    } catch (err: any) {
      setGeneralError(err?.message || 'Could not save gym details. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const completion = useMemo(() => {
    const checks: { key: string; label: string; done: boolean }[] = [
      { key: 'logo', label: 'Upload gym logo', done: !!form.logo_url.trim() },
      { key: 'website', label: 'Add website', done: !!form.website.trim() },
    ];
    const coreDone = [form.name, form.description, form.address, form.city, form.phone, form.email].filter((v) => v?.trim()).length;
    const totalFields = 6 + checks.length;
    const doneFields = coreDone + checks.filter((c) => c.done).length;
    const percent = Math.round((doneFields / totalFields) * 100);
    return { percent, missing: checks.filter((c) => !c.done) };
  }, [form]);

  if (gymProfileLoading) {
    return <div className={styles.card}><div className={styles.cardPad}>Loading gym profile...</div></div>;
  }

  const states = STATES_BY_COUNTRY[form.country] || [];

  return (
    <div className={styles.twoCol}>
      <div className={styles.mainCol}>
        <form id="gym-profile-form" onSubmit={handleSubmit} className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardHeaderText}>
              <h2 className={styles.cardTitle}>Gym identity</h2>
              <p className={styles.cardSubtitle}>Basic information about your gym and brand.</p>
            </div>
            <div className={styles.statusPillRow}>
              <Badge
                variant={
                  gymProfile?.status === 'SUSPENDED'
                    ? 'rose'
                    : gymProfile?.status === 'PAST_DUE' || gymProfile?.status === 'TRIAL'
                      ? 'amber'
                      : 'emerald'
                }
                size="sm"
              >
                <span className={styles.statusDot} /> {gymProfile?.status || 'ACTIVE'}
              </Badge>
              <span>Business status</span>
            </div>
          </div>

          <div className={styles.cardPad}>
            {generalError && <div className={styles.generalError}>{generalError}</div>}

            <div className={styles.logoRow}>
              <div className={styles.logoUploader} style={{ cursor: 'default' }}>
                {form.logo_url.trim() && !logoBroken ? (
                  <img
                    src={form.logo_url.trim()}
                    alt="Gym logo"
                    className={styles.logoPreviewImg}
                    onError={() => setLogoBroken(true)}
                  />
                ) : (
                  <>
                    <Building2 size={22} />
                    <span>No logo set</span>
                  </>
                )}
              </div>

              <div className={styles.logoFieldsCol}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Logo URL</label>
                  <div className={styles.inputWithIcon}>
                    <Upload size={15} className={styles.inputIcon} />
                    <input
                      type="url"
                      className={uiStyles.input}
                      value={form.logo_url}
                      onChange={(e) => handleChange('logo_url', e.target.value)}
                      placeholder="https://example.com/logo.png"
                    />
                  </div>
                </div>

                <div className={styles.formGrid2}>
                  <div className={uiStyles.inputGroup}>
                    <label className={uiStyles.label}>Gym Name *</label>
                    <input className={uiStyles.input} value={form.name} onChange={(e) => handleChange('name', e.target.value)} />
                    {errors.name && <span className={styles.fieldError}>{errors.name}</span>}
                  </div>
                  <div className={uiStyles.inputGroup}>
                    <label className={uiStyles.label}>Business Type *</label>
                    <select
                      className={uiStyles.select}
                      value={form.business_type}
                      onChange={(e) => handleChange('business_type', e.target.value)}
                    >
                      {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className={uiStyles.inputGroup}>
              <label className={uiStyles.label}>Description</label>
              <textarea
                className={styles.textarea}
                value={form.description}
                onChange={(e) => handleChange('description', e.target.value.slice(0, 500))}
                rows={3}
                maxLength={500}
              />
            </div>
            <div className={styles.charCount}>{form.description.length}/500</div>

            <div className={uiStyles.inputGroup}>
              <label className={uiStyles.label}>Website</label>
              <div className={styles.inputWithIcon}>
                <Globe size={15} className={styles.inputIcon} />
                <input
                  className={uiStyles.input}
                  value={form.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder="https://www.yourgym.com"
                />
              </div>
              {errors.website && <span className={styles.fieldError}>{errors.website}</span>}
            </div>
          </div>
        </form>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardHeaderText}>
              <h2 className={styles.cardTitle}>Contact &amp; address</h2>
              <p className={styles.cardSubtitle}>Primary contact and business address for your gym.</p>
            </div>
          </div>
          <div className={styles.cardPad}>
            <div className={styles.formGrid2}>
              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Business Email</label>
                <div className={styles.inputWithIcon}>
                  <Mail size={15} className={styles.inputIcon} />
                  <input type="email" className={uiStyles.input} value={form.email} onChange={(e) => handleChange('email', e.target.value)} />
                </div>
                {errors.email && <span className={styles.fieldError}>{errors.email}</span>}
              </div>
              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Phone Number</label>
                <div className={styles.inputWithIcon}>
                  <Phone size={15} className={styles.inputIcon} />
                  <input className={uiStyles.input} value={form.phone} onChange={(e) => handleChange('phone', e.target.value)} />
                </div>
                {errors.phone && <span className={styles.fieldError}>{errors.phone}</span>}
              </div>
            </div>

            <div className={styles.formGrid3}>
              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Country *</label>
                <select className={uiStyles.select} value={form.country} onChange={(e) => handleCountryChange(e.target.value)}>
                  {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>State</label>
                <select className={uiStyles.select} value={form.state} onChange={(e) => handleChange('state', e.target.value)}>
                  <option value="">Select state</option>
                  {states.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Postal Code</label>
                <input className={uiStyles.input} value={form.postal_code} onChange={(e) => handleChange('postal_code', e.target.value)} />
                {errors.postalCode && <span className={styles.fieldError}>{errors.postalCode}</span>}
              </div>
            </div>

            <div className={styles.formGrid2}>
              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>City *</label>
                <input className={uiStyles.input} value={form.city} onChange={(e) => handleChange('city', e.target.value)} />
                {errors.city && <span className={styles.fieldError}>{errors.city}</span>}
              </div>
              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Street Address *</label>
                <div className={styles.inputWithIcon}>
                  <MapPin size={15} className={styles.inputIcon} />
                  <input className={uiStyles.input} value={form.address} onChange={(e) => handleChange('address', e.target.value)} />
                </div>
                {errors.address && <span className={styles.fieldError}>{errors.address}</span>}
              </div>
            </div>

            <div className={uiStyles.inputGroup} style={{ marginTop: '0.5rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                <input
                  type="checkbox"
                  checked={form.allow_open_join}
                  onChange={(e) => handleChange('allow_open_join', e.target.checked)}
                />
                <span>
                  <strong>Allow open self-join</strong> — when unchecked, new members must be approved via Join Requests before joining.
                </span>
              </label>
            </div>

            <div className={styles.formActions}>
              <Button type="submit" form="gym-profile-form" variant="primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button type="button" variant="secondary" onClick={resetForm} disabled={saving}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.sideCol}>
        <div className={styles.card}>
          <div className={styles.cardPad}>
            <div className={styles.completionRow}>
              <CompletionRing percent={completion.percent} />
              <div className={styles.completionText}>
                <strong>{completion.percent === 100 ? 'All set!' : 'Almost there'}</strong>
                <p>Complete your gym profile to unlock all features and improve visibility.</p>
              </div>
            </div>

            {completion.missing.length > 0 ? (
              <div className={styles.missingList}>
                <div className={styles.missingLabel}>Missing optional items</div>
                {completion.missing.map((item) => (
                  <div key={item.key} className={styles.missingItem}>
                    <span className={styles.missingItemLeft}>
                      {item.key === 'logo' ? <Upload size={14} /> : <Link2 size={14} />}
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.missingList}>
                <div className={styles.allSetRow}>
                  <Check size={16} />
                  Your gym profile is complete
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardHeaderText}>
              <h2 className={styles.cardTitle}>Default location</h2>
              <p className={styles.cardSubtitle}>Primary gym location.</p>
            </div>
          </div>
          <div className={styles.cardPad}>
            <div className={styles.mapPlaceholder}>
              <div className={styles.mapPin}>
                <MapPin size={26} fill="currentColor" />
                <span className={styles.mapPinLabel}>{form.name || 'Your Gym'}</span>
              </div>
            </div>
            <div className={styles.locationSummary}>
              <MapPin size={14} style={{ marginTop: 2, flexShrink: 0 }} />
              <span>
                {[form.address, form.city, form.state, form.postal_code].filter(Boolean).join(', ') || 'Add an address to see it here.'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
