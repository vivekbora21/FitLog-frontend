'use client';

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  KeyRound,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  RefreshCw,
} from 'lucide-react';
import { api } from '@/lib/api';
import { GuestGuard } from '@/components/GuestGuard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  validateEmail,
  validateSignupPassword,
  validateConfirmPassword,
  getPasswordStrength,
  parseBackendError,
} from '@/lib/validation';
import styles from '@/app/auth.module.css';

function ForgotPasswordInner() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [done, setDone] = useState(false);

  const passwordStrength = getPasswordStrength(password);
  const passwordsMatch = Boolean(confirmPassword && password === confirmPassword);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    setInfoMessage(null);

    const emailErr = validateEmail(email);
    if (emailErr) {
      setFieldErrors({ email: emailErr });
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      await api.requestPasswordReset(email.trim().toLowerCase());
      setInfoMessage(`If an account exists for ${email.trim()}, a 6-digit reset code has been sent to it.`);
      setStep('reset');
    } catch (err: any) {
      const { generalMessage } = parseBackendError(err);
      setGeneralError(generalMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    setGeneralError(null);
    setResending(true);
    try {
      await api.requestPasswordReset(email.trim().toLowerCase());
      setInfoMessage('A new code has been sent if that email has an account.');
    } catch (err: any) {
      const { generalMessage } = parseBackendError(err);
      setGeneralError(generalMessage);
    } finally {
      setResending(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError(null);
    setInfoMessage(null);

    const errors: Record<string, string> = {};
    if (!/^\d{6}$/.test(code.trim())) {
      errors.code = 'Enter the 6-digit code sent to your email.';
    }
    const passwordErr = validateSignupPassword(password);
    if (passwordErr) errors.password = passwordErr;
    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) errors.confirmPassword = confirmErr;

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});

    setSubmitting(true);
    try {
      await api.confirmPasswordReset(email.trim().toLowerCase(), code.trim(), password);
      setDone(true);
    } catch (err: any) {
      const { generalMessage, fieldErrors: serverFieldErrors } = parseBackendError(err);
      setGeneralError(generalMessage);
      if (Object.keys(serverFieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...serverFieldErrors }));
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <Card elevated className={styles.card}>
        <h1 className={styles.title}>Password updated</h1>
        <p className={styles.subtitle}>
          Your password has been changed successfully. You can now log in with your new password.
        </p>
        <Button variant="primary" className={styles.submitBtn} onClick={() => router.replace('/login')}>
          <span>Back to Log In</span>
          <ArrowRight size={16} />
        </Button>
      </Card>
    );
  }

  return (
    <Card elevated className={styles.card}>
      <div className={styles.stepRow}>
        <div className={`${styles.stepPill} ${step === 'email' ? styles.stepPillActive : styles.stepPillDone}`}>
          1. Verify Email
        </div>
        <div className={`${styles.stepPill} ${step === 'reset' ? styles.stepPillActive : ''}`}>
          2. New Password
        </div>
      </div>

      <h1 className={styles.title}>{step === 'email' ? 'Reset your password' : 'Create new password'}</h1>
      <p className={styles.subtitle}>
        {step === 'email'
          ? "Enter your account email and we'll send you a 6-digit reset code."
          : `Enter the code sent to ${email.trim()} and choose a new password.`}
      </p>

      {generalError && (
        <div className={styles.errorBanner} role="alert">
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <span>{generalError}</span>
        </div>
      )}

      {infoMessage && !generalError && (
        <div className={styles.successBanner} role="status">
          <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
          <span>{infoMessage}</span>
        </div>
      )}

      {step === 'email' ? (
        <form onSubmit={handleSendCode} noValidate>
          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="email">
              <span>Email</span>
            </label>
            <input
              id="email"
              type="email"
              className={`${styles.input} ${fieldErrors.email ? styles.inputError : ''}`}
              placeholder="you@example.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                if (generalError) setGeneralError(null);
              }}
              autoComplete="email"
              autoFocus
            />
            {fieldErrors.email && (
              <div className={styles.fieldError}>
                <AlertCircle size={13} style={{ flexShrink: 0 }} />
                <span>{fieldErrors.email}</span>
              </div>
            )}
          </div>

          <Button type="submit" variant="primary" disabled={submitting} className={styles.submitBtn}>
            <span>{submitting ? 'Sending...' : 'Send Reset Code'}</span>
            {!submitting && <ArrowRight size={16} />}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} noValidate>
          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="code">
              <span>6-Digit Code</span>
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              className={`${styles.input} ${styles.codeInput} ${fieldErrors.code ? styles.inputError : ''}`}
              placeholder="123456"
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                if (fieldErrors.code) setFieldErrors((prev) => ({ ...prev, code: '' }));
                if (generalError) setGeneralError(null);
              }}
              autoComplete="one-time-code"
              autoFocus
            />
            {fieldErrors.code && (
              <div className={styles.fieldError}>
                <AlertCircle size={13} style={{ flexShrink: 0 }} />
                <span>{fieldErrors.code}</span>
              </div>
            )}
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="password">
              <span>New Password</span>
            </label>
            <div className={styles.passwordWrapper}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                className={`${styles.passwordInput} ${fieldErrors.password ? styles.inputError : ''}`}
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
                  if (generalError) setGeneralError(null);
                }}
                autoComplete="new-password"
              />
              <button
                type="button"
                className={styles.passwordToggle}
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                tabIndex={-1}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {fieldErrors.password && (
              <div className={styles.fieldError}>
                <AlertCircle size={13} style={{ flexShrink: 0 }} />
                <span>{fieldErrors.password}</span>
              </div>
            )}

            {password.length > 0 && (
              <div className={styles.strengthSection}>
                <div className={styles.strengthHeader}>
                  <span className={styles.strengthLabel}>Password Strength</span>
                  <span className={styles.strengthValue} style={{ color: passwordStrength.color }}>
                    {passwordStrength.label}
                  </span>
                </div>
                <div className={styles.strengthBarBackground}>
                  <div
                    className={styles.strengthBarFill}
                    style={{
                      width: `${(passwordStrength.score / 4) * 100}%`,
                      backgroundColor: passwordStrength.color,
                    }}
                  />
                </div>
                <ul className={styles.reqList}>
                  <li className={`${styles.reqItem} ${passwordStrength.checks.minLength ? styles.reqItemValid : ''}`}>
                    {passwordStrength.checks.minLength ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span>At least 8 characters</span>
                  </li>
                  <li className={`${styles.reqItem} ${passwordStrength.checks.hasLetter ? styles.reqItemValid : ''}`}>
                    {passwordStrength.checks.hasLetter ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span>Contains letters</span>
                  </li>
                  <li className={`${styles.reqItem} ${passwordStrength.checks.hasNumber || passwordStrength.checks.hasSpecial ? styles.reqItemValid : ''}`}>
                    {passwordStrength.checks.hasNumber || passwordStrength.checks.hasSpecial ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span>Numbers or symbols</span>
                  </li>
                  <li className={`${styles.reqItem} ${passwordsMatch ? styles.reqItemValid : ''}`}>
                    {passwordsMatch ? <CheckCircle2 size={12} /> : <Circle size={12} />}
                    <span>Passwords match</span>
                  </li>
                </ul>
              </div>
            )}
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label} htmlFor="confirmPassword">
              <span>Confirm New Password</span>
            </label>
            <div className={styles.passwordWrapper}>
              <input
                id="confirmPassword"
                type={showPassword ? 'text' : 'password'}
                className={`${styles.passwordInput} ${fieldErrors.confirmPassword ? styles.inputError : ''}`}
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (fieldErrors.confirmPassword) setFieldErrors((prev) => ({ ...prev, confirmPassword: '' }));
                  if (generalError) setGeneralError(null);
                }}
                autoComplete="new-password"
              />
            </div>
            {fieldErrors.confirmPassword && (
              <div className={styles.fieldError}>
                <AlertCircle size={13} style={{ flexShrink: 0 }} />
                <span>{fieldErrors.confirmPassword}</span>
              </div>
            )}
          </div>

          <Button type="submit" variant="primary" disabled={submitting} className={styles.submitBtn}>
            <span>{submitting ? 'Updating...' : 'Update Password'}</span>
            {!submitting && <ArrowRight size={16} />}
          </Button>

          <div className={styles.resendRow}>
            <button type="button" className={styles.resendBtn} onClick={handleResend} disabled={resending}>
              <RefreshCw size={13} />
              <span>{resending ? 'Sending...' : 'Resend code'}</span>
            </button>
            <span className={styles.resendDot}>&bull;</span>
            <button
              type="button"
              className={styles.resendBtn}
              onClick={() => {
                setStep('email');
                setGeneralError(null);
                setInfoMessage(null);
              }}
            >
              Change email
            </button>
          </div>
        </form>
      )}

      <p className={styles.footer}>
        Remember your password?{' '}
        <button type="button" onClick={() => router.push('/login')} className={styles.footerLink}>
          Log In
        </button>
      </p>
    </Card>
  );
}

export default function ForgotPasswordPage() {
  const router = useRouter();

  return (
    <GuestGuard>
      <div className={styles.shell}>
        <div className={styles.container}>
          <button type="button" className={styles.backLink} onClick={() => router.push('/login')}>
            <ArrowLeft size={14} />
            <span>Back to Log In</span>
          </button>

          <div className={styles.logo} onClick={() => router.push('/')} role="button" tabIndex={0}>
            <div className={styles.logoIcon}>
              <KeyRound size={22} color="#FFFFFF" strokeWidth={2.5} />
            </div>
            <span>FIT<span className={styles.logoMark}>LOG</span></span>
          </div>

          <Suspense fallback={null}>
            <ForgotPasswordInner />
          </Suspense>
        </div>
      </div>
    </GuestGuard>
  );
}
