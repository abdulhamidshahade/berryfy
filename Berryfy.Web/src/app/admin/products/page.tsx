import { Suspense } from 'react';
import Link from 'next/link';
import { getPaginatedProducts } from '../../../lib/actions/product-actions';
import ProductCard from '../../../components/product/ProductCard';
import Pagination from '../../../components/shared/Pagination';
import { ProductFilterDto } from '../../../types/pagination';
import { ADMIN_CATALOG_MUTATIONS_DISABLED } from '../../../lib/config/admin-catalog';
import { DismissibleAlert } from '../../../components/ui/DismissibleAlert';

export const dynamic = 'force-dynamic';

interface SearchParams {
  success?: string;
  error?: string;
  page?: string;
  search?: string;
  category?: string;
  sort?: string;
}

function SuccessAlert({ message }: { message: string }) {
  const messages = {
    created: 'Product created successfully!',
    updated: 'Product updated successfully!',
    deleted: 'Product deleted successfully!',
  };

  return (
    <DismissibleAlert variant="success" className="mb-4">
      <div className="flex items-center gap-2">
        <i className="bi bi-check-circle-fill shrink-0"></i>
        <span>{messages[message as keyof typeof messages] || message}</span>
      </div>
    </DismissibleAlert>
  );
}

function ErrorAlert({ message }: { message: string }) {
  return (
    <DismissibleAlert variant="danger" className="mb-4">
      <div className="flex items-center gap-2">
        <i className="bi bi-exclamation-circle-fill shrink-0"></i>
        <span>{message}</span>
      </div>
    </DismissibleAlert>
  );
}

function ProductsLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }, (_, i) => (
        <div
          key={i}
          className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex h-[200px] items-center justify-center bg-slate-100">
            <div
              className="h-7 w-7 animate-spin rounded-full border-[3px] border-slate-300 border-t-berryfy-primary"
              role="status"
            >
              <span className="sr-only">Loading...</span>
            </div>
          </div>
          <div className="animate-pulse space-y-2.5 p-4">
            <div className="h-4 w-7/12 rounded bg-slate-200"></div>
            <div className="h-3 w-4/12 rounded bg-slate-200"></div>
            <div className="h-3 w-4/12 rounded bg-slate-200"></div>
            <div className="h-3 w-6/12 rounded bg-slate-200"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

async function ProductsList({ filter }: { filter: ProductFilterDto }) {
  const paginationResult = await getPaginatedProducts(filter);

  if (paginationResult.data.length === 0) {
    return (
      <div className="py-14 text-center">
        <div className="mb-4">
          <i className="bi bi-box-seam text-6xl text-slate-300"></i>
        </div>
        <h3 className="text-xl font-semibold text-slate-700">No products found</h3>
        <p className="mt-1 mb-5 text-sm text-slate-500">
          Start by creating your first product.
        </p>
        {ADMIN_CATALOG_MUTATIONS_DISABLED ? (
          <button
            type="button"
            disabled
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            title="Creating products is disabled"
          >
            <i className="bi bi-plus-circle mr-2"></i>Create First Product
          </button>
        ) : (
          <Link
            href="/admin/products/create"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-plus-circle mr-2"></i>Create First Product
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {paginationResult.data.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            showAdminActions={true}
            catalogMutationsDisabled={ADMIN_CATALOG_MUTATIONS_DISABLED}
          />
        ))}
      </div>

      <Pagination
        pagination={paginationResult}
        currentPage={filter.pageNumber}
        baseUrl="/admin/products"
        searchParams={{
          ...(filter.category && { category: filter.category }),
          ...(filter.sortBy && filter.sortBy !== 'name' && { sort: filter.sortBy }),
          ...(filter.searchTerm && { search: filter.searchTerm }),
        }}
      />
    </>
  );
}

function AdminSearchFilters({ currentSearch }: { currentSearch: string; currentPage: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <form action="/admin/products" method="GET" className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="page" value="1" />
        <input
          type="text"
          name="search"
          className="block min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
          placeholder="Search products by name or description..."
          defaultValue={currentSearch}
        />
        <button
          type="submit"
          aria-label="Search products"
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
        >
          <i className="bi bi-search"></i>
        </button>
        {currentSearch && (
          <a
            href="/admin/products"
            aria-label="Clear search"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <i className="bi bi-x-circle"></i>
          </a>
        )}
      </form>
    </div>
  );
}

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { success, error, page, search, category, sort } = await searchParams;

  const currentPage = Math.max(1, parseInt(page || '1'));
  const searchTerm = search || '';
  const categoryFilter = category || '';
  const sortBy = sort || 'name';

  const filter: ProductFilterDto = {
    pageNumber: currentPage,
    pageSize: 12,
    searchTerm: searchTerm || undefined,
    category: categoryFilter || undefined,
    sortBy: sortBy === 'name' ? undefined : sortBy,
    isActive: undefined,
    includeInactive: true,
  };

  const paginationResult = await getPaginatedProducts(filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-box-seam mr-2 text-berryfy-primary"></i>Product Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your product inventory
            {paginationResult.totalCount > 0 && (
              <span className="ml-2 font-medium text-slate-600">
                ({paginationResult.totalCount} total products)
              </span>
            )}
          </p>
        </div>
        {ADMIN_CATALOG_MUTATIONS_DISABLED ? (
          <button
            type="button"
            disabled
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
            title="Adding products is disabled"
          >
            <i className="bi bi-plus-circle mr-2"></i>Add New Product
          </button>
        ) : (
          <Link
            href="/admin/products/create"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-plus-circle mr-2"></i>Add New Product
          </Link>
        )}
      </div>

      {success && <SuccessAlert message={success} />}
      {error && <ErrorAlert message={error} />}

      <AdminSearchFilters currentSearch={searchTerm} currentPage={currentPage} />

      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5 rounded-t-xl">
          <h5 className="flex items-center text-base font-semibold text-slate-900">
            <i className="bi bi-list-ul mr-2 text-slate-500"></i>Products Overview
            {searchTerm && (
              <span className="ml-2 text-sm font-normal text-slate-500">
                (Search: &quot;{searchTerm}&quot;)
              </span>
            )}
          </h5>
          <div className="inline-flex overflow-hidden rounded-lg border border-slate-300" role="group">
            <button
              type="button"
              className="bg-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-800 transition"
              title="Grid View"
            >
              <i className="bi bi-grid-3x3-gap"></i>
            </button>
            <button
              type="button"
              className="border-l border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
              title="List View"
            >
              <i className="bi bi-list"></i>
            </button>
          </div>
        </div>
        <div className="p-5">
          <Suspense fallback={<ProductsLoadingSkeleton />}>
            <ProductsList filter={filter} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
