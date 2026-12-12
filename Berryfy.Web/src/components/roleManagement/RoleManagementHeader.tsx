import Link from 'next/link';
import { User } from '../../types/user';

interface RoleManagementHeaderProps {
  currentUser: User;
}

export default function RoleManagementHeader({ currentUser }: RoleManagementHeaderProps) {
  return (
    <div className="border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div>
            <nav aria-label="breadcrumb" className="mb-2">
              <ol className="flex list-none items-center gap-2 p-0 text-sm text-slate-500">
                <li>
                  <Link href="/admin" className="inline-flex items-center text-slate-500 transition hover:text-berryfy-primary">
                    <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                    </svg>
                    <span className="sr-only">Admin Dashboard</span>
                  </Link>
                </li>
                <li className="text-slate-300" aria-hidden="true">/</li>
                <li>
                  <Link href="/admin" className="text-slate-500 transition hover:text-berryfy-primary">
                    Admin
                  </Link>
                </li>
                <li className="text-slate-300" aria-hidden="true">/</li>
                <li className="font-medium text-slate-800" aria-current="page">
                  Role Management
                </li>
              </ol>
            </nav>
            <div>
              <h1 className="mb-1 text-2xl font-bold text-slate-900">
                Role Management
              </h1>
              <p className="mb-0 text-sm text-slate-500">
                Manage user roles and permissions across the Berryfy system
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="mb-0 text-sm font-medium text-slate-900">
                {currentUser.firstName} {currentUser.lastName}
              </p>
              <p className="mb-0 text-xs text-slate-500">
                {currentUser.roles.join(', ')}
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-berryfy-primary text-sm font-medium text-white">
              {currentUser.firstName?.[0]}{currentUser.lastName?.[0]}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-amber-200 bg-amber-50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 py-3">
            <div className="shrink-0">
              <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="mb-0 text-sm text-amber-900">
                <strong>Super Admin Access:</strong> You have full control over user roles and permissions.
                Please use these capabilities responsibly.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
