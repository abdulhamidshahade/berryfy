import Link from 'next/link';
import MiniCart from '../cart/MiniCart';
import UserMenu from '../auth/UserMenu';
import NavbarClient from './NavbarClient';
import { getCurrentUser } from '../../lib/actions/auth-actions';
import { Suspense } from 'react';

function MiniCartFallback() {
  return (
    <Link
      href="/cart"
      className="inline-flex items-center rounded-lg border border-white/60 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-white/15"
    >
      <i className="bi bi-cart3"></i>
      <span className="ml-2 hidden md:inline">Cart</span>
    </Link>
  );
}

export default async function Navigation() {
  const user = await getCurrentUser();

  const mobileActions = (
    <>
      <Suspense fallback={<MiniCartFallback />}>
        <MiniCart />
      </Suspense>
      {user ? (
        <UserMenu user={user} />
      ) : (
        <Link
          href="/auth/login"
          aria-label="Sign In"
          className="inline-flex items-center justify-center rounded-lg border border-white/60 px-2.5 py-1.5 text-sm font-medium text-white transition hover:bg-white/15"
        >
          <i className="bi bi-box-arrow-in-right"></i>
        </Link>
      )}
    </>
  );

  const desktopActions = (
    <>
      <Suspense fallback={<MiniCartFallback />}>
        <MiniCart />
      </Suspense>

      {user ? (
        <UserMenu user={user} />
      ) : (
        <Link
          href="/auth/login"
          className="inline-flex items-center rounded-lg border border-white/70 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-white hover:text-berryfy-primary"
        >
          <i className="bi bi-box-arrow-in-right mr-1.5"></i>
          Sign In
        </Link>
      )}
      <a
        href="https://github.com/abdulhamidshahade/berryfy"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub repository"
        className="ml-1 inline-flex items-center text-white/75 transition hover:text-white"
      >
        <i className="bi bi-github text-2xl"></i>
      </a>
    </>
  );

  return <NavbarClient mobileActions={mobileActions} desktopActions={desktopActions} />;
}
