'use client';

import { useState } from 'react';
import { loginFormSubmitAction } from '../../lib/actions/auth-actions';

interface LoginFormProps {
  redirectTo?: string;
}

const SUPER_ADMIN_EMAIL = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || 'abdulhamidshahade@berryfy.org';
const SUPER_ADMIN_PASSWORD = process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD || 'lkjflajljlka@32lkjA32';
const SHOW_DEMO_HELPERS = process.env.NEXT_PUBLIC_SHOW_DEMO_LOGIN !== 'false';

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100';

export default function LoginForm({ redirectTo = '/' }: LoginFormProps) {
  const [mode, setMode] = useState<'user' | 'superAdmin'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const selectUser = () => {
    setMode('user');
    setEmail('');
    setPassword('');
  };

  const selectSuperAdmin = () => {
    setMode('superAdmin');
    setEmail(SUPER_ADMIN_EMAIL);
    setPassword(SUPER_ADMIN_PASSWORD);
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          <i className="bi bi-person-circle mr-2 text-berryfy-primary"></i>
          Sign In
        </h2>
        <p className="mt-2 text-sm text-slate-500">Welcome back! Please sign in to your account.</p>
      </div>

      {SHOW_DEMO_HELPERS && (
        <div className="mb-6">
          <label className="mb-2 block text-center text-xs font-medium text-slate-500">
            Sign in as
          </label>
          <div className="grid grid-cols-2 overflow-hidden rounded-lg border border-berryfy-primary" role="group" aria-label="Account type">
            <button
              type="button"
              className={`inline-flex items-center justify-center px-3 py-2 text-sm font-medium transition ${
                mode === 'user'
                  ? 'bg-berryfy-primary text-white'
                  : 'bg-white text-berryfy-primary hover:bg-berryfy-primary/10'
              }`}
              onClick={selectUser}
            >
              <i className="bi bi-person mr-1.5"></i>
              User
            </button>
            <button
              type="button"
              className={`inline-flex items-center justify-center border-l border-berryfy-primary px-3 py-2 text-sm font-medium transition ${
                mode === 'superAdmin'
                  ? 'bg-berryfy-primary text-white'
                  : 'bg-white text-berryfy-primary hover:bg-berryfy-primary/10'
              }`}
              onClick={selectSuperAdmin}
            >
              <i className="bi bi-shield-lock mr-1.5"></i>
              Super Admin
            </button>
          </div>
          {mode === 'superAdmin' && (
            <p className="mt-2 mb-0 text-center text-xs text-slate-500">
              Credentials are filled in for you—press <strong>Sign In</strong> to continue.
            </p>
          )}
        </div>
      )}

      <form action={loginFormSubmitAction} className="space-y-4">
        <input type="hidden" name="redirectTo" value={redirectTo || '/'} />

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-envelope mr-1.5"></i>
            Email Address
          </label>
          <input
            type="email"
            className={inputClass}
            id="email"
            name="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-lock mr-1.5"></i>
            Password
          </label>
          <input
            type="password"
            className={inputClass}
            id="password"
            name="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700" htmlFor="rememberMe">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
              id="rememberMe"
              name="rememberMe"
            />
            Remember me
          </label>
          <div>
            <a href="/auth/forgot-password" className="text-sm font-medium text-berryfy-primary hover:underline">
              Forgot Password?
            </a>
          </div>
        </div>

        <button
          type="submit"
          className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50"
        >
          <i className="bi bi-box-arrow-in-right mr-2"></i>
          Sign In
        </button>

        <div className="pt-1 text-center text-sm text-slate-600">
          <p className="mb-0">
            Don&apos;t have an account?{' '}
            <a
              href={`/auth/register${redirectTo && redirectTo !== '/' ? `?redirectTo=${encodeURIComponent(redirectTo)}` : ''}`}
              className="font-medium text-berryfy-primary hover:underline"
            >
              Sign up here
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
