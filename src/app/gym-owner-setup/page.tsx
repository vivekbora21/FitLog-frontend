'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, Check, ChevronLeft, Dumbbell, Info } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { parseBackendError } from '@/lib/validation';
import { Button } from '@/components/ui/Button';
import uiStyles from '@/components/ui/ui.module.css';
import {
  BUSINESS_TYPES, COUNTRIES, STATES_BY_COUNTRY,
  isValidPhone, isValidPostalCode, isValidWebsiteUrl,
  defaultFacilityGroups, defaultOpeningHoursPayload,
} from '@/components/gym-owner/gym-settings/settingsConstants';
import { FacilityGroup } from '@/lib/types';
import styles from './gym-owner-setup.module.css';
import tabStyles from '@/components/gym-owner/gym-settings/gymSettingsTabs.module.css';

interface GymProfileForm {
  name: string;
  businessType: string;
  description: string;
  website: string;
  email: string;
  phone: string;
  country: string;
  state: string;
  city: string;
  postalCode: string;
  address: string;
}

interface BranchForm {
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  phone: string;
  email: string;
  managerName: string;
}

const STEP_LABELS = ['Gym Profile', 'Main Branch', 'Optional Setup'];

export default function GymOwnerSetupPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  const [checkingGym, setCheckingGym] = useState(true);
  const [step, setStep] = useState<0 | 1 | 2>(0);

  const [profile, setProfile] = useState<GymProfileForm>({
    name: '', businessType: BUSINESS_TYPES[0], description: '', website: '', email: '', phone: '',
    country: 'India', state: '', city: '', postalCode: '', address: '',
  });
  const [branch, setBranch] = useState<BranchForm>({
    name: '', address: '', city: '', state: '', country: 'India', postalCode: '', phone: '', email: '', managerName: '',
  });
  const [branchPrefilled, setBranchPrefilled] = useState(false);
  const [facilityGroups, setFacilityGroups] = useState<FacilityGroup[]>(defaultFacilityGroups());
  const [inviteTrainerEmail, setInviteTrainerEmail] = useState('');

  const [profileErrors, setProfileErrors] = useState<Record<string, string>>({});
  const [branchErrors, setBranchErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Guard: must be a signed-in gym owner, and must not already have a gym.
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    if (user.role !== 'GYM_OWNER') {
      router.replace('/dashboard');
      return;
    }

    let isMounted = true;
    api.getGyms()
      .then((data) => {
        const gyms = data?.results || data || [];
        if (isMounted && Array.isArray(gyms) && gyms.length > 0) {
          router.replace('/gym-owner');
        } else if (isMounted) {
          setCheckingGym(false);
        }
      })
      .catch(() => {
        if (isMounted) setCheckingGym(false);
      });

    return () => {
      isMounted = false;
    };
  }, [loading, user, router]);

  const states = STATES_BY_COUNTRY[profile.country] || [];
  const branchStates = STATES_BY_COUNTRY[branch.country] || [];

  const prefillBranch = () => {
    setBranch({
      name: `${profile.name.trim() || 'Main'} — Main Branch`,
      address: profile.address,
      city: profile.city,
      state: profile.state,
      country: profile.country,
      postalCode: profile.postalCode,
      phone: profile.phone,
      email: profile.email,
      managerName: '',
    });
    setBranchPrefilled(true);
  };

  const validateProfile = (): boolean => {
    const next: Record<string, string> = {};
    if (!profile.name.trim()) next.name = 'Gym name is required';
    if (!profile.address.trim()) next.address = 'Address is required';
    if (!profile.city.trim()) next.city = 'City is required';
    if (profile.email.trim() && !profile.email.includes('@')) next.email = 'Enter a valid email';
    if (profile.phone.trim() && !isValidPhone(profile.phone)) next.phone = 'Enter a valid phone number';
    if (profile.website.trim() && !isValidWebsiteUrl(profile.website.trim())) next.website = 'Enter a valid website URL';
    if (profile.postalCode.trim() && !isValidPostalCode(profile.country, profile.postalCode)) next.postalCode = 'Enter a valid postal code';
    setProfileErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateBranch = (): boolean => {
    const next: Record<string, string> = {};
    if (!branch.name.trim()) next.name = 'Branch name is required';
    if (!branch.address.trim()) next.address = 'Branch address is required';
    if (branch.email.trim() && !branch.email.includes('@')) next.email = 'Enter a valid email';
    if (branch.postalCode.trim() && !isValidPostalCode(branch.country, branch.postalCode)) next.postalCode = 'Enter a valid postal code';
    setBranchErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    setGeneralError(null);
    if (step === 0) {
      if (!validateProfile()) return;
      if (!branchPrefilled) prefillBranch();
      setStep(1);
    } else if (step === 1) {
      if (!validateBranch()) return;
      setStep(2);
    }
  };

  const handleBack = () => {
    setGeneralError(null);
    if (step === 1) setStep(0);
    else if (step === 2) setStep(1);
  };

  const toggleFacility = (category: string, itemId: string) => {
    setFacilityGroups((prev) =>
      prev.map((g) =>
        g.category === category
          ? { ...g, items: g.items.map((i) => (i.id === itemId ? { ...i, selected: !i.selected } : i)) }
          : g,
      ),
    );
  };

  const handleFinish = async () => {
    if (!validateProfile() || !validateBranch()) {
      setGeneralError('Please check the earlier steps — some details are missing or invalid.');
      return;
    }

    setGeneralError(null);
    setSubmitting(true);
    try {
      const createdGym = await api.createGym({
        name: profile.name.trim(),
        description: profile.description.trim(),
        address: profile.address.trim(),
        city: profile.city.trim(),
        phone: profile.phone.trim(),
        email: profile.email.trim(),
        business_type: profile.businessType,
        website: profile.website.trim(),
        country: profile.country,
        state: profile.state,
        postal_code: profile.postalCode.trim(),
        facilities: { groups: facilityGroups, custom: [] },
        branches: [{
          name: branch.name.trim(),
          address: branch.address.trim(),
          phone: branch.phone.trim(),
          email: branch.email.trim(),
          manager_name: branch.managerName.trim(),
          city: branch.city,
          state: branch.state,
          country: branch.country,
          postal_code: branch.postalCode,
        }],
      });

      // Mark the branch we just created as the gym's main branch, and seed
      // default opening hours so the Opening Hours tab has something to show.
      const createdBranchId: string | undefined = createdGym?.branches?.[0]?.id;
      try {
        if (createdBranchId) await api.setGymBranchAsMain(createdBranchId);
        await api.setGymOpeningHours(createdGym.id, defaultOpeningHoursPayload());
      } catch {
        // Best-effort — these can also be set later from Gym Settings.
      }

      if (inviteTrainerEmail.trim()) {
        try {
          await api.createInvitation(createdGym.id, inviteTrainerEmail.trim(), 'TRAINER');
        } catch {
          // Optional, best-effort — don't block finishing setup if the invite fails.
        }
      }

      router.replace('/gym-owner');
    } catch (err: any) {
      const { generalMessage, fieldErrors } = parseBackendError(err);
      setGeneralError(generalMessage);
      setProfileErrors((prev) => ({ ...prev, ...fieldErrors }));
      setStep(0);
    } finally {
      setSubmitting(false);
    }
  };

  const progressPct = useMemo(() => [33, 66, 100][step], [step]);

  if (loading || !user || checkingGym) {
    return <div className="full-page-loader">Loading...</div>;
  }

  return (
    <div className={styles.shell}>
      <div className={styles.container}>
        <div className={styles.logoRow}>
          <div className={styles.logoIcon}>
            <Dumbbell size={22} color="#FFFFFF" strokeWidth={2.5} />
          </div>
          <span>FIT<span className={styles.logoMark}>LOG</span></span>
        </div>

        <div className={styles.card}>
          <div className={styles.headerRow}>
            <div className={styles.headerIcon}>
              <Building2 size={22} />
            </div>
            <div>
              <h1 className={styles.title}>Set up your gym</h1>
              <p className={styles.subtitle}>
                Step {step + 1} of 3: {STEP_LABELS[step]}
              </p>
            </div>
          </div>

          <div className={styles.progressTrack}>
            <div className={styles.progressBar} style={{ width: `${progressPct}%` }} />
          </div>

          <div className={styles.stepsRow}>
            {STEP_LABELS.map((label, i) => (
              <React.Fragment key={label}>
                <span className={`${styles.stepPill} ${step >= i ? styles.stepPillActive : ''}`}>{i + 1}. {label}</span>
                {i < STEP_LABELS.length - 1 && <div className={styles.stepDivider} />}
              </React.Fragment>
            ))}
          </div>

          {generalError && <div className={styles.generalError}>{generalError}</div>}

          {step === 0 && (
            <div>
              <h2 className={styles.sectionHeading}>Gym profile</h2>

              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Gym Name</label>
                <input className={uiStyles.input} value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} placeholder="e.g. Iron Pulse Fitness" />
                {profileErrors.name && <span className={styles.fieldError}>{profileErrors.name}</span>}
              </div>

              <div className={styles.formGrid}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Business Type</label>
                  <select className={uiStyles.select} value={profile.businessType} onChange={(e) => setProfile((p) => ({ ...p, businessType: e.target.value }))}>
                    {BUSINESS_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Website (optional)</label>
                  <input className={uiStyles.input} value={profile.website} onChange={(e) => setProfile((p) => ({ ...p, website: e.target.value }))} placeholder="https://www.yourgym.com" />
                  {profileErrors.website && <span className={styles.fieldError}>{profileErrors.website}</span>}
                </div>
              </div>

              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Description</label>
                <textarea className={styles.textarea} rows={3} value={profile.description} onChange={(e) => setProfile((p) => ({ ...p, description: e.target.value }))} placeholder="What makes your gym stand out?" />
              </div>

              <div className={styles.formGrid}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Business Email</label>
                  <input type="email" className={uiStyles.input} value={profile.email} onChange={(e) => setProfile((p) => ({ ...p, email: e.target.value }))} placeholder="contact@yourgym.com" />
                  {profileErrors.email && <span className={styles.fieldError}>{profileErrors.email}</span>}
                </div>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Phone</label>
                  <input className={uiStyles.input} value={profile.phone} onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))} placeholder="+91 98765 43210" />
                  {profileErrors.phone && <span className={styles.fieldError}>{profileErrors.phone}</span>}
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Country</label>
                  <select className={uiStyles.select} value={profile.country} onChange={(e) => setProfile((p) => ({ ...p, country: e.target.value, state: '' }))}>
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>State</label>
                  <select className={uiStyles.select} value={profile.state} onChange={(e) => setProfile((p) => ({ ...p, state: e.target.value }))}>
                    <option value="">Select state</option>
                    {states.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>City</label>
                  <input className={uiStyles.input} value={profile.city} onChange={(e) => setProfile((p) => ({ ...p, city: e.target.value }))} placeholder="e.g. Mumbai" />
                  {profileErrors.city && <span className={styles.fieldError}>{profileErrors.city}</span>}
                </div>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Postal Code</label>
                  <input className={uiStyles.input} value={profile.postalCode} onChange={(e) => setProfile((p) => ({ ...p, postalCode: e.target.value }))} />
                  {profileErrors.postalCode && <span className={styles.fieldError}>{profileErrors.postalCode}</span>}
                </div>
              </div>

              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Street Address</label>
                <input className={uiStyles.input} value={profile.address} onChange={(e) => setProfile((p) => ({ ...p, address: e.target.value }))} placeholder="Street address" />
                {profileErrors.address && <span className={styles.fieldError}>{profileErrors.address}</span>}
              </div>

              <div className={styles.actionRow}>
                <Button type="button" variant="primary" size="lg" onClick={handleNext} fullWidth>
                  Next: Main Branch <ArrowRight size={18} />
                </Button>
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h2 className={styles.sectionHeading}>Main branch</h2>
              <div className={styles.prefillNote}>
                <Info size={15} style={{ marginTop: 1, flexShrink: 0 }} />
                <span>Pre-filled from your gym&apos;s address and contact details — feel free to override anything below.</span>
              </div>

              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Branch Name</label>
                <input className={uiStyles.input} value={branch.name} onChange={(e) => setBranch((b) => ({ ...b, name: e.target.value }))} />
                {branchErrors.name && <span className={styles.fieldError}>{branchErrors.name}</span>}
              </div>

              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Street Address</label>
                <input className={uiStyles.input} value={branch.address} onChange={(e) => setBranch((b) => ({ ...b, address: e.target.value }))} />
                {branchErrors.address && <span className={styles.fieldError}>{branchErrors.address}</span>}
              </div>

              <div className={styles.formGrid}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Country</label>
                  <select className={uiStyles.select} value={branch.country} onChange={(e) => setBranch((b) => ({ ...b, country: e.target.value, state: '' }))}>
                    {COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>State</label>
                  <select className={uiStyles.select} value={branch.state} onChange={(e) => setBranch((b) => ({ ...b, state: e.target.value }))}>
                    <option value="">Select state</option>
                    {branchStates.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>City</label>
                  <input className={uiStyles.input} value={branch.city} onChange={(e) => setBranch((b) => ({ ...b, city: e.target.value }))} />
                </div>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Postal Code</label>
                  <input className={uiStyles.input} value={branch.postalCode} onChange={(e) => setBranch((b) => ({ ...b, postalCode: e.target.value }))} />
                  {branchErrors.postalCode && <span className={styles.fieldError}>{branchErrors.postalCode}</span>}
                </div>
              </div>

              <div className={styles.formGrid}>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Phone</label>
                  <input className={uiStyles.input} value={branch.phone} onChange={(e) => setBranch((b) => ({ ...b, phone: e.target.value }))} />
                </div>
                <div className={uiStyles.inputGroup}>
                  <label className={uiStyles.label}>Email</label>
                  <input type="email" className={uiStyles.input} value={branch.email} onChange={(e) => setBranch((b) => ({ ...b, email: e.target.value }))} />
                  {branchErrors.email && <span className={styles.fieldError}>{branchErrors.email}</span>}
                </div>
              </div>

              <div className={uiStyles.inputGroup}>
                <label className={uiStyles.label}>Branch Manager (optional)</label>
                <input className={uiStyles.input} value={branch.managerName} onChange={(e) => setBranch((b) => ({ ...b, managerName: e.target.value }))} placeholder="e.g. Priya Sharma" />
              </div>

              <div className={styles.actionRow}>
                <Button type="button" variant="secondary" size="lg" onClick={handleBack}>
                  <ChevronLeft size={18} /> Back
                </Button>
                <Button type="button" variant="primary" size="lg" onClick={handleNext} fullWidth>
                  Next: Optional Setup <ArrowRight size={18} />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className={styles.sectionHeading}>Optional setup</h2>
              <p className={styles.subtitle} style={{ marginBottom: '1.25rem' }}>
                Everything here can be changed anytime from Gym Settings — skip whatever you&apos;re not ready for.
              </p>

              <div className={styles.optionalSection}>
                <label className={uiStyles.label} style={{ marginBottom: '0.625rem', display: 'block' }}>Opening Hours</label>
                <div className={styles.summaryBox}>
                  We&apos;ve set default hours of 6:00 AM – 10:00 PM (Mon–Sat) and 6:00 AM – 6:00 PM (Sun).
                  You can fine-tune these per day, plus add holiday exceptions, from Gym Settings → Opening Hours.
                </div>
              </div>

              <div className={styles.optionalSection}>
                <label className={uiStyles.label} style={{ marginBottom: '0.625rem', display: 'block' }}>Facilities</label>
                {facilityGroups.map((group) => (
                  <div key={group.category} className={tabStyles.facilityGroup}>
                    <div className={tabStyles.facilityGroupTitle}>{group.category}</div>
                    <div className={tabStyles.facilityGrid}>
                      {group.items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={`${tabStyles.facilityCard} ${item.selected ? tabStyles.facilityCardSelected : ''}`}
                          onClick={() => toggleFacility(group.category, item.id)}
                          aria-pressed={item.selected}
                        >
                          <span className={tabStyles.facilityCheckbox}>{item.selected && <Check size={12} strokeWidth={3} />}</span>
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className={styles.optionalSection}>
                <label className={uiStyles.label} style={{ marginBottom: '0.625rem', display: 'block' }}>Invite a Trainer (optional)</label>
                <div className={uiStyles.inputGroup}>
                  <input
                    type="email"
                    className={uiStyles.input}
                    value={inviteTrainerEmail}
                    onChange={(e) => setInviteTrainerEmail(e.target.value)}
                    placeholder="trainer@example.com"
                  />
                </div>
              </div>

              <div className={styles.actionRow}>
                <Button type="button" variant="secondary" size="lg" onClick={handleBack} disabled={submitting}>
                  <ChevronLeft size={18} /> Back
                </Button>
                <Button type="button" variant="primary" size="lg" onClick={handleFinish} disabled={submitting} fullWidth>
                  {submitting ? 'Creating your gym...' : 'Finish Setup & Go to Dashboard'}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
