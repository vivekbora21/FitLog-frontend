'use client';

import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Circle, KeyRound } from 'lucide-react';
import { api } from '@/lib/api';
import {
  extractErrorMessage,
  getPasswordStrength,
  validateConfirmPassword,
  validateSignupPassword,
} from '@/lib/validation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import uiStyles from '@/components/ui/ui.module.css';
import authStyles from '@/app/auth.module.css';
import styles from '@/app/(app)/settings/settings.module.css';

interface ChangePasswordCardProps {
  title?: string;
  subtitle?: string;
  showStrengthMeter?: boolean;
  onSuccess?: () => void;
}

export function ChangePasswordCard({
  title = 'Change Password',
  subtitle = 'Ensure your account is protected with a secure password.',
  showStrengthMeter = false,
  onSuccess,
}: ChangePasswordCardProps) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordSuccessMsg, setPasswordSuccessMsg] = useState('');
  const [passwordErrorMsg, setPasswordErrorMsg] = useState('');

  const strength = useMemo(() => getPasswordStrength(newPassword), [newPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSuccessMsg('');
    setPasswordErrorMsg('');

    const strengthErr = validateSignupPassword(newPassword);
    if (strengthErr) {
      setPasswordErrorMsg(strengthErr);
      return;
    }

    const matchErr = validateConfirmPassword(newPassword, confirmNewPassword);
    if (matchErr) {
      setPasswordErrorMsg(matchErr);
      return;
    }

    setChangingPassword(true);
    try {
      await api.changePassword(oldPassword, newPassword);
      setPasswordSuccessMsg('Your password has been updated.');
      setOldPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
      onSuccess?.();
    } catch (err: unknown) {
      setPasswordErrorMsg(extractErrorMessage(err));
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <Card className={styles.card}>
        <div className={styles.cardHeader}>
          <div className={styles.cardIcon}>
            <KeyRound size={18} />
          </div>
          <div>
            <h3 className={styles.cardTitle}>{title}</h3>
            <p className={styles.cardSubtitle}>{subtitle}</p>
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
            <label className={uiStyles.label} htmlFor="oldPassword">
              Current Password
            </label>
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
            <label className={uiStyles.label} htmlFor="newPassword">
              New Password
            </label>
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
            {showStrengthMeter && newPassword.length > 0 && (
              <div className={authStyles.strengthSection}>
                <div className={authStyles.strengthHeader}>
                  <span className={authStyles.strengthLabel}>Password Strength</span>
                  <span className={authStyles.strengthValue} style={{ color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
                <div className={authStyles.strengthBarBackground}>
                  <div
                    className={authStyles.strengthBarFill}
                    style={{
                      width: `${(strength.score / 4) * 100}%`,
                      backgroundColor: strength.color,
                    }}
                  />
                </div>
                <ul className={authStyles.reqList}>
                  <li className={`${authStyles.reqItem} ${strength.checks.minLength ? authStyles.reqItemValid : ''}`}>
                    {strength.checks.minLength ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span>At least 8 characters</span>
                  </li>
                  <li className={`${authStyles.reqItem} ${strength.checks.hasLetter ? authStyles.reqItemValid : ''}`}>
                    {strength.checks.hasLetter ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span>Contains letters</span>
                  </li>
                  <li
                    className={`${authStyles.reqItem} ${
                      strength.checks.hasNumber || strength.checks.hasSpecial ? authStyles.reqItemValid : ''
                    }`}
                  >
                    {strength.checks.hasNumber || strength.checks.hasSpecial ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <Circle size={12} />
                    )}
                    <span>Numbers or symbols</span>
                  </li>
                  <li
                    className={`${authStyles.reqItem} ${
                      newPassword && confirmNewPassword && newPassword === confirmNewPassword
                        ? authStyles.reqItemValid
                        : ''
                    }`}
                  >
                    {newPassword && confirmNewPassword && newPassword === confirmNewPassword ? (
                      <CheckCircle2 size={12} />
                    ) : (
                      <Circle size={12} />
                    )}
                    <span>Passwords match</span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className={`${uiStyles.inputGroup} ${styles.inputGroupReset}`}>
            <label className={uiStyles.label} htmlFor="confirmNewPassword">
              Confirm New Password
            </label>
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
  );
}
