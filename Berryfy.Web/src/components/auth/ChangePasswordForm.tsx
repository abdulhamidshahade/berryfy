'use client';

import { useState, useTransition } from 'react';
import { changePasswordAction } from '../../lib/actions/auth-actions';

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100';

export default function ChangePasswordForm() {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    const form = e.currentTarget;
    const formData = new FormData(form);

    startTransition(async () => {
      const result = await changePasswordAction(formData);
      if ('success' in result && result.success) {
        setSuccess('Password changed successfully!');
        form.reset();
      } else {
        setError((result as { error: string }).error || 'Failed to change password');
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <i className="bi bi-exclamation-circle mt-0.5 shrink-0"></i>
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <i className="bi bi-check-circle mt-0.5 shrink-0"></i>
          <span>{success}</span>
        </div>
      )}

      <div>
        <label htmlFor="currentPassword" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Current Password
        </label>
        <input
          id="currentPassword"
          name="currentPassword"
          type="password"
          className={inputClass}
          required
          autoComplete="current-password"
        />
      </div>

      <div>
        <label htmlFor="newPassword" className="mb-1.5 block text-sm font-semibold text-slate-700">
          New Password
        </label>
        <input
          id="newPassword"
          name="newPassword"
          type="password"
          className={inputClass}
          required
          autoComplete="new-password"
          minLength={6}
        />
      </div>

      <div>
        <label htmlFor="confirmNewPassword" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Confirm New Password
        </label>
        <input
          id="confirmNewPassword"
          name="confirmNewPassword"
          type="password"
          className={inputClass}
          required
          autoComplete="new-password"
          minLength={6}
        />
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        <button
          type="submit"
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? (
            <>
              <span
                className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                role="status"
                aria-hidden="true"
              ></span>
              Changing...
            </>
          ) : (
            <>
              <i className="bi bi-key mr-1.5"></i>
              Change Password
            </>
          )}
        </button>
        <a
          href="/profile"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </a>
      </div>
    </form>
  );
}
