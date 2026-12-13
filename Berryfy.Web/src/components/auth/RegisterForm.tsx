'use client';

import { useState, useTransition } from 'react';
import { registerAction } from '../../lib/actions/auth-actions';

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

interface RegisterFormProps {
  redirectTo?: string;
}

const baseInputClass =
  'block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:outline-none focus:ring-2 disabled:bg-slate-100';
const defaultBorderClass = 'border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25';
const validBorderClass = 'border-emerald-500 focus:border-emerald-500 focus:ring-emerald-500/25';
const invalidBorderClass = 'border-red-500 focus:border-red-500 focus:ring-red-500/25';

export default function RegisterForm({ redirectTo }: RegisterFormProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  const allRulesPassed = rules.every((r) => r.test(password));
  const passwordsMatch = password === confirmPassword && confirmPassword !== '';

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!allRulesPassed) {
      setError('Password does not meet all requirements.');
      return;
    }
    if (!passwordsMatch) {
      setError('Passwords do not match.');
      return;
    }

    setError('');
    const formData = new FormData(e.currentTarget);

    const email = (formData.get('email') as string) || '';

    startTransition(async () => {
      const result = await registerAction(formData);
      if (result?.success) {
        let url = '/auth/confirm-email?email=' + encodeURIComponent(email);
        if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
          url += '&redirectTo=' + encodeURIComponent(redirectTo);
        }
        window.location.href = url;
        return;
      }

      setError(result?.error || 'Registration failed. Please try again.');
    });
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          <i className="bi bi-person-plus mr-2 text-berryfy-primary"></i>
          Create Account
        </h2>
        <p className="mt-2 text-sm text-slate-500">Join Berryfy and start shopping today!</p>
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

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="firstName" className="mb-1.5 block text-sm font-medium text-slate-700">
              <i className="bi bi-person mr-1.5"></i>
              First Name
            </label>
            <input
              type="text"
              className={`${baseInputClass} ${defaultBorderClass}`}
              id="firstName"
              name="firstName"
              placeholder="Enter your first name"
              required
            />
          </div>
          <div>
            <label htmlFor="lastName" className="mb-1.5 block text-sm font-medium text-slate-700">
              <i className="bi bi-person mr-1.5"></i>
              Last Name
            </label>
            <input
              type="text"
              className={`${baseInputClass} ${defaultBorderClass}`}
              id="lastName"
              name="lastName"
              placeholder="Enter your last name"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="userName" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-at mr-1.5"></i>
            Username
          </label>
          <input
            type="text"
            className={`${baseInputClass} ${defaultBorderClass}`}
            id="userName"
            name="userName"
            placeholder="Choose a username"
            required
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-envelope mr-1.5"></i>
            Email Address
          </label>
          <input
            type="email"
            className={`${baseInputClass} ${defaultBorderClass}`}
            id="email"
            name="email"
            placeholder="Enter your email"
            required
          />
        </div>

        {/* Password with live validation */}
        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-lock mr-1.5"></i>
            Password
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
            id="password"
            name="password"
            placeholder="Create a password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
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
            Confirm Password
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
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          {confirmPassword !== '' && !passwordsMatch && (
            <div className="mt-1 text-xs text-red-600">Passwords do not match.</div>
          )}
          {confirmPassword !== '' && passwordsMatch && (
            <div className="mt-1 text-xs text-emerald-600">Passwords match!</div>
          )}
        </div>

        <div className="flex items-start gap-2.5">
          <input
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
            id="agreeTerms"
            required
          />
          <label className="text-sm text-slate-700" htmlFor="agreeTerms">
            I agree to the{' '}
            <a href="/terms" className="font-medium text-berryfy-primary hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="/privacy" className="font-medium text-berryfy-primary hover:underline">
              Privacy Policy
            </a>
          </label>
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
              Creating account…
            </>
          ) : (
            <>
              <i className="bi bi-person-plus mr-2"></i>
              Create Account
            </>
          )}
        </button>

        <div className="pt-1 text-center text-sm text-slate-600">
          <p className="mb-0">
            Already have an account?{' '}
            <a
              href={`/auth/login${redirectTo && redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`}
              className="font-medium text-berryfy-primary hover:underline"
            >
              Sign in here
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
