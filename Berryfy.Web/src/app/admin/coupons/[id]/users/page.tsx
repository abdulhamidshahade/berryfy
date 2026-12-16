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
import { UsersList } from '../../../../../components/coupon/UserList';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';

interface SearchParams {
  success?: string;
  error?: string;
}

interface PageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<SearchParams>;
}

function SuccessAlert({ message }: { message: string }) {
  const messages = {
    coupon_disabled: 'User coupon disabled successfully!',
  };

  return (
    <DismissibleAlert variant="success" className="mb-4">
      <i className="bi bi-check-circle-fill mr-2"></i>
      {messages[message as keyof typeof messages] || message}
    </DismissibleAlert>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <DismissibleAlert variant="danger" className="mb-4">
      <i className="bi bi-exclamation-circle-fill mr-2"></i>
      {decodeURIComponent(message)}
    </DismissibleAlert>
  );
}

function UsersLoadingSkeleton() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <tr>
            <th className="px-4 py-3">User</th>
            <th className="px-4 py-3">Email</th>
            <th className="px-4 py-3">Usage Status</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {Array.from({ length: 5 }, (_, i) => (
            <tr key={i}>
              <td className="px-4 py-3"><div className="h-4 w-32 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-44 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-20 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-24 animate-pulse rounded bg-slate-200"></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function CouponUsersPage({ params, searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
  const { id } = await params;
  const couponId = (id as string) ? parseInt(id) : NaN;
  const { success, error } = resolvedSearchParams;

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
          <li className="font-medium text-slate-800" aria-current="page">
            <i className="bi bi-people mr-1"></i>Users for {coupon.code}
          </li>
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            <i className="bi bi-people mr-2 text-berryfy-primary"></i>Users for Coupon: {coupon.code}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Manage users who have access to this coupon</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={`/admin/coupons/${couponId}/add-user`}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700"
          >
            <i className="bi bi-person-plus mr-2"></i>Add User
          </Link>
          <Link
            href="/admin/coupons"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <i className="bi bi-arrow-left mr-1.5"></i>Back to Coupons
          </Link>
        </div>
      </div>

      {success && <SuccessAlert message={success} />}
      {error && <ErrorAlert message={error} />}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h5 className="text-base font-semibold text-slate-800">
            <i className="bi bi-tag mr-2"></i>Coupon Details
          </h5>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-6">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Code</div>
              <span className="mt-1 block font-semibold text-berryfy-primary">{coupon.code}</span>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Type</div>
              <div className="mt-1">
                <CouponTypeDisplay type={coupon.type} />
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Value</div>
              <span className="mt-1 block font-semibold text-emerald-600">
                <CouponValueDisplay coupon={coupon} />
              </span>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Min Amount</div>
              <div className="mt-1 text-slate-800">
                <CouponMinimumAmountDisplay minimumAmount={coupon.minimumOrderAmount} />
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Status</div>
              <div className="mt-1">
                <CouponStatusDisplay isActive={coupon.isActive} />
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">New Users Only</div>
              <div className="mt-1">
                <CouponNewUserDisplay isForNewUsersOnly={coupon.isForNewUsersOnly} />
              </div>
            </div>
          </div>
          {coupon.description && (
            <div className="mt-4 border-t border-slate-100 pt-3 text-sm">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">Description</div>
              <p className="mt-0.5 text-slate-600">{coupon.description}</p>
            </div>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h5 className="text-base font-semibold text-slate-800">
            <i className="bi bi-people mr-2"></i>Users with Access
          </h5>
        </div>
        <div>
          <Suspense fallback={<UsersLoadingSkeleton />}>
            <UsersList couponId={couponId} couponCode={coupon.code} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Coupon Users - Admin Dashboard',
  description: 'Manage users who have access to coupons',
};
