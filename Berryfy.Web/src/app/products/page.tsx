import { Suspense } from 'react';
import { getPaginatedProducts } from '../../lib/actions/product-actions';
import { getCategories } from '../../lib/actions/category-actions';
import ProductCard from '../../components/product/ProductCard';
import Pagination from '../../components/shared/Pagination';
import ProductSearchFilters from '../../components/product/ProductSearchFilters';
import { ProductFilterDto } from '../../types/pagination';

export const dynamic = 'force-dynamic';

function ProductsLoadingSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex h-60 items-center justify-center bg-slate-100">
            <div
              className="h-8 w-8 animate-spin rounded-full border-[3px] border-berryfy-primary border-t-transparent"
              role="status"
            >
              <span className="sr-only">Loading...</span>
            </div>
          </div>
          <div className="animate-pulse space-y-2.5 p-5">
            <div className="h-4 w-7/12 rounded bg-slate-200"></div>
            <div className="h-3 w-4/12 rounded bg-slate-200"></div>
            <div className="h-3 w-9/12 rounded bg-slate-200"></div>
            <div className="h-4 w-6/12 rounded bg-slate-200"></div>
          </div>
        </div>
      ))}
    </div>
  );
}

async function ProductsList({ filter }: { filter: ProductFilterDto }) {
  const paginationResult = await getPaginatedProducts(filter);
  
  if (paginationResult.data.length === 0) {
    const categoryText = filter.category && filter.category !== 'all' ? ` in ${filter.category}` : '';
    const searchText = filter.searchTerm ? ` matching "${filter.searchTerm}"` : '';
    
    return (
      <div className="py-16 text-center">
        <div className="mb-4">
          <i className="bi bi-box-seam text-7xl text-slate-300"></i>
        </div>
        <h3 className="mb-2 text-xl font-semibold text-slate-700">No products found{categoryText}{searchText}</h3>
        <p className="mb-6 text-slate-500">
          {filter.category && filter.category !== 'all' 
            ? `No products found in the ${filter.category} category. Try selecting a different category or search term.`
            : filter.searchTerm
            ? `No products found matching "${filter.searchTerm}". Try a different search term or browse all categories.`
            : 'Please check back later for new products.'
          }
        </p>
        <a
          href="/products"
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
        >
          <i className="bi bi-arrow-clockwise mr-2"></i>Show All Products
        </a>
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
            showAdminActions={false}
          />
        ))}
      </div>
      
      <Pagination 
        pagination={paginationResult}
        currentPage={filter.pageNumber}
        baseUrl="/products"
        searchParams={{
          ...(filter.category && filter.category !== 'all' && { category: filter.category }),
          ...(filter.sortBy && filter.sortBy !== 'name' && { sort: filter.sortBy }),
          ...(filter.searchTerm && { search: filter.searchTerm })
        }}
      />
    </>
  );
}

function ProductsHeader({ category, searchTerm, totalCount }: { 
  category: string; 
  searchTerm?: string;
  totalCount: number;
}) {
  const categoryText = category && category !== 'all' ? `${category}` : 'Our Products';
  const searchText = searchTerm ? ` matching "${searchTerm}"` : '';
  const countText = totalCount > 0 ? ` (${totalCount} items)` : '';
  
  return (
    <div className="berryfy-gradient mb-8 py-10 text-white md:mb-10 md:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h1 className="mb-3 text-3xl font-bold tracking-tight md:text-4xl">
              <i className="bi bi-shop mr-2.5"></i>{categoryText}{searchText}
            </h1>
            <p className="mb-0 text-white/80">
              Browse the live catalog of this dedicated Berryfy store{countText} — filter by category, search, or sort items.
            </p>
          </div>
          <div className="hidden text-right lg:col-span-4 lg:block">
            <i className="bi bi-box-seam-fill text-8xl opacity-40"></i>
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function ProductsPage({ searchParams }: { 
  searchParams: Promise<{ 
    page?: string; 
    category?: string; 
    sort?: string; 
    search?: string;
  }>
}) {
  const params = await searchParams;
  const page = Math.max(1, parseInt(params.page || '1'));
  const category = params.category || 'all';
  const sortBy = params.sort || 'name';
  const searchTerm = params.search || '';
  
  const filter: ProductFilterDto = {
    pageNumber: page,
    pageSize: 12,
    searchTerm: searchTerm || undefined,
    category: category === 'all' ? undefined : category,
    sortBy: sortBy === 'name' ? undefined : sortBy,
    isActive: true
  };

  const [paginationResult, allCategories] = await Promise.all([
    getPaginatedProducts(filter),
    getCategories().catch(() => []),
  ]);
  const activeCategoryNames = allCategories
    .filter((c) => c.isActive !== false)
    .map((c) => c.name);

  return (
    <>
      <ProductsHeader 
        category={category} 
        searchTerm={searchTerm}
        totalCount={paginationResult.totalCount}
      />
      
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ProductSearchFilters 
          currentCategory={category}
          currentSort={sortBy}
          currentSearch={searchTerm}
          currentPage={page}
          availableCategories={activeCategoryNames}
        />
        
        <div className="mb-6">
          <nav aria-label="breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <li>
                <a href="/" className="text-berryfy-primary no-underline hover:underline">
                  <i className="bi bi-house-door mr-1"></i>Home
                </a>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-slate-700" aria-current="page">
                <i className="bi bi-box-seam mr-1"></i>Products
                {category !== 'all' && <span className="ml-1 text-slate-500">({category})</span>}
                {searchTerm && <span className="ml-1 text-slate-500">(Search: {searchTerm})</span>}
              </li>
            </ol>
          </nav>
        </div>

        <Suspense fallback={<ProductsLoadingSkeleton />}>
          <ProductsList filter={filter} />
        </Suspense>

        <div className="py-12 text-center">
          <p className="text-sm text-slate-500">
            Looking for something specific? 
            <a href="/contact" className="ml-1 font-medium text-berryfy-primary no-underline hover:underline">Contact us</a> 
            {' '}for personalized assistance.
          </p>
        </div>
      </div>
    </>
  );
}
