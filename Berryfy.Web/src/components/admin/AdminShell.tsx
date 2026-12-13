'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dropdown } from '../ui/Dropdown';

interface AdminShellProps {
  userDisplayName: string;
  miniCart: React.ReactNode;
  children: React.ReactNode;
}

interface NavSection {
  title?: string;
  items: {
    href: string;
    label: string;
    icon: string;
    exact?: boolean;
  }[];
}

const navSections: NavSection[] = [
  {
    items: [{ href: '/admin', label: 'Dashboard', icon: 'bi-house', exact: true }],
  },
  {
    title: 'Catalog',
    items: [
      { href: '/admin/products', label: 'Products', icon: 'bi-box' },
      { href: '/admin/categories', label: 'Categories', icon: 'bi-tags' },
      { href: '/admin/inventory', label: 'Inventory', icon: 'bi-boxes' },
    ],
  },
  {
    title: 'Sales',
    items: [
      { href: '/admin/orders', label: 'Orders', icon: 'bi-receipt' },
      { href: '/admin/payments', label: 'Payments', icon: 'bi-credit-card' },
      { href: '/admin/coupons', label: 'Coupons', icon: 'bi-tag' },
      { href: '/admin/customers', label: 'Customers', icon: 'bi-people' },
    ],
  },
  {
    title: 'Analytics',
    items: [
      { href: '/admin/analytics', label: 'Analytics', icon: 'bi-graph-up' },
      { href: '/admin/reports', label: 'Reports', icon: 'bi-file-earmark-text' },
      { href: '/admin/Traffic', label: 'Traffic', icon: 'bi-hdd-network-fill' },
    ],
  },
  {
    title: 'System',
    items: [
      { href: '/admin/users', label: 'Users', icon: 'bi-person-gear' },
      { href: '/admin/role-management', label: 'Role Management', icon: 'bi-shield-lock' },
      { href: '/admin/settings', label: 'Settings', icon: 'bi-gear' },
    ],
  },
];

export default function AdminShell({ userDisplayName, miniCart, children }: AdminShellProps) {
  const pathname = usePathname();
  const [openedPath, setOpenedPath] = useState<string | null>(null);
  const mobileOpen = openedPath !== null && openedPath === pathname;

  const openMobile = () => setOpenedPath(pathname ?? '');
  const closeMobile = () => setOpenedPath(null);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenedPath(null);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const isActive = (href: string, exact?: boolean) => {
    if (!pathname) return false;
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const renderNavLinks = (onItemClick?: () => void) => (
    <ul className="space-y-1 p-3">
      {navSections.map((section, idx) => (
        <React.Fragment key={section.title || idx}>
          {section.title && (
            <li className="px-3 pt-4 pb-1.5">
              <h6 className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                {section.title}
              </h6>
            </li>
          )}
          {section.items.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onItemClick}
                  className={`flex items-center rounded-lg px-3 py-2 text-sm font-medium transition ${
                    active
                      ? 'berryfy-gradient text-white shadow-sm'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <i className={`bi ${item.icon} mr-2.5 text-base`}></i>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </React.Fragment>
      ))}
    </ul>
  );

  const sidebarFooter = (
    <div className="border-t border-slate-700/80 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-white/10 hover:text-white"
        >
          <i className="bi bi-arrow-left mr-1.5"></i>
          Back to Site
        </Link>
        {miniCart}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-labelledby="adminSidebarLabel"
        >
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
            onClick={closeMobile}
          />
          <aside className="relative z-10 flex w-[280px] max-w-[85vw] flex-col bg-slate-900 text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-700/80 px-4 py-3.5">
              <Link
                href="/admin"
                id="adminSidebarLabel"
                onClick={closeMobile}
                className="flex items-center text-base font-semibold text-white no-underline"
              >
                <i className="bi bi-speedometer2 mr-2 text-berryfy-accent-light"></i>
                Admin
              </Link>
              <button
                type="button"
                onClick={closeMobile}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <i className="bi bi-x-lg text-sm"></i>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNavLinks(closeMobile)}
            </div>
            {sidebarFooter}
          </aside>
        </div>
      )}

      {/* Desktop Permanent Sidebar */}
      <nav
        aria-label="Admin navigation"
        className="hidden min-h-screen w-[280px] shrink-0 flex-col bg-slate-900 text-white lg:flex"
      >
        <div className="border-b border-slate-700/80 px-4 py-4">
          <Link
            href="/admin"
            className="flex items-center text-lg font-bold tracking-tight text-white no-underline"
          >
            <i className="bi bi-speedometer2 mr-2.5 text-berryfy-accent-light"></i>
            Admin Dashboard
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>
        {sidebarFooter}
      </nav>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-4 py-3 md:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={openMobile}
                aria-label="Open navigation menu"
                aria-expanded={mobileOpen}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-700 transition hover:bg-slate-50 lg:hidden"
              >
                <i className="bi bi-list text-lg leading-none"></i>
              </button>
              <h5 className="text-base font-semibold text-slate-600">Admin Panel</h5>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 md:gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-berryfy-primary/10 px-2.5 py-1 text-xs font-semibold text-berryfy-primary">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                Online
              </span>

              <Dropdown
                align="right"
                buttonClassName="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                trigger={
                  <>
                    <i className="bi bi-person-circle text-base text-slate-500"></i>
                    <span className="hidden sm:inline">{userDisplayName}</span>
                    <i className="bi bi-chevron-down text-[11px] text-slate-400"></i>
                  </>
                }
              >
                <Link
                  href="/profile"
                  role="menuitem"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-berryfy-primary"
                >
                  <i className="bi bi-person text-slate-400"></i>
                  Profile
                </Link>
                <Link
                  href="/admin/settings"
                  role="menuitem"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-berryfy-primary"
                >
                  <i className="bi bi-gear text-slate-400"></i>
                  Settings
                </Link>
                <div className="my-1 border-t border-slate-100" />
                <form
                  action="/api/auth/logout"
                  method="post"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="submit"
                    role="menuitem"
                    className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <i className="bi bi-box-arrow-right"></i>
                    Logout
                  </button>
                </form>
              </Dropdown>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto bg-slate-50 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
