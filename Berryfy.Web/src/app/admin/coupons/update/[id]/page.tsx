import { getCoupon, updateCoupon } from '../../../../../lib/actions/coupon-actions';
import { CouponTypeSelect } from '../../../../../components/coupon/CouponDisplayComponents';
import { discountFieldValueForForm } from '../../../../../lib/coupon-amounts';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface UpdateCouponPageProps {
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

const inputClasses =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100';

export default async function UpdateCouponPage({ params, searchParams }: UpdateCouponPageProps) {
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
    <div className="w-full space-y-6">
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
            <i className="bi bi-pencil mr-1"></i>Edit {coupon.code}
          </li>
        </ol>
      </nav>

      {error && <ErrorAlert message={error} />}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-amber-400 px-6 py-4 text-slate-900">
          <h3 className="text-lg font-semibold">
            <i className="bi bi-pencil mr-2"></i>
            Edit Coupon: {coupon.code}
          </h3>
        </div>
        <div className="p-6">
          <form action={updateCoupon} className="space-y-6">
            <input type="hidden" name="id" value={coupon.id} />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="code" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-hash mr-1"></i>
                  Coupon Code <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  className={inputClasses}
                  id="code"
                  name="code"
                  defaultValue={coupon.code}
                  placeholder="e.g., SAVE20, WELCOME10"
                  required
                  pattern="[A-Za-z0-9]+"
                  title="Only letters and numbers allowed"
                  maxLength={20}
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  Use letters and numbers only. This will be what customers enter at checkout.
                </p>
              </div>

              <div>
                <label htmlFor="type" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-tags mr-1"></i>
                  Coupon Type <span className="text-red-600">*</span>
                </label>
                <CouponTypeSelect name="type" required defaultValue={coupon.type} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="discountAmount" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-currency-dollar mr-1"></i>
                  Discount amount <span className="text-red-600">*</span>
                </label>
                <div className="flex">
                  <input
                    type="number"
                    className="block w-full rounded-l-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                    id="discountAmount"
                    name="discountAmount"
                    defaultValue={discountFieldValueForForm(coupon)}
                    step="0.01"
                    min="0.01"
                    required
                  />
                  <span className="inline-flex items-center rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-600">
                    <span id="valueUnit">% or $</span>
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Percentage: whole percent (e.g. 20) or decimal rate (e.g. 0.20). Fixed: dollars off (e.g. 15).
                </p>
              </div>

              <div>
                <label htmlFor="minimumOrderAmount" className="mb-1.5 block text-sm font-medium text-slate-700">
                  <i className="bi bi-cart mr-1"></i>
                  Minimum Order Amount
                </label>
                <div className="flex">
                  <span className="inline-flex items-center rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 px-3 text-sm text-slate-600">
                    $
                  </span>
                  <input
                    type="number"
                    className="block w-full rounded-r-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                    id="minimumOrderAmount"
                    name="minimumOrderAmount"
                    defaultValue={coupon.minimumOrderAmount || ''}
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-500">
                  Leave blank or 0 for no minimum requirement
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="description" className="mb-1.5 block text-sm font-medium text-slate-700">
                <i className="bi bi-file-text mr-1"></i>
                Description <span className="text-red-600">*</span>
              </label>
              <textarea
                className={inputClasses}
                id="description"
                name="description"
                rows={3}
                defaultValue={coupon.description}
                placeholder="Describe what this coupon offers..."
                required
                maxLength={500}
              ></textarea>
              <p className="mt-1.5 text-xs text-slate-500">
                Provide a clear description that will be shown to customers (max 500 characters)
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex items-start gap-3">
                <input
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  defaultChecked={coupon.isActive}
                />
                <div>
                  <label className="text-sm font-medium text-slate-800" htmlFor="isActive">
                    <i className="bi bi-toggle-on mr-1"></i>
                    Active Coupon
                  </label>
                  <p className="text-xs text-slate-500">
                    Only active coupons can be used by customers
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <input
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                  type="checkbox"
                  id="isForNewUsersOnly"
                  name="isForNewUsersOnly"
                  defaultChecked={coupon.isForNewUsersOnly}
                />
                <div>
                  <label className="text-sm font-medium text-slate-800" htmlFor="isForNewUsersOnly">
                    <i className="bi bi-person-plus mr-1"></i>
                    New Users Only
                  </label>
                  <p className="text-xs text-slate-500">
                    Restrict this coupon to new customers only
                  </p>
                </div>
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
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-900 shadow-xs transition hover:bg-amber-500 disabled:opacity-50"
              >
                <i className="bi bi-check mr-1"></i>
                Update Coupon
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Update Coupon - Admin Dashboard',
  description: 'Edit coupon details and settings',
};
