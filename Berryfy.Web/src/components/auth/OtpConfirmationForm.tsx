'use client';

import { useRef, useState, useTransition, KeyboardEvent, ClipboardEvent } from 'react';
import {
  confirmEmailAction,
  resendConfirmationAction,
  verifyPasswordResetCodeAction,
  resendPasswordResetAction,
} from '../../lib/actions/auth-actions';

interface OtpConfirmationFormProps {
  email: string;
  redirectTo?: string;
  /** Defaults to signup email verification. */
  purpose?: 'emailConfirm' | 'passwordReset';
}

const CODE_LENGTH = 6;

export default function OtpConfirmationForm({
  email,
  redirectTo,
  purpose = 'emailConfirm',
}: OtpConfirmationFormProps) {
  const isPasswordReset = purpose === 'passwordReset';
  const [digits, setDigits] = useState<string[]>(Array(CODE_LENGTH).fill(''));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const [isPending, startTransition] = useTransition();
  const [isResending, startResendTransition] = useTransition();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const code = digits.join('');
  const isComplete = code.length === CODE_LENGTH && digits.every((d) => d !== '');

  function handleChange(index: number, value: string) {
    const cleaned = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);
    setError('');

    if (cleaned && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits];
        next[index] = '';
        setDigits(next);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, CODE_LENGTH);
    if (!pasted) return;
    const next = Array(CODE_LENGTH).fill('');
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setDigits(next);
    setError('');
    const focusIdx = Math.min(pasted.length, CODE_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isComplete) {
      setError('Please enter all 6 digits.');
      return;
    }
    setError('');

    const formData = new FormData();
    formData.set('email', email);
    formData.set('code', code);

    startTransition(async () => {
      if (isPasswordReset) {
        const result = await verifyPasswordResetCodeAction(formData);
        if (result.success && 'resetToken' in result) {
          setSuccess(true);
          setTimeout(() => {
            const url =
              '/auth/reset-password?email=' +
              encodeURIComponent(email) +
              '&token=' +
              encodeURIComponent(result.resetToken);
            window.location.href = url;
          }, 800);
        } else {
          setError(result.error || 'Invalid or expired code. Please try again.');
          setDigits(Array(CODE_LENGTH).fill(''));
          inputRefs.current[0]?.focus();
        }
        return;
      }

      const result = await confirmEmailAction(formData);
      if (result.success) {
        setSuccess(true);
        setTimeout(() => {
          let loginUrl = '/auth/login?message=' +
            encodeURIComponent('Email verified! You can now sign in.');
          if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
            loginUrl += '&redirectTo=' + encodeURIComponent(redirectTo);
          }
          window.location.href = loginUrl;
        }, 1500);
      } else {
        setError(result.error || 'Invalid or expired code. Please try again.');
        setDigits(Array(CODE_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      }
    });
  }

  function handleResend() {
    setError('');
    setResendMessage('');
    const formData = new FormData();
    formData.set('email', email);

    startResendTransition(async () => {
      const result = isPasswordReset
        ? await resendPasswordResetAction(formData)
        : await resendConfirmationAction(formData);
      if (result.success) {
        setResendMessage('A new code has been sent to your email.');
        setDigits(Array(CODE_LENGTH).fill(''));
        inputRefs.current[0]?.focus();
      } else {
        setError(result.error || 'Failed to resend code.');
      }
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
      <div className="mb-6 text-center">
        <div className="mb-3">
          <i
            className={
              isPasswordReset
                ? 'bi bi-shield-lock text-5xl text-berryfy-primary'
                : 'bi bi-envelope-check text-5xl text-berryfy-primary'
            }
          ></i>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">
          {isPasswordReset ? 'Enter your reset code' : 'Check your email'}
        </h2>
        <p className="mt-2 mb-1 text-sm text-slate-500">We sent a 6-digit code to</p>
        <p className="text-sm font-semibold text-slate-900">{email}</p>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800"
        >
          <i className="bi bi-exclamation-triangle mt-0.5 shrink-0"></i>
          <span>{error}</span>
        </div>
      )}

      {resendMessage && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
        >
          <i className="bi bi-check-circle mt-0.5 shrink-0"></i>
          <span>{resendMessage}</span>
        </div>
      )}

      {success && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800"
        >
          <i className="bi bi-check-circle-fill mt-0.5 shrink-0"></i>
          <span>{isPasswordReset ? 'Code verified! Redirecting…' : 'Email verified! Redirecting…'}</span>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-6 flex justify-center gap-2">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputRefs.current[i] = el; }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              onPaste={handlePaste}
              className={`h-14 w-12 rounded-lg border text-center text-2xl font-bold caret-transparent shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100 ${
                digit ? 'border-berryfy-primary text-slate-900' : 'border-slate-300 text-slate-900'
              }`}
              aria-label={`Digit ${i + 1}`}
              disabled={isPending || success}
              autoFocus={i === 0}
            />
          ))}
        </div>

        <button
          type="submit"
          className="btn-berryfy mb-4 inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50"
          disabled={!isComplete || isPending || success}
        >
          {isPending ? (
            <>
              <span
                className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                role="status"
                aria-hidden="true"
              />
              Verifying…
            </>
          ) : (
            <>
              <i className="bi bi-check-circle mr-2"></i>
              {isPasswordReset ? 'Verify code' : 'Verify Email'}
            </>
          )}
        </button>
      </form>

      <div className="text-center">
        <p className="mb-1 text-xs text-slate-500">Didn&apos;t receive the code?</p>
        <button
          type="button"
          className="text-sm font-medium text-berryfy-primary transition hover:underline disabled:opacity-50"
          onClick={handleResend}
          disabled={isResending || isPending}
        >
          {isResending ? 'Sending…' : 'Resend code'}
        </button>
      </div>

      <div className="mt-4 text-center">
        <a
          href={isPasswordReset ? '/auth/forgot-password' : '/auth/resend-confirmation'}
          className="text-xs text-slate-500 transition hover:text-slate-700 hover:underline"
        >
          Use a different email address
        </a>
      </div>
    </div>
  );
}
