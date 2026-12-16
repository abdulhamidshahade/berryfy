import { Suspense } from 'react';
import Link from 'next/link';
import { getCoupons, toggleCouponStatus } from '../../../lib/actions/coupon-actions';
import {
  CouponTypeDisplay,
  CouponValueDisplay,
  CouponNewUserDisplay,
  CouponMinimumAmountDisplay,
} from '../../../components/coupon/CouponDisplayComponents';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';
import { Dropdown } from '@/components/ui/Dropdown';

interface SearchParams {
  success?: string;
  error?: string;
}

function SuccessAlert({ message }: { message: string }) {
  const messages = {
    created: 'Coupon created successfully!',
    updated: 'Coupon updated successfully!',
    deleted: 'Coupon deleted successfully!',
    status_toggled: 'Coupon status updated successfully!',
    coupon_added: 'Coupon added to user successfully!',
    coupon_added_to_specific_users: 'Coupon added to specific users successfully!',
    coupon_added_to_all_users: 'Coupon added to all users successfully!',
    coupon_added_to_new_users: 'Coupon added to new users successfully!',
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

function CouponsLoadingSkeleton() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
          <tr>
            <th className="px-4 py-3">Code</th>
            <th className="px-4 py-3">Type</th>
            <th className="px-4 py-3">Value</th>
            <th className="px-4 py-3">Min Amount</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">For New Users</th>
            <th className="px-4 py-3">Users</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {Array.from({ length: 5 }, (_, i) => (
            <tr key={i}>
              <td className="px-4 py-3"><div className="h-4 w-24 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-20 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-14 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-16 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-20 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-20 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-20 animate-pulse rounded bg-slate-200"></div></td>
              <td className="px-4 py-3"><div className="h-4 w-28 animate-pulse rounded bg-slate-200"></div></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

async function CouponsList() {
  const coupons = await getCoupons();

  if (coupons.length === 0) {
    return (
      <div className="py-12 text-center">
        <div className="mb-4">
          <i className="bi bi-tag text-6xl text-slate-300"></i>
        </div>
        <h3 className="text-xl font-semibold text-slate-600">No coupons found</h3>
        <p className="mt-1 mb-5 text-sm text-slate-500">Start by creating your first coupon.</p>
        <Link
          href="/admin/coupons/create"
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
        >
          <i className="bi bi-plus-circle mr-2"></i>Create First Coupon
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
              <i className="bi bi-hash mr-1"></i>
              Code
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-tags mr-1"></i>
              Type
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-currency-dollar mr-1"></i>
              Value
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-cart mr-1"></i>
              Min Amount
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-toggle-on mr-1"></i>
              Status
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-person mr-1"></i>
              For New Users
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-people mr-1"></i>
              Users
            </th>
            <th scope="col" className="px-4 py-3">
              <i className="bi bi-gear mr-1"></i>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {coupons.map((coupon) => (
            <tr key={coupon.id} className="transition hover:bg-slate-50">
              <td className="px-4 py-3">
                <div>
                  <strong className="font-semibold text-berryfy-primary">{coupon.code}</strong>
                  <small className="block text-xs text-slate-500">{coupon.description}</small>
                </div>
              </td>
              <td className="px-4 py-3">
                <CouponTypeDisplay type={coupon.type} />
              </td>
              <td className="px-4 py-3">
                <strong className="font-semibold text-slate-900">
                  <CouponValueDisplay coupon={coupon} />
                </strong>
              </td>
              <td className="px-4 py-3 text-slate-700">
                <CouponMinimumAmountDisplay minimumAmount={coupon.minimumOrderAmount} />
              </td>
              <td className="px-4 py-3">
                <form action={toggleCouponStatus} className="inline">
                  <input type="hidden" name="id" value={coupon.id} />
                  <button
                    type="submit"
                    className={`inline-flex items-center rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                      coupon.isActive
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'border border-slate-300 bg-white text-slate-600 hover:bg-slate-100'
                    }`}
                    title={`Click to ${coupon.isActive ? 'disable' : 'enable'} coupon`}
                  >
                    {coupon.isActive ? (
                      <>
                        <i className="bi bi-toggle-on mr-1"></i>
                        Active
                      </>
                    ) : (
                      <>
                        <i className="bi bi-toggle-off mr-1"></i>
                        Inactive
                      </>
                    )}
                  </button>
                </form>
              </td>
              <td className="px-4 py-3">
                <CouponNewUserDisplay isForNewUsersOnly={coupon.isForNewUsersOnly} />
              </td>
              <td className="px-4 py-3">
                <Link
                  href={`/admin/coupons/${coupon.id}/users`}
                  className="inline-flex items-center rounded-lg border border-sky-300 bg-white px-2.5 py-1 text-xs font-medium text-sky-700 transition hover:bg-sky-50"
                  title="View Users"
                >
                  <i className="bi bi-people"></i>
                  <span className="ml-1 hidden lg:inline">View Users</span>
                </Link>
              </td>
              <td className="px-4 py-3">
                <div className="inline-flex items-center gap-1" role="group">
                  <Link
                    href={`/admin/coupons/${coupon.id}/add-user`}
                    className="inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-white px-2 py-1.5 text-xs text-emerald-700 transition hover:bg-emerald-50"
                    title="Add to User"
                  >
                    <i className="bi bi-person-plus"></i>
                  </Link>
                  <Link
                    href={`/admin/coupons/update/${coupon.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-2 py-1.5 text-xs text-berryfy-primary transition hover:bg-indigo-50"
                    title="Edit Coupon"
                  >
                    <i className="bi bi-pencil"></i>
                  </Link>
                  <Link
                    href={`/admin/coupons/delete/${coupon.id}`}
                    className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-2 py-1.5 text-xs text-red-600 transition hover:bg-red-50"
                    title="Delete Coupon"
                  >
                    <i className="bi bi-trash"></i>
                  </Link>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function AdminCouponsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { success, error } = await searchParams;

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            <i className="bi bi-tag mr-2 text-berryfy-primary"></i>Coupon Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">Manage discount coupons and promotions</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Dropdown
            align="right"
            buttonClassName="inline-flex items-center justify-center gap-1.5 rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-medium text-sky-700 transition hover:bg-sky-50"
            trigger={
              <>
                <i className="bi bi-people mr-1"></i>
                Distribute Coupons
                <i className="bi bi-chevron-down ml-1 text-xs"></i>
              </>
            }
          >
            <Link
              href="/admin/coupons/add-to-user"
              role="menuitem"
              className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              <i className="bi bi-person-plus mr-2 text-slate-500"></i>Add to Single User
            </Link>
            <Link
              href="/admin/coupons/add-to-specific-users"
              role="menuitem"
              className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              <i className="bi bi-people-fill mr-2 text-slate-500"></i>Add to Specific Users
            </Link>
            <Link
              href="/admin/coupons/add-to-all-users"
              role="menuitem"
              className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              <i className="bi bi-globe mr-2 text-slate-500"></i>Add to All Users
            </Link>
            <Link
              href="/admin/coupons/add-to-new-users"
              role="menuitem"
              className="flex items-center px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
            >
              <i className="bi bi-person-plus mr-2 text-slate-500"></i>Add to New Users
            </Link>
          </Dropdown>

          <Link
            href="/admin/coupons/create"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-plus-circle mr-2"></i>Add New Coupon
          </Link>
        </div>
      </div>

      {success && <SuccessAlert message={success} />}
      {error && <ErrorAlert message={error} />}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h5 className="text-base font-semibold text-slate-800">
            <i className="bi bi-list-ul mr-2"></i>Coupons Overview
          </h5>
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-300" role="group">
            <button
              type="button"
              className="bg-slate-200 px-2.5 py-1 text-xs text-slate-800 transition"
              title="Table View"
            >
              <i className="bi bi-table"></i>
            </button>
            <button
              type="button"
              className="border-l border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-600 transition hover:bg-slate-50"
              title="Card View"
            >
              <i className="bi bi-grid-3x3-gap"></i>
            </button>
          </div>
        </div>
        <div>
          <Suspense fallback={<CouponsLoadingSkeleton />}>
            <CouponsList />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Coupon Management - Admin Dashboard',
  description: 'Manage discount coupons and promotions',
};
