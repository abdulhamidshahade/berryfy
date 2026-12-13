'use client';

import { useActionState } from 'react';
import { CartCouponDto } from '../../types/cart';
import { applyCoupon, removeCoupon, CouponActionState } from '../../lib/actions/cart-actions';

interface CouponSectionProps {
  appliedCoupons: CartCouponDto[];
  couponError?: string;
  initialCode?: string;
}

export default function CouponSection({ appliedCoupons, couponError, initialCode }: CouponSectionProps) {
  const [state, formAction, isPending] = useActionState<CouponActionState, FormData>(
    applyCoupon,
    null
  );

  return (
    <div className="mb-4 rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-3.5">
        <h6 className="mb-0 text-sm font-semibold text-slate-900">
          <i className="bi bi-tag mr-2 text-berryfy-primary"></i>
          Coupons &amp; Discounts
        </h6>
      </div>
      <div className="p-5">

        {/* Apply coupon form */}
        <form action={formAction} className="mb-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <input
                type="text"
                name="couponCode"
                defaultValue={initialCode || ''}
                className={`block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:outline-none focus:ring-2 disabled:bg-slate-100 ${
                  state?.error
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-500/25'
                    : state?.success
                    ? 'border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/25'
                    : 'border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25'
                }`}
                placeholder="Enter coupon code"
                required
                disabled={isPending}
              />
              {state?.error && (
                <div className="mt-1.5 text-xs text-red-600">
                  <i className="bi bi-exclamation-circle mr-1"></i>
                  {state.error}
                </div>
              )}
              {state?.success && (
                <div className="mt-1.5 text-xs text-emerald-600">
                  <i className="bi bi-check-circle mr-1"></i>
                  {state.success}
                </div>
              )}
            </div>
            <div className="sm:col-span-4">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isPending}
              >
                {isPending ? (
                  <>
                    <span
                      className="mr-1.5 inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
                      role="status"
                      aria-hidden="true"
                    />
                    Applying…
                  </>
                ) : (
                  <>
                    <i className="bi bi-plus-circle mr-1.5"></i>
                    Apply
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Error from remove coupon (passed via query param) */}
        {couponError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            {couponError}
          </div>
        )}

        {/* Applied coupons list */}
        {appliedCoupons.length > 0 ? (
          <div>
            <h6 className="mb-2 text-sm font-semibold text-emerald-700">
              <i className="bi bi-check-circle mr-1.5"></i>
              Applied Coupons:
            </h6>
            {appliedCoupons.map((coupon) => (
              <div
                key={coupon.id}
                className="mb-2 flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 p-3"
              >
                <div>
                  <strong className="text-sm text-emerald-800">{coupon.description}</strong>
                  <br />
                  <small className="text-xs text-slate-500">
                    Applied {new Date(coupon.appliedAt).toLocaleDateString()}
                  </small>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-bold text-emerald-700">
                    −${coupon.discountAmount.toFixed(2)}
                  </span>
                  <form action={removeCoupon} className="inline">
                    <input type="hidden" name="couponId" value={coupon.couponId} />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center rounded-md border border-red-200 bg-white px-2 py-1 text-xs text-red-600 transition hover:bg-red-50"
                      title="Remove coupon"
                    >
                      <i className="bi bi-x-lg"></i>
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-4 text-center text-slate-500">
            <i className="bi bi-tag-fill mb-2 block text-3xl opacity-40"></i>
            <p className="mb-0 text-sm font-medium">No coupons applied yet</p>
            <small className="text-xs">Enter a coupon code above to save on your order</small>
          </div>
        )}
      </div>
    </div>
  );
}
