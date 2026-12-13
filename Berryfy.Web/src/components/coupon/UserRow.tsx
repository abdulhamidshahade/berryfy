import { hasUserUsedCoupon, disableUserCouponAction } from '../../lib/actions/coupon-actions';

export async function UserRow({ user, couponId, couponCode }: { user: any; couponId: number; couponCode: string }) {
  const hasUsed = await hasUserUsedCoupon(user.id, couponCode);

  return (
    <tr className="transition hover:bg-slate-50">
      <td className="px-4 py-3">
        <div className="flex items-center">
          <div className="mr-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-berryfy-primary text-white">
            <i className="bi bi-person"></i>
          </div>
          <div>
            <strong className="font-semibold text-slate-900">
              {user.firstName} {user.lastName}
            </strong>
            <small className="block text-xs text-slate-500">@{user.userName}</small>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <span className="text-slate-600">{user.email}</span>
      </td>
      <td className="px-4 py-3">
        {hasUsed ? (
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
            <i className="bi bi-check-circle mr-1"></i>
            Used
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
            <i className="bi bi-clock mr-1"></i>
            Available
          </span>
        )}
      </td>
      <td className="px-4 py-3">
        <div className="inline-flex items-center gap-1.5" role="group">
          {!hasUsed && (
            <form action={disableUserCouponAction} className="inline">
              <input type="hidden" name="userId" value={user.id} />
              <input type="hidden" name="couponId" value={couponId} />
              <button
                type="submit"
                className="inline-flex items-center rounded-lg border border-red-300 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                title="Disable Coupon for User"
              >
                <i className="bi bi-x-circle"></i>
                <span className="ml-1 hidden lg:inline">Disable</span>
              </button>
            </form>
          )}
        </div>
      </td>
    </tr>
  );
}
