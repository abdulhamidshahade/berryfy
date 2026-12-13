import { getCoupons, addCouponToAllUsersAction } from '../../lib/actions/coupon-actions';

import { User } from '../../types/user';
import { CouponDto } from '../../types/coupon';
import Link from 'next/link';
import { getAllUsers } from '../../lib/actions/coupon-actions';

export async function AddCouponToAllUsersForm() {
  let users: User[] = [];
  let coupons: CouponDto[] = [];

  try {
    [users, coupons] = await Promise.all([
      getAllUsers(),
      getCoupons()
    ]);
  } catch (error) {
    console.error('Error loading data:', error);
  }

  if (users.length === 0 || coupons.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <i className="bi bi-exclamation-triangle text-6xl text-amber-500"></i>
        </div>
        <h3 className="text-xl font-semibold text-slate-600">Unable to Load Data</h3>
        <p className="mt-1 text-sm text-slate-500">
          {users.length === 0 && coupons.length === 0 && 'No users or coupons available.'}
          {users.length === 0 && coupons.length > 0 && 'No users available.'}
          {users.length > 0 && coupons.length === 0 && 'No coupons available.'}
        </p>
      </div>
    );
  }

  return (
    <form action={addCouponToAllUsersAction} className="space-y-6">
      <div>
        <label htmlFor="couponId" className="mb-1.5 block text-sm font-medium text-slate-700">
          <i className="bi bi-tag mr-1"></i>
          Select Coupon <span className="text-red-600">*</span>
        </label>
        <select
          className="block w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100"
          id="couponId"
          name="couponId"
          required
        >
          <option value="">Choose a coupon...</option>
          {coupons.map((coupon: CouponDto) => (
            <option key={coupon.id} value={coupon.id}>
              {coupon.code} - {coupon.description}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-sky-600 px-5 py-3 text-white">
          <h5 className="text-base font-semibold">
            <i className="bi bi-info-circle mr-2"></i>User Overview
          </h5>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="flex flex-col items-center justify-center text-center md:col-span-4">
              <h3 className="text-3xl font-bold text-berryfy-primary">{users.length}</h3>
              <p className="mt-1 text-sm text-slate-500">Total Users</p>
            </div>
            <div className="md:col-span-8">
              <h6 className="mb-2 text-sm font-semibold text-slate-700">
                Users that will receive this coupon:
              </h6>
              <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {users.slice(0, 20).map((user: User) => (
                    <div key={user.id} className="flex items-center">
                      <i className="bi bi-person-check mr-2 text-emerald-600"></i>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-800">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="truncate text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  ))}
                  {users.length > 20 && (
                    <div className="md:col-span-2">
                      <span className="text-xs text-slate-500">
                        ... and {users.length - 20} more users
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        role="alert"
        className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
      >
        <i className="bi bi-exclamation-triangle mr-2"></i>
        <strong>Warning:</strong> This action will add the selected coupon to ALL {users.length} users in the system.
        Users who already have this coupon will be skipped. This action cannot be undone easily.
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-amber-600 disabled:opacity-50"
        >
          <i className="bi bi-globe mr-2"></i>
          Add Coupon to All {users.length} Users
        </button>
        <Link
          href="/admin/coupons"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <i className="bi bi-arrow-left mr-1.5"></i>
          Cancel
        </Link>
      </div>
    </form>
  );
}
