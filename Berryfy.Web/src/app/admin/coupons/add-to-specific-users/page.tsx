import { Suspense } from 'react';
import Link from 'next/link';
import { AddCouponToSpecificUsersForm } from '../../../../components/coupon/AddCouponToSpecificUsersForm';
import { DismissibleAlert } from '@/components/ui/DismissibleAlert';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface SearchParams {
  error?: string;
}

interface PageProps {
  searchParams: Promise<SearchParams>;
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <DismissibleAlert variant="danger" className="mb-4">
      <i className="bi bi-exclamation-circle-fill mr-2"></i>
      {decodeURIComponent(message)}
    </DismissibleAlert>
  );
}

export default async function AddCouponToSpecificUsersPage({ searchParams }: PageProps) {
  const { error } = await searchParams;

  return (
    <div className="w-full space-y-6">
      <nav aria-label="breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href="/admin" className="transition hover:text-berryfy-primary">
              <i className="bi bi-speedometer2 mr-1"></i>Admin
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
            <i className="bi bi-people-fill mr-1"></i>Add to Specific Users
          </li>
        </ol>
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            <i className="bi bi-people-fill mr-2 text-berryfy-primary"></i>Add Coupon to Specific Users
          </h1>
          <p className="mt-1 text-sm text-slate-500">Grant selected users access to a specific coupon</p>
        </div>
        <Link
          href="/admin/coupons"
          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <i className="bi bi-arrow-left mr-1.5"></i>Back to Coupons
        </Link>
      </div>

      {error && <ErrorAlert message={error} />}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <h5 className="text-base font-semibold text-slate-800">
            <i className="bi bi-people-fill mr-2"></i>Select Coupon and Users
          </h5>
        </div>
        <div className="p-6">
          <Suspense fallback={<LoadingSpinner />}>
            <AddCouponToSpecificUsersForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Add Coupon to Specific Users - Admin Dashboard',
  description: 'Grant specific users access to a coupon',
};
