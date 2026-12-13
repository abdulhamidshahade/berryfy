'use client';

import { useState, useTransition } from 'react';
import { resetPasswordAction } from '../../lib/actions/auth-actions';

const rules = [
  {
    key: 'length',
    label: 'At least 6 characters',
    test: (v: string) => v.length >= 6,
  },
  {
    key: 'uppercase',
    label: 'One uppercase letter (A–Z)',
    test: (v: string) => /[A-Z]/.test(v),
  },
  {
    key: 'digit',
    label: 'One number (0–9)',
    test: (v: string) => /[0-9]/.test(v),
  },
  {
    key: 'special',
    label: 'One special character (!@#$…)',
    test: (v: string) => /[^A-Za-z0-9]/.test(v),
  },
];

interface ResetPasswordFormProps {
  email: string;
  token: string;
}

const baseInputClass =
  'block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:outline-none focus:ring-2 disabled:bg-slate-100';
const defaultBorderClass = 'border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25';
const validBorderClass = 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/25';
const invalidBorderClass = 'border-red-500 focus:border-red-500 focus:ring-red-500/25';

export default function ResetPasswordForm({ email, token }: ResetPasswordFormProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<string[]>([]);
  const [isPending, startTransition] = useTransition();

  const allRulesPassed = rules.every((r) => r.test(password));
  const passwordsMatch = password === confirmPassword && confirmPassword !== '';

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!allRulesPassed) {
      setError('Password does not meet all requirements.');
      setErrors([]);
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match.');
      setErrors([]);
      return;
    }

    setError('');
    setErrors([]);

    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await resetPasswordAction(formData);

      if (result.success) {
        window.location.href =
          '/auth/login?message=' +
          encodeURIComponent('Password has been reset successfully. Please sign in with your new password.');
      } else {
        if (result.errors && result.errors.length > 1) {
          setErrors(result.errors);
          setError('');
        } else {
          setError(result.error || 'Failed to reset password. Please try again.');
          setErrors([]);
        }
      }
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          <i className="bi bi-lock-fill mr-2 text-berryfy-primary"></i>
          Reset Password
        </h2>
        <p className="mt-2 text-sm text-slate-500">Enter your new password below.</p>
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

      {errors.length > 1 && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <div className="flex items-center font-semibold">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            Please fix the following:
          </div>
          <ul className="mt-1.5 mb-0 list-disc space-y-0.5 pl-6">
            {errors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="token" value={token} />

        {/* New password with live validation */}
        <div>
          <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-lock mr-1.5"></i>
            New Password
          </label>
          <input
            type="password"
            className={`${baseInputClass} ${
              password === ''
                ? defaultBorderClass
                : allRulesPassed
                ? validBorderClass
                : invalidBorderClass
            }`}
            id="newPassword"
            name="newPassword"
            placeholder="Enter your new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isPending}
          />

          {/* Checklist */}
          <ul className="mt-2 mb-0 list-none space-y-1 pl-1 text-xs">
            {rules.map((rule) => {
              const passed = rule.test(password);
              const touched = password !== '';
              return (
                <li key={rule.key} className="flex items-center gap-2">
                  {!touched ? (
                    <i className="bi bi-circle text-slate-400" />
                  ) : passed ? (
                    <i className="bi bi-check-circle-fill text-emerald-600" />
                  ) : (
                    <i className="bi bi-x-circle-fill text-red-600" />
                  )}
                  <span
                    className={
                      !touched
                        ? 'text-slate-500'
                        : passed
                        ? 'text-emerald-700'
                        : 'text-red-600'
                    }
                  >
                    {rule.label}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Confirm password */}
        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-lock-fill mr-1.5"></i>
            Confirm New Password
          </label>
          <input
            type="password"
            className={`${baseInputClass} ${
              confirmPassword === ''
                ? defaultBorderClass
                : passwordsMatch
                ? validBorderClass
                : invalidBorderClass
            }`}
            id="confirmPassword"
            name="confirmPassword"
            placeholder="Confirm your new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            disabled={isPending}
          />
          {confirmPassword !== '' && !passwordsMatch && (
            <div className="mt-1 text-xs text-red-600">Passwords do not match.</div>
          )}
          {confirmPassword !== '' && passwordsMatch && (
            <div className="mt-1 text-xs text-emerald-600">Passwords match!</div>
          )}
        </div>

        <button
          type="submit"
          className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50"
          disabled={isPending || !allRulesPassed || !passwordsMatch}
        >
          {isPending ? (
            <>
              <span
                className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                role="status"
                aria-hidden="true"
              />
              Resetting password…
            </>
          ) : (
            <>
              <i className="bi bi-check-circle mr-2"></i>
              Reset Password
            </>
          )}
        </button>

        <div className="pt-1 text-center text-sm text-slate-600">
          <p className="mb-0">
            Remember your password?{' '}
            <a href="/auth/login" className="font-medium text-berryfy-primary hover:underline">
              Sign in here
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
