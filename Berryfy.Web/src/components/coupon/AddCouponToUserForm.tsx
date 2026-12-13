import { getCoupons, addCouponToUserAction } from '../../lib/actions/coupon-actions';
import { User } from '../../types/user';
import { CouponDto } from '../../types/coupon';
import Link from 'next/link';
import { getAllUsers } from '../../lib/actions/coupon-actions';

export async function AddCouponToUserForm() {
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
    <form action={addCouponToUserAction} className="space-y-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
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
          <label htmlFor="userId" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-person mr-1"></i>
            Select User <span className="text-red-600">*</span>
          </label>
          <select
            className="block w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100"
            id="userId"
            name="userId"
            required
          >
            <option value="">Choose a user...</option>
            {users.map((user: User) => (
              <option key={user.id} value={user.id}>
                {user.firstName} {user.lastName} ({user.email})
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="text-xs text-slate-500">
        <i className="bi bi-info-circle mr-1"></i>
        The selected user will receive access to the selected coupon.
      </p>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
        >
          <i className="bi bi-plus-circle mr-2"></i>
          Add Coupon to User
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
