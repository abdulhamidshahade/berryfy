'use client';

import { useState, useTransition } from 'react';
import { updateProfileAction } from '../../lib/actions/auth-actions';
import { User } from '../../types/user';

interface EditProfileFormProps {
  user: User;
}

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100 disabled:text-slate-500';

export default function EditProfileForm({ user }: EditProfileFormProps) {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSuccess('');
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const result = await updateProfileAction(formData);
      if ('success' in result && result.success) {
        setSuccess('Profile updated successfully!');
      } else {
        setError((result as { error: string }).error || 'Failed to update profile');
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="firstName" className="mb-1.5 block text-sm font-semibold text-slate-700">
            First Name
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            className={inputClass}
            defaultValue={user.firstName || ''}
            required
          />
        </div>
        <div>
          <label htmlFor="lastName" className="mb-1.5 block text-sm font-semibold text-slate-700">
            Last Name
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            className={inputClass}
            defaultValue={user.lastName || ''}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="userName" className="mb-1.5 block text-sm font-semibold text-slate-700">
          Username
        </label>
        <input
          id="userName"
          name="userName"
          type="text"
          className={inputClass}
          defaultValue={user.userName || ''}
          required
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-semibold text-slate-700">Email Address</label>
        <input
          type="email"
          className={inputClass}
          value={user.email}
          disabled
          readOnly
        />
        <p className="mt-1 text-xs text-slate-500">Email cannot be changed here.</p>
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
              Saving...
            </>
          ) : (
            <>
              <i className="bi bi-check-lg mr-1.5"></i>
              Save Changes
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
