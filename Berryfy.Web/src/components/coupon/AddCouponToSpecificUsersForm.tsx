import Link from "next/link";
import { getCoupons, addCouponToSpecificUsersAction } from '../../lib/actions/coupon-actions';
import { User } from "../../types/user";
import { CouponDto } from '../../types/coupon';
import { getAllUsers } from "../../lib/actions/coupon-actions";

export async function AddCouponToSpecificUsersForm() {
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
    <form action={addCouponToSpecificUsersAction} className="space-y-6">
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

      <div>
        <label className="mb-1 block text-sm font-medium text-slate-700">
          <i className="bi bi-people mr-1"></i>
          Select Users <span className="text-red-600">*</span>
        </label>
        <p className="mb-3 text-xs text-slate-500">
          <i className="bi bi-info-circle mr-1"></i>
          Select multiple users by checking their boxes.
        </p>
        <div className="max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {users.map((user: User) => (
              <label
                key={user.id}
                htmlFor={`user-${user.id}`}
                className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-white p-2.5 transition hover:border-berryfy-primary/50 hover:bg-indigo-50/30"
              >
                <input
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                  type="checkbox"
                  value={user.id}
                  id={`user-${user.id}`}
                  data-user-id={user.id}
                  name="userIds"
                />
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-800">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="truncate text-xs text-slate-500">{user.email}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>

      <div
        role="alert"
        className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
      >
        <i className="bi bi-info-circle mr-2"></i>
        <strong>Note:</strong> The selected coupon will be added to all selected users.
        Users who already have this coupon will be skipped.
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
        >
          <i className="bi bi-people-fill mr-2"></i>
          Add Coupon to Selected Users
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
