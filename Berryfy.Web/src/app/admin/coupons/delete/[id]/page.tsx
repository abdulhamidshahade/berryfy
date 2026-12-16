import { getCoupon, deleteCoupon } from '../../../../../lib/actions/coupon-actions';
import {
  CouponTypeDisplay,
  CouponValueDisplay,
  CouponStatusDisplay,
  CouponNewUserDisplay,
  CouponMinimumAmountDisplay,
} from '../../../../../components/coupon/CouponDisplayComponents';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface DeleteCouponPageProps {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{
    error?: string;
  }>;
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <DismissibleAlert variant="danger" className="mb-4">
      <i className="bi bi-exclamation-circle-fill mr-2"></i>
      {decodeURIComponent(message)}
    </DismissibleAlert>
  );
}

export default async function DeleteCouponPage({ params, searchParams }: DeleteCouponPageProps) {
  const { id } = await params;
  const couponId = parseInt(id as string);
  const { error } = await searchParams;

  if (isNaN(couponId)) {
    notFound();
  }

  const coupon = await getCoupon(couponId);

  if (!coupon) {
    notFound();
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <nav aria-label="breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href="/admin" className="transition hover:text-berryfy-primary">
              <i className="bi bi-house-door mr-1"></i>Admin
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
            <i className="bi bi-trash mr-1"></i>Delete {coupon.code}
          </li>
        </ol>
      </nav>

      {error && <ErrorAlert message={error} />}

      <div className="overflow-hidden rounded-xl border border-red-300 bg-white shadow-sm">
        <div className="bg-red-600 px-6 py-4 text-white">
          <h3 className="text-lg font-semibold">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            Delete Coupon
          </h3>
        </div>
        <div className="space-y-6 p-6">
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0"></i>
            <div>
              <strong>Warning!</strong> This action cannot be undone. Deleting this coupon will permanently remove it from the system.
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 border-l-4 border-l-berryfy-primary bg-slate-50/50 p-5">
            <h5 className="mb-4 text-base font-semibold text-red-600">
              <i className="bi bi-tag mr-1.5"></i>
              Coupon Details
            </h5>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <i className="bi bi-hash mr-1"></i>
                  Coupon Code
                </div>
                <p className="mt-1 text-lg font-bold text-berryfy-primary">{coupon.code}</p>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <i className="bi bi-tags mr-1"></i>
                  Type
                </div>
                <div className="mt-1">
                  <CouponTypeDisplay type={coupon.type} />
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <i className="bi bi-currency-dollar mr-1"></i>
                  Discount Value
                </div>
                <p className="mt-1 text-lg font-bold text-emerald-600">
                  <CouponValueDisplay coupon={coupon} />
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <i className="bi bi-cart mr-1"></i>
                  Minimum Amount
                </div>
                <p className="mt-1 text-sm text-slate-800">
                  <CouponMinimumAmountDisplay minimumAmount={coupon.minimumOrderAmount} />
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                <i className="bi bi-file-text mr-1"></i>
                Description
              </div>
              <p className="mt-1 text-sm text-slate-700">{coupon.description}</p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <i className="bi bi-toggle-on mr-1"></i>
                  Status
                </div>
                <div className="mt-1">
                  <CouponStatusDisplay isActive={coupon.isActive} />
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <i className="bi bi-person mr-1"></i>
                  User Restriction
                </div>
                <div className="mt-1">
                  <CouponNewUserDisplay isForNewUsersOnly={coupon.isForNewUsersOnly} />
                </div>
              </div>
            </div>
          </div>

          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
          >
            <i className="bi bi-info-circle-fill mt-0.5 shrink-0"></i>
            <div>
              Before deleting this coupon, make sure no active orders or shopping carts are using it.
              Consider deactivating the coupon instead if you want to prevent future use while keeping historical data.
            </div>
          </div>

          <hr className="border-slate-200" />

          <div className="flex items-center justify-between gap-3">
            <Link
              href="/admin/coupons"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-arrow-left mr-1.5"></i>
              Cancel
            </Link>
            <form action={deleteCoupon} className="inline">
              <input type="hidden" name="id" value={coupon.id} />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-red-700"
              >
                <i className="bi bi-trash mr-1.5"></i>
                Delete Coupon
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Delete Coupon - Admin Dashboard',
  description: 'Delete coupon from the system',
};
