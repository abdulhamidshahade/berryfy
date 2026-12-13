'use client';

import { useEffect, useRef, useState } from 'react';
import { User } from '../../types/user';
import { logoutAction } from '../../lib/actions/auth-actions';

interface UserMenuProps {
  user: User;
}

export default function UserMenu({ user }: UserMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const userRoles = user.roles || [];
  const isAdmin = userRoles.includes('Admin') || userRoles.includes('SuperAdmin');

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 rounded-lg border border-white/70 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/15"
      >
        <i className="bi bi-person-circle"></i>
        <span className="hidden md:inline">{user.userName}</span>
        <i className="bi bi-chevron-down text-xs opacity-80"></i>
      </button>

      {open && (
        <ul
          role="menu"
          className="absolute right-0 z-50 mt-2 min-w-56 list-none rounded-xl border border-slate-200 bg-white py-1.5 text-slate-800 shadow-xl ring-1 ring-slate-900/5"
        >
          <li className="px-4 py-2">
            <div className="truncate text-sm font-semibold text-slate-900">{user.userName}</div>
            <div className="truncate text-xs text-slate-500">{user.email}</div>
          </li>
          <li>
            <hr className="my-1 border-slate-200" />
          </li>

          <li>
            <a
              role="menuitem"
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-berryfy-primary"
            >
              <i className="bi bi-person mr-2.5 text-slate-400"></i>
              My Profile
            </a>
          </li>

          <li>
            <a
              role="menuitem"
              href="/orders"
              onClick={() => setOpen(false)}
              className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-berryfy-primary"
            >
              <i className="bi bi-box-seam mr-2.5 text-slate-400"></i>
              My Orders
            </a>
          </li>

          <li>
            <a
              role="menuitem"
              href="/wishlist"
              onClick={() => setOpen(false)}
              className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-berryfy-primary"
            >
              <i className="bi bi-heart mr-2.5 text-slate-400"></i>
              Wishlist
            </a>
          </li>

          {isAdmin && (
            <>
              <li>
                <hr className="my-1 border-slate-200" />
              </li>
              <li>
                <a
                  role="menuitem"
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-berryfy-primary"
                >
                  <i className="bi bi-gear mr-2.5 text-slate-400"></i>
                  Admin Panel
                </a>
              </li>
            </>
          )}

          <li>
            <hr className="my-1 border-slate-200" />
          </li>

          <li>
            <form action={logoutAction}>
              <button
                type="submit"
                role="menuitem"
                className="flex w-full items-center px-4 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
              >
                <i className="bi bi-box-arrow-right mr-2.5"></i>
                Sign Out
              </button>
            </form>
          </li>
        </ul>
      )}
    </div>
  );
}
