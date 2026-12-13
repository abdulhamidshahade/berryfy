import Link from 'next/link';
import { getCoupons, addCouponToNewUsersAction } from '../../lib/actions/coupon-actions';
import { User } from '../../types/user';
import { CouponDto } from '../../types/coupon';
import { getAllUsers } from '../../lib/actions/coupon-actions';

export async function AddCouponToNewUsersForm() {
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

  const newUsers = users;
  coupons = coupons.filter(c => c.isForNewUsersOnly);

  if (coupons.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <i className="bi bi-exclamation-triangle text-6xl text-amber-500"></i>
        </div>
        <h3 className="text-xl font-semibold text-slate-600">No Coupons Available</h3>
        <p className="mt-1 text-sm text-slate-500">
          There are no coupons available to assign to new users.
        </p>
      </div>
    );
  }

  return (
    <form action={addCouponToNewUsersAction} className="space-y-6">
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
        <div className="berryfy-gradient px-5 py-3 text-white">
          <h5 className="text-base font-semibold">
            <i className="bi bi-person-plus mr-2"></i>New Users Overview
          </h5>
        </div>
        <div className="p-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="text-center">
              <h3 className="text-3xl font-bold text-berryfy-primary">{newUsers.length}</h3>
              <p className="mt-1 text-sm text-slate-500">New Users</p>
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-bold text-slate-600">{users.length}</h3>
              <p className="mt-1 text-sm text-slate-500">Total Users</p>
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-bold text-sky-600">{users.length - newUsers.length}</h3>
              <p className="mt-1 text-sm text-slate-500">Existing Users</p>
            </div>
          </div>

          {newUsers.length > 0 ? (
            <div className="mt-6">
              <h6 className="mb-2 text-sm font-semibold text-slate-700">
                New users that will receive this coupon:
              </h6>
              <div className="max-h-52 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/50 p-3">
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {newUsers.slice(0, 20).map((user: User) => (
                    <div key={user.id} className="flex items-center">
                      <i className="bi bi-person-plus mr-2 text-berryfy-primary"></i>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-slate-800">
                          {user.firstName} {user.lastName}
                        </div>
                        <div className="truncate text-xs text-slate-500">{user.email}</div>
                      </div>
                    </div>
                  ))}
                  {newUsers.length > 20 && (
                    <div className="md:col-span-2">
                      <span className="text-xs text-slate-500">
                        ... and {newUsers.length - 20} more new users
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6">
              <div
                role="alert"
                className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
              >
                <i className="bi bi-info-circle mr-2"></i>
                <strong>No New Users Found:</strong> There are currently no new users in the system.
                This coupon will be set up for automatic distribution to future new users.
              </div>
            </div>
          )}
        </div>
      </div>

      <div
        role="alert"
        className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
      >
        <i className="bi bi-info-circle mr-2"></i>
        <strong>Note:</strong> This action will distribute the selected coupon to all eligible new users who have not yet completed a paid order.
        Users who already have this coupon or have completed a paid order will be skipped automatically by the server.
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-medium text-white transition disabled:opacity-50"
        >
          <i className="bi bi-person-plus mr-2"></i>
          Add Coupon to New Users
          {newUsers.length > 0 && ` (${newUsers.length})`}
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
