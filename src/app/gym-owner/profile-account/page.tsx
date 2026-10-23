'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  UserCircle, Building2, KeyRound, Bell, Globe, CalendarClock, LogOut, Trash2,
  CheckCircle2, AlertCircle, AlertTriangle, Pencil, ArrowRight,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import { useGymOwner } from '@/components/gym-owner/gymOwnerContext';
import { useGymOwnerToast } from '@/components/gym-owner/Toast';
import { GymOwnerPageHeader } from '@/components/gym-owner/GymOwnerPageHeader';
import { InitialsAvatar } from '@/components/gym-owner/statusBadge';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import uiStyles from '@/components/ui/ui.module.css';
import styles from './profile-account.module.css';

const PHONE_PATTERN = /^[0-9+\-() .]{6,20}$/;

function extractErrorMessage(err: any): string {
  const response = err?.response;
  if (!response) return 'Something went wrong. Please try again.';
  if (response.detail) return response.detail;
  const firstField = Object.values(response)[0];
  if (Array.isArray(firstField)) return String(firstField[0]);
  return 'Something went wrong. Please try again.';
}

export default function ProfileAccountPage() {
  const { user, logout, refreshUser } = useAuth();
  const { gymProfile, gymProfileLoading } = useGymOwner();
  const { showToast } = useGymOwnerToast();
  const router = useRouter();
  const personalInfoRef = useRef<HTMLDivElement>(null);

  // --- Personal Information (view / edit) ---
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState('');
  const [profileErrorMsg, setProfileErrorMsg] = useState('');

  const resetFieldsFromUser = () => {
    if (!user) return;
    setFirstName(user.first_name || '');
    setLastName(user.last_name || '');
    setPhone(user.phone || '');
    setAvatarUrl(user.avatar_url || '');
  };

  useEffect(() => {
    resetFieldsFromUser();
  }, [user]);

  const startEditing = () => {
    resetFieldsFromUser();
    setProfileSuccessMsg('');
    setProfileErrorMsg('');
    setEditing(true);
    personalInfoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cancelEditing = () => {
    resetFieldsFromUser();
    setProfileErrorMsg('');
    setEditing(false);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileErrorMsg('');
    setProfileSuccessMsg('');

    if (!firstName.trim() || !lastName.trim()) {
      setProfileErrorMsg('First and last name are required.');
      return;
    }
    if (phone.trim() && !PHONE_PATTERN.test(phone.trim())) {
      setProfileErrorMsg('Enter a valid phone number.');
      return;
    }

    setSaving(true);
    try {
      await api.updateMe({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        phone: phone.trim(),
        avatar_url: avatarUrl.trim() || null,
      });
      await refreshUser();
      setProfileSuccessMsg('Your profile has been updated.');
      showToast('Profile updated successfully');
      setEditing(false);
    } catch (err: any) {
      setProfileErrorMsg(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  // --- Security: change password ---
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccessMsg('');
    setPasswordErrorMsg('');

    if (newPassword !== confirmNewPassword) {
      setPasswordErrorMsg('New passwords do not match.');
      return;
    }

    setChangingPassword(true);
    try {
      await api.changePassword(oldPassword, newPassword);
      setPasswordSuccessMsg('Your password has been updated.');
      showToast('Password updated successfully');
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err: any) {
      setPasswordErrorMsg(extractErrorMessage(err));
    } finally {
      setChangingPassword(false);
    }
  };

  // --- Account management: sign out & delete ---
  const handleSignOut = () => {
    logout();
    router.push('/login');
  };

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleteErrorMsg, setDeleteErrorMsg] = useState('');

  const closeDeleteModal = () => {
    setDeleteModalOpen(false);
    setDeletePassword('');
    setDeleteErrorMsg('');
  };

  const handleDeleteAccount = async () => {
    setDeleteErrorMsg('');
    if (!deletePassword) {
      setDeleteErrorMsg('Enter your password to confirm.');
      return;
    }
    setDeleting(true);
    try {
      await api.deleteAccount(deletePassword);
      logout();
      router.push('/login');
    } catch (err: any) {
      setDeleteErrorMsg(extractErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const userInitials = (user?.full_name || user?.email || 'U')
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .join('')
    .substring(0, 2)
    .toUpperCase();

  const branchCount = gymProfile?.branches?.length ?? 0;

  return (
    <div className={styles.page}>
      <GymOwnerPageHeader
        title="Profile & Account"
        subtitle="Manage your personal information, account security and preferences."
      />

      {/* Owner profile summary */}
      <Card className={styles.summaryCard}>
        <div className={styles.summaryRow}>
          {user?.avatar_url ? (
            <div className={styles.summaryAvatar}>
              <img
                src={user.avatar_url}
                alt="Profile avatar"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          ) : (
            <InitialsAvatar name={user?.full_name || user?.email || 'Owner'} color="#0F766E" size={64} />
          )}

          <div className={styles.summaryInfo}>
            <div className={styles.summaryNameRow}>
              <h2 className={styles.summaryName}>{user?.full_name || 'Gym Owner'}</h2>
              <Badge variant="emerald" size="sm">Gym Owner</Badge>
            </div>
            <div className={styles.summaryEmail}>{user?.email}</div>
            <div className={styles.summaryGym}>
              <Building2 size={14} />
              <span>{gymProfileLoading ? 'Loading gym…' : gymProfile?.name || 'No gym linked yet'}</span>
            </div>
          </div>

          <Button variant="secondary" onClick={startEditing} className={styles.editProfileBtn}>
            <Pencil size={16} />
            Edit Profile
          </Button>
        </div>
      </Card>

      {/* Personal Information */}
      <div ref={personalInfoRef}>
        <Card className={styles.card}>
          <div className={styles.cardHeaderRow}>
            <div className={styles.cardHeader}>
              <div className={styles.cardIcon}>
                <UserCircle size={18} />
              </div>
              <div>
                <h3 className={styles.cardTitle}>Personal Information</h3>
                <p className={styles.cardSubtitle}>Your name, contact details and profile photo.</p>
              </div>
            </div>
            {!editing && (
              <Button variant="ghost" size="sm" onClick={startEditing}>
                <Pencil size={14} />
                Edit
              </Button>
            )}
          </div>

          {profileSuccessMsg && (
            <div className={`${styles.banner} ${styles.bannerSuccess}`}>
              <CheckCircle2 size={16} />
              <span>{profileSuccessMsg}</span>
            </div>
          )}
          {profileErrorMsg && (
            <div className={`${styles.banner} ${styles.bannerError}`}>
              <AlertCircle size={16} />
              <span>{profileErrorMsg}</span>
            </div>
          )}

          {editing ? (
            <form onSubmit={handleSaveProfile}>
              <div className={styles.cardBody}>
                <div className={styles.avatarRow}>
                  <div className={styles.avatarPreview}>
                    {avatarUrl ? (
                      <img
                        src={avatarUrl}
                        alt="Avatar preview"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      userInitials
                    )}
                  </div>
                  <div className={`${uiStyles.inputGroup} ${uiStyles.inputGroupFlex} ${styles.inputGroupReset}`}>
                    <label className={uiStyles.label} htmlFor="avatarUrl">Profile Photo URL</label>
                    <input
                      id="avatarUrl"
                      type="url"
                      className={uiStyles.input}
                      placeholder="https://example.com/avatar.jpg"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                    />
                  </div>
                </div>

                <div className={styles.fieldRow}>
                  <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
                    <label className={uiStyles.label} htmlFor="firstName">First Name</label>
                    <input
                      id="firstName"
                      type="text"
                      className={uiStyles.input}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      autoComplete="given-name"
                    />
                  </div>
                  <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
                    <label className={uiStyles.label} htmlFor="lastName">Last Name</label>
                    <input
                      id="lastName"
                      type="text"
                      className={uiStyles.input}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
                      autoComplete="family-name"
                    />
                  </div>
                </div>

                <div className={styles.fieldRow}>
                  <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
                    <label className={uiStyles.label}>Email Address</label>
                    <div className={styles.readOnlyValue}>
                      <span className={styles.readOnlyEmail}>{user?.email || '—'}</span>
                      <span className={styles.readOnlyBadge}>Primary / Locked</span>
                    </div>
                  </div>
                  <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
                    <label className={uiStyles.label} htmlFor="phone">Phone Number</label>
                    <input
                      id="phone"
                      type="tel"
                      className={uiStyles.input}
                      placeholder="+1 555 123 4567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                    />
                  </div>
                </div>
              </div>

              <div className={styles.cardFooter}>
                <Button type="button" variant="ghost" onClick={cancelEditing} disabled={saving}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Changes'}
                </Button>
              </div>
            </form>
          ) : (
            <div className={styles.cardBody}>
              <div className={styles.fieldGrid}>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Full Name</span>
                  <span className={styles.fieldValue}>{user?.full_name || '—'}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Email</span>
                  <span className={styles.fieldValue}>{user?.email || '—'}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Phone</span>
                  <span className={styles.fieldValue}>{user?.phone || 'Not provided'}</span>
                </div>
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Profile Photo</span>
                  <span className={styles.fieldValue}>{user?.avatar_url ? 'Set' : 'Using initials'}</span>
                </div>
              </div>
            </div>
          )}
        </Card>
      </div>

      <div className={styles.twoColGrid}>
        {/* Gym Ownership */}
        <Card className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardIcon}>
              <Building2 size={18} />
            </div>
            <div>
              <h3 className={styles.cardTitle}>Gym Ownership</h3>
              <p className={styles.cardSubtitle}>The gym and branches associated with your account.</p>
            </div>
          </div>

          <div className={styles.cardBody}>
            <div className={styles.fieldGrid}>
              <div className={styles.field}>
                <span className={styles.fieldLabel}>Gym</span>
                <span className={styles.fieldValue}>
                  {gymProfileLoading ? 'Loading…' : gymProfile?.name || 'No gym linked yet'}
                </span>
              </div>
              <div className={styles.field}>
                <span className={styles.fieldLabel}>Your Role</span>
                <span className={styles.fieldValue}>Owner</span>
              </div>
              {gymProfile && (
                <div className={styles.field}>
                  <span className={styles.fieldLabel}>Branches</span>
                  <span className={styles.fieldValue}>{branchCount}</span>
                </div>
              )}
            </div>
          </div>

          <div className={styles.cardFooter}>
            <Link href="/gym-owner/gym-settings" className={styles.linkButton}>
              Manage Gym Settings
              <ArrowRight size={14} />
            </Link>
          </div>
        </Card>

        {/* Security & Sign-in */}
        <form onSubmit={handlePasswordSubmit}>
          <Card className={styles.card}>
            <div className={styles.cardHeader}>
              <div className={styles.cardIcon}>
                <KeyRound size={18} />
              </div>
              <div>
                <h3 className={styles.cardTitle}>Security & Sign-in</h3>
                <p className={styles.cardSubtitle}>Keep your account secure with a strong password.</p>
              </div>
            </div>

            {passwordSuccessMsg && (
              <div className={`${styles.banner} ${styles.bannerSuccess}`}>
                <CheckCircle2 size={16} />
                <span>{passwordSuccessMsg}</span>
              </div>
            )}
            {passwordErrorMsg && (
              <div className={`${styles.banner} ${styles.bannerError}`}>
                <AlertCircle size={16} />
                <span>{passwordErrorMsg}</span>
              </div>
            )}

            <div className={styles.cardBody}>
              <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
                <label className={uiStyles.label} htmlFor="oldPassword">Current Password</label>
                <input
                  id="oldPassword"
                  type="password"
                  className={uiStyles.input}
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
              </div>
              <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
                <label className={uiStyles.label} htmlFor="newPassword">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  className={uiStyles.input}
                  placeholder="At least 8 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
              <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
                <label className={uiStyles.label} htmlFor="confirmNewPassword">Confirm New Password</label>
                <input
                  id="confirmNewPassword"
                  type="password"
                  className={uiStyles.input}
                  placeholder="Re-enter your new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
              </div>
            </div>

            <div className={styles.cardFooter}>
              <Button type="submit" variant="primary" disabled={changingPassword}>
                {changingPassword ? 'Updating…' : 'Update Password'}
              </Button>
            </div>
          </Card>
        </form>
      </div>

      {/* Preferences */}
      <Card className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardIcon}>
            <Globe size={18} />
          </div>
          <div>
            <h3 className={styles.cardTitle}>Preferences</h3>
            <p className={styles.cardSubtitle}>Notification, timezone and date-format settings.</p>
          </div>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.prefRow}>
            <div className={styles.prefInfo}>
              <Globe size={16} className={styles.prefIcon} />
              <div>
                <div className={styles.prefLabel}>Timezone</div>
                <div className={styles.prefHint}>Automatically detected from your device.</div>
              </div>
            </div>
            <div className={styles.prefValue}>{user?.profile?.timezone || 'Not detected yet'}</div>
          </div>

          <div className={styles.prefDivider} />

          <div className={styles.prefRow}>
            <div className={styles.prefInfo}>
              <Bell size={16} className={styles.prefIcon} />
              <div>
                <div className={styles.prefLabel}>Email Notifications</div>
                <div className={styles.prefHint}>Membership and billing alerts by email.</div>
              </div>
            </div>
            <div className={styles.prefControl}>
              <Badge variant="slate" size="sm">Coming soon</Badge>
              <label className={styles.toggleSwitch}>
                <input type="checkbox" disabled />
                <span className={styles.toggleTrack} />
              </label>
            </div>
          </div>

          <div className={styles.prefRow}>
            <div className={styles.prefInfo}>
              <Bell size={16} className={styles.prefIcon} />
              <div>
                <div className={styles.prefLabel}>Push Notifications</div>
                <div className={styles.prefHint}>Real-time alerts on this device.</div>
              </div>
            </div>
            <div className={styles.prefControl}>
              <Badge variant="slate" size="sm">Coming soon</Badge>
              <label className={styles.toggleSwitch}>
                <input type="checkbox" disabled />
                <span className={styles.toggleTrack} />
              </label>
            </div>
          </div>

          <div className={styles.prefDivider} />

          <div className={styles.prefRow}>
            <div className={styles.prefInfo}>
              <CalendarClock size={16} className={styles.prefIcon} />
              <div>
                <div className={styles.prefLabel}>Date Format</div>
                <div className={styles.prefHint}>How dates are displayed across FitLog Pro.</div>
              </div>
            </div>
            <div className={styles.prefControl}>
              <Badge variant="slate" size="sm">Coming soon</Badge>
              <select className={uiStyles.select} disabled style={{ width: 160 }}>
                <option>DD/MM/YYYY</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Account Management */}
      <Card className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardIcon}>
            <LogOut size={18} />
          </div>
          <div>
            <h3 className={styles.cardTitle}>Account Management</h3>
            <p className={styles.cardSubtitle}>Sign out of this device or manage your account.</p>
          </div>
        </div>

        <div className={styles.cardBody}>
          <div className={styles.accountRow}>
            <div>
              <div className={styles.prefLabel}>Sign Out</div>
              <div className={styles.prefHint}>Sign out of FitLog Pro on this device.</div>
            </div>
            <Button type="button" variant="secondary" onClick={handleSignOut}>
              <LogOut size={16} />
              Sign Out
            </Button>
          </div>

          <div className={styles.dangerZone}>
            <div className={styles.dangerZoneHeader}>
              <AlertTriangle size={16} />
              <span>Danger Zone</span>
            </div>
            <p className={styles.dangerZoneText}>
              Deleting your account permanently removes your profile and data. If your gym still has
              members or trainers relying on it, you&apos;ll need to transfer or close it first.
            </p>
            <Button type="button" variant="danger" onClick={() => setDeleteModalOpen(true)}>
              <Trash2 size={16} />
              Delete Account
            </Button>
          </div>
        </div>
      </Card>

      <Modal isOpen={deleteModalOpen} onClose={closeDeleteModal} title="Delete Account" size="sm">
        <p className={styles.modalWarning}>
          This action is permanent and cannot be undone. Enter your password to confirm you want to
          permanently delete your FitLog Pro account.
        </p>

        {deleteErrorMsg && (
          <div className={`${styles.banner} ${styles.bannerError}`}>
            <AlertCircle size={16} />
            <span>{deleteErrorMsg}</span>
          </div>
        )}

        <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
          <label className={uiStyles.label} htmlFor="deletePassword">Confirm Password</label>
          <input
            id="deletePassword"
            type="password"
            className={uiStyles.input}
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            autoComplete="current-password"
          />
        </div>

        <div className={styles.modalActions}>
          <Button type="button" variant="ghost" onClick={closeDeleteModal} disabled={deleting}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={handleDeleteAccount} disabled={deleting}>
            {deleting ? 'Deleting…' : 'Permanently Delete'}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
