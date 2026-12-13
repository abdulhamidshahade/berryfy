import { User } from '../../types/user';
import Link from 'next/link';
import { addCouponToUserAction } from '../../lib/actions/coupon-actions';
import { getAllUsers } from '../../lib/actions/coupon-actions';

export async function AddUserForm({ couponId }: { couponId: number }) {
  let users: User[];
  try {
    users = await getAllUsers();
  } catch (error) {
    users = [];
  }

  if (users.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <i className="bi bi-people text-6xl text-slate-300"></i>
        </div>
        <h3 className="text-xl font-semibold text-slate-600">No Users Found</h3>
        <p className="mt-1 text-sm text-slate-500">No users available to assign this coupon to.</p>
      </div>
    );
  }

  return (
    <form action={addCouponToUserAction} className="space-y-6">
      <input type="hidden" name="couponId" value={couponId} />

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
        <p className="mt-2 text-xs text-slate-500">
          <i className="bi bi-info-circle mr-1"></i>
          The selected user will receive access to this coupon.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
        >
          <i className="bi bi-plus-circle mr-2"></i>
          Add Coupon to User
        </button>
        <Link
          href={`/admin/coupons/${couponId}/users`}
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <i className="bi bi-arrow-left mr-1.5"></i>
          Cancel
        </Link>
      </div>
    </form>
  );
}
