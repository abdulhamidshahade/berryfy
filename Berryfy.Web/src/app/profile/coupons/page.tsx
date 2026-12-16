import { Suspense } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { getUserCoupons, hasUserUsedCoupon } from '../../../lib/actions/coupon-actions';
import { 
  CouponTypeDisplay, 
  CouponValueDisplay, 
  CouponMinimumAmountDisplay 
} from '../../../components/coupon/CouponDisplayComponents';
import { CouponDto } from '../../../types/coupon';
import { redirect } from 'next/navigation';

function CouponsLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="animate-pulse space-y-3">
            <div className="h-4 w-6/12 rounded bg-slate-200"></div>
            <div className="h-3 w-4/12 rounded bg-slate-200"></div>
            <div className="h-3 w-8/12 rounded bg-slate-200"></div>
            <div className="h-4 w-5/12 rounded bg-slate-200"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

async function CouponCard({ coupon, userId }: { coupon: CouponDto; userId: number }) {
  const hasUsed = await hasUserUsedCoupon(userId, coupon.code);

  const borderClass = !coupon.isActive
    ? 'border-slate-300 opacity-75'
    : hasUsed
    ? 'border-amber-300'
    : 'border-berryfy-primary/40 shadow-sm';

  return (
    <div className={`flex h-full flex-col overflow-hidden rounded-xl border bg-white ${borderClass}`}>
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5 sm:items-center">
        <div className="flex items-center">
          <i className="bi bi-ticket-detailed mr-2 text-berryfy-primary"></i>
          <strong className="font-mono text-sm text-berryfy-primary">{coupon.code}</strong>
        </div>
        <div>
          {!coupon.isActive ? (
            <span className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
              <i className="bi bi-x-circle mr-1"></i>
              Inactive
            </span>
          ) : hasUsed ? (
            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
              <i className="bi bi-check-circle mr-1"></i>
              Used
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
              <i className="bi bi-circle mr-1"></i>
              Available
            </span>
          )}
        </div>
      </div>
      <div className="flex-1 p-5">
        <div className="mb-3 flex items-center justify-between">
          <CouponTypeDisplay type={coupon.type} />
          <div className="text-right">
            <div className="text-2xl font-bold text-emerald-600">
              <CouponValueDisplay coupon={coupon} />
            </div>
            <small className="text-xs text-slate-500">Discount</small>
          </div>
        </div>

        <p className="mb-3 text-sm text-slate-600">
          {coupon.description}
        </p>

        {coupon.minimumOrderAmount > 0 && (
          <div className="mb-3">
            <small className="text-xs text-slate-500">
              <i className="bi bi-cart mr-1"></i>
              Minimum order: <strong className="text-slate-800"><CouponMinimumAmountDisplay minimumAmount={coupon.minimumOrderAmount} /></strong>
            </small>
          </div>
        )}

        {coupon.isForNewUsersOnly && (
          <div className="mb-2">
            <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
              <i className="bi bi-person-plus mr-1"></i>
              New Users Only
            </span>
          </div>
        )}
      </div>
      <div className="border-t border-slate-100 px-5 py-3.5">
        {!coupon.isActive ? (
          <div className="text-center text-xs text-slate-500">
            <i className="bi bi-x-circle mr-1"></i>
            This coupon is not active
          </div>
        ) : hasUsed ? (
          <div className="text-center text-xs font-medium text-amber-700">
            <i className="bi bi-check-circle mr-1"></i>
            You&apos;ve already used this coupon
          </div>
        ) : (
          <Link
            href={{
              pathname: '/cart',
              query: { code: coupon.code }
            }}
            className="inline-flex w-full items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-cart mr-1.5"></i>
            Use in Cart
          </Link>
        )}
      </div>
    </div>
  );
}

async function UserCouponsList() {
  const userCoupons = await getUserCoupons() as CouponDto[];
  const currentUser = await getCurrentUser();

  if (!currentUser) {
    redirect('/auth/login?redirectTo=/profile/coupons');
  }

  if (userCoupons.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <i className="bi bi-ticket-detailed text-7xl text-slate-300"></i>
        </div>
        <h3 className="mb-2 text-xl font-semibold text-slate-700">No Coupons Available</h3>
        <p className="mb-6 text-slate-500">You don&apos;t have any coupons yet. Keep shopping to earn discounts!</p>
        <Link
          href="/"
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
        >
          <i className="bi bi-shop mr-2"></i>Continue Shopping
        </Link>
      </div>
    );
  }

  const activeCoupons = userCoupons.filter(coupon => coupon.isActive);
  const inactiveCoupons = userCoupons.filter(coupon => !coupon.isActive);

  return (
    <div className="space-y-8">
      {activeCoupons.length > 0 && (
        <div>
          <h5 className="mb-4 text-base font-semibold text-emerald-700">
            <i className="bi bi-check-circle mr-2"></i>
            Active Coupons ({activeCoupons.length})
          </h5>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeCoupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} userId={currentUser.id} />
            ))}
          </div>
        </div>
      )}

      {inactiveCoupons.length > 0 && (
        <div>
          <h5 className="mb-4 text-base font-semibold text-slate-500">
            <i className="bi bi-x-circle mr-2"></i>
            Inactive Coupons ({inactiveCoupons.length})
          </h5>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {inactiveCoupons.map((coupon) => (
              <CouponCard key={coupon.id} coupon={coupon} userId={currentUser.id} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default async function UserCouponsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/login?redirectTo=/profile/coupons');
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href="/" className="text-berryfy-primary no-underline hover:underline">
              <i className="bi bi-house-door mr-1"></i>Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/profile" className="text-berryfy-primary no-underline hover:underline">
              <i className="bi bi-person-circle mr-1"></i>Profile
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-700" aria-current="page">
            <i className="bi bi-ticket-detailed mr-1"></i>My Coupons
          </li>
        </ol>
      </nav>

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900">
            <i className="bi bi-ticket-detailed mr-2 text-berryfy-primary"></i>My Coupons
          </h1>
          <p className="mb-0 text-sm text-slate-500">View and manage your available discount coupons</p>
        </div>
        <Link
          href="/profile"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
        >
          <i className="bi bi-arrow-left mr-1.5"></i>Back to Profile
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-6 py-4">
          <h5 className="mb-0 text-base font-semibold text-slate-900">
            <i className="bi bi-list-ul mr-2 text-berryfy-primary"></i>Available Coupons
          </h5>
        </div>
        <div className="p-6">
          <Suspense fallback={<CouponsLoadingSkeleton />}>
            <UserCouponsList />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'My Coupons - Berryfy',
  description: 'View and manage your available discount coupons',
};
