import { UserRow } from './UserRow';
import { getCouponUsers } from '../../lib/actions/coupon-actions';
import Link from 'next/link';

export async function UsersList({ couponId, couponCode }: { couponId: number; couponCode: string }) {
  const users = await getCouponUsers(couponId);

  if (users.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <i className="bi bi-people text-6xl text-slate-300"></i>
        </div>
        <h3 className="text-xl font-semibold text-slate-600">No Users Found</h3>
        <p className="mt-1 mb-5 text-sm text-slate-500">
          This coupon hasn&apos;t been assigned to any users yet.
        </p>
        <Link
          href={`/admin/coupons/${couponId}/add-user`}
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
        >
          <i className="bi bi-person-plus mr-2"></i>Add User to Coupon
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <tr>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-person mr-1"></i>
              User
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-envelope mr-1"></i>
              Email
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-check-circle mr-1"></i>
              Usage Status
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-gear mr-1"></i>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {users.map((user) => (
            <UserRow key={user.id} user={user} couponId={couponId} couponCode={couponCode} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
