import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCoupon } from '../../../../../lib/actions/coupon-actions';
import {
  CouponTypeDisplay,
  CouponValueDisplay,
  CouponMinimumAmountDisplay,
  CouponStatusDisplay,
  CouponNewUserDisplay,
} from '../../../../../components/coupon/CouponDisplayComponents';
import { AddUserForm } from '../../../../../components/coupon/AddUserForm';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface SearchParams {
  error?: string;
}

interface PageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<SearchParams>;
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <DismissibleAlert variant="danger" className="mb-4">
      <i className="bi bi-exclamation-circle-fill mr-2"></i>
      {decodeURIComponent(message)}
    </DismissibleAlert>
  );
}

export default async function AddUserToCouponPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { error } = await searchParams;

  const couponId = parseInt(id);

  if (isNaN(couponId)) {
    notFound();
  }

  const coupon = await getCoupon(couponId);

  if (!coupon) {
    notFound();
  }

  return (
    <div className="w-full space-y-6">
      <nav aria-label="breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href="/admin" className="transition hover:text-berryfy-primary">
              <i className="bi bi-speedometer2 mr-1"></i>Admin
            </Link>
          </li>
          <li className="text-slate-300">/</li>
          <li>
            <Link href="/admin/coupons" className="transition hover:text-berryfy-primary">
              <i className="bi bi-tag mr-1"></i>Coupons
            </Link>
          </li>
          <li className="text-slate-300">/</li>
          <li>
            <Link
              href={`/admin/coupons/${couponId}/users`}
              className="transition hover:text-berryfy-primary"
            >
              <i className="bi bi-people mr-1"></i>Users for {coupon.code}
            </Link>
          </li>
          <li className="text-slate-300">/</li>
          <li className="font-medium text-slate-800" aria-current="page">
            <i className="bi bi-person-plus mr-1"></i>Add User
          </li>
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            <i className="bi bi-person-plus mr-2 text-berryfy-primary"></i>Add User to Coupon: {coupon.code}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Grant a user access to this coupon</p>
        </div>
        <Link
          href={`/admin/coupons/${couponId}/users`}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <i className="bi bi-arrow-left mr-1.5"></i>Back to Users
        </Link>
      </div>

      {error && <ErrorAlert message={error} />}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="md:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <h5 className="text-base font-semibold text-slate-800">
                <i className="bi bi-person-plus mr-2"></i>Select User
              </h5>
            </div>
            <div className="p-6">
              <Suspense fallback={<LoadingSpinner />}>
                <AddUserForm couponId={couponId} />
              </Suspense>
            </div>
          </div>
        </div>

        <div className="md:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
              <h5 className="text-base font-semibold text-slate-800">
                <i className="bi bi-tag mr-2"></i>Coupon Details
              </h5>
            </div>
            <div className="space-y-4 p-5 text-sm">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Code</div>
                <span className="mt-0.5 block text-lg font-bold text-berryfy-primary">{coupon.code}</span>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Type</div>
                <div className="mt-1">
                  <CouponTypeDisplay type={coupon.type} />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Value</div>
                <span className="mt-0.5 block text-lg font-bold text-emerald-600">
                  <CouponValueDisplay coupon={coupon} />
                </span>
              </div>

              {coupon.minimumOrderAmount > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Minimum Amount
                  </div>
                  <div className="mt-0.5 font-medium text-slate-800">
                    <CouponMinimumAmountDisplay minimumAmount={coupon.minimumOrderAmount} />
                  </div>
                </div>
              )}

              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</div>
                <div className="mt-1">
                  <CouponStatusDisplay isActive={coupon.isActive} />
                </div>
              </div>

              {coupon.isForNewUsersOnly && (
                <div>
                  <CouponNewUserDisplay isForNewUsersOnly={coupon.isForNewUsersOnly} />
                </div>
              )}

              {coupon.description && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Description
                  </div>
                  <p className="mt-0.5 text-slate-600">{coupon.description}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Add User to Coupon - Admin Dashboard',
  description: 'Grant a user access to a coupon',
};
