'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface NavbarClientProps {
  mobileActions: React.ReactNode;
  desktopActions: React.ReactNode;
}

const navLinks = [
  { href: '/', label: 'Home', icon: 'bi-house' },
  { href: '/products', label: 'Products', icon: 'bi-box-seam' },
  { href: '/categories', label: 'Categories', icon: 'bi-grid' },
];

export default function NavbarClient({ mobileActions, desktopActions }: NavbarClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <nav className="berryfy-gradient text-white shadow-sm">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex min-h-16 items-center justify-between gap-3 py-2">
          <Link
            href="/"
            className="inline-flex items-center text-xl font-bold tracking-tight text-white transition hover:opacity-90"
          >
            <Image
              src="/logo-white.svg"
              alt=""
              aria-hidden="true"
              width={28}
              height={28}
              unoptimized
              className="mr-2 h-7 w-7"
            />
            Berryfy
          </Link>

          {/* Desktop nav links */}
          <ul className="mr-auto ml-6 hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex items-center rounded-lg px-3 py-2 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white"
                >
                  <i className={`bi ${link.icon} mr-1.5`}></i>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Cart + user always visible on mobile (left of hamburger) */}
          <div className="ml-auto flex items-center gap-2 lg:hidden">
            {mobileActions}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-controls="navbarNav"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation"
              className="inline-flex items-center justify-center rounded-lg border border-white/30 p-2 text-white transition hover:bg-white/15"
            >
              <i className={`bi ${mobileMenuOpen ? 'bi-x-lg' : 'bi-list'} text-xl leading-none`}></i>
            </button>
          </div>

          {/* Cart + user visible only on desktop */}
          <div className="hidden items-center gap-2.5 lg:flex">
            {desktopActions}
          </div>
        </div>

        {/* Collapsible mobile nav links */}
        {mobileMenuOpen && (
          <div id="navbarNav" className="border-t border-white/15 pb-4 pt-2 lg:hidden">
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-white/90 transition hover:bg-white/15 hover:text-white"
                  >
                    <i className={`bi ${link.icon} mr-2`}></i>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href="https://github.com/abdulhamidshahade/berryfy"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition hover:bg-white/15 hover:text-white"
                >
                  <i className="bi bi-github mr-2"></i>
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
}
