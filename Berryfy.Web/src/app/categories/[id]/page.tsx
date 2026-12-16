import { Suspense } from 'react';
import { CategoryService } from "../../../lib/services/category/service";
import { ICategoryService } from "../../../lib/services/category/interface";
import { CategoryDto } from "../../../types/category";
import ProductCard from "../../../components/product/ProductCard";
import { notFound } from 'next/navigation';

const categoryService: ICategoryService = new CategoryService();

interface CategoryDetailsPageProps {
    params: Promise<{
        id: string;
    }>;
}

function ProductsLoadingSkeleton() {
    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex h-52 items-center justify-center bg-slate-100">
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

async function CategoryProducts({ category }: { category: CategoryDto }) {
    const activeProducts = category.products.filter(product => product.isActive);

    if (activeProducts.length === 0) {
        return (
            <div className="py-16 text-center">
                <div className="mb-4">
                    <i className="bi bi-box-seam text-7xl text-slate-300"></i>
                </div>
                <h3 className="mb-2 text-xl font-semibold text-slate-600">No products available</h3>
                <p className="mb-6 text-slate-500">This category doesn&apos;t have any products available at the moment.</p>
                <div className="flex flex-wrap justify-center gap-3">
                    <a
                        href="/categories"
                        className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
                    >
                        <i className="bi bi-grid-3x3-gap mr-2"></i>Browse Categories
                    </a>
                    <a
                        href="/products"
                        className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
                    >
                        <i className="bi bi-shop mr-2"></i>All Products
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeProducts.map((product) => (
                <ProductCard
                    key={product.id}
                    product={product}
                    showAdminActions={false}
                />
            ))}
        </div>
    );
}

function CategoryHeader({ category }: { category: CategoryDto }) {
    return (
        <div className="berryfy-gradient mb-8 py-10 text-white md:mb-10 md:py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        <div className="mb-4 flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
                            <img
                                src={category.imageUrl}
                                alt={category.name}
                                className="h-[72px] w-[72px] shrink-0 rounded-full border-3 border-white object-cover shadow-md"
                            />
                            <div>
                                <h1 className="mb-2 text-2xl font-bold md:text-4xl">{category.name}</h1>
                                <span className="inline-flex items-center rounded-full bg-white px-3.5 py-1 text-sm font-semibold text-berryfy-primary shadow-xs">
                                    {category.products.filter(p => p.isActive).length} Products Available
                                </span>
                            </div>
                        </div>
                        <p className="mb-0 text-center text-lg text-white/85 sm:text-left">{category.description}</p>
                    </div>
                    <div className="hidden text-right lg:col-span-4 lg:block">
                        <i className="bi bi-grid-3x3-gap-fill text-8xl opacity-40"></i>
                    </div>
                </div>
            </div>
        </div>
    );
}

function CategoryFilters({ category }: { category: CategoryDto }) {
    const productCount = category.products.filter(p => p.isActive).length;

    return (
        <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <h5 className="mb-0 text-base font-semibold text-slate-900">
                    <i className="bi bi-funnel mr-2 text-berryfy-primary"></i>
                    Showing {productCount} {productCount === 1 ? 'Product' : 'Products'}
                </h5>
                <div className="flex items-center gap-2.5">
                    <select className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25">
                        <option value="name">Sort by Name</option>
                        <option value="price-low">Price: Low to High</option>
                        <option value="price-high">Price: High to Low</option>
                        <option value="newest">Newest First</option>
                    </select>
                    <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 bg-white shadow-xs" role="group">
                        <button
                            type="button"
                            className="bg-slate-100 px-2.5 py-1.5 text-sm text-slate-900 transition hover:bg-slate-200"
                            aria-label="Grid view"
                        >
                            <i className="bi bi-grid-3x3-gap"></i>
                        </button>
                        <button
                            type="button"
                            className="border-l border-slate-300 px-2.5 py-1.5 text-sm text-slate-600 transition hover:bg-slate-50"
                            aria-label="List view"
                        >
                            <i className="bi bi-list"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Breadcrumb({ category }: { category: CategoryDto }) {
    return (
        <nav aria-label="breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
                <li>
                    <a href="/" className="text-berryfy-primary no-underline hover:underline">
                        <i className="bi bi-house-door mr-1"></i>Home
                    </a>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                    <a href="/categories" className="text-berryfy-primary no-underline hover:underline">
                        <i className="bi bi-grid-3x3-gap mr-1"></i>Categories
                    </a>
                </li>
                <li aria-hidden="true">/</li>
                <li className="font-medium text-slate-700" aria-current="page">
                    <i className="bi bi-tag mr-1"></i>{category.name}
                </li>
            </ol>
        </nav>
    );
}

export default async function CategoryDetailsPage({ params }: CategoryDetailsPageProps) {
    let category: CategoryDto;
    const resolvedParams = await params;
    try {
        const categoryId = parseInt(resolvedParams.id);
        if (isNaN(categoryId)) {
            notFound();
        }

        category = await categoryService.getById(categoryId);
    } catch (error) {
        console.error("Failed to load category:", error);
        notFound();
    }

    return (
        <>
            <CategoryHeader category={category} />

            <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
                <Breadcrumb category={category} />

                <CategoryFilters category={category} />

                <Suspense fallback={<ProductsLoadingSkeleton />}>
                    <CategoryProducts category={category} />
                </Suspense>

                <div className="py-12 text-center">
                    <div className="mx-auto max-w-2xl">
                        <h4 className="mb-3 text-xl font-bold text-slate-900">Discover More Categories</h4>
                        <p className="mb-6 text-slate-500">
                            Explore our other categories to find exactly what you&apos;re looking for.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <a
                                href="/categories"
                                className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
                            >
                                <i className="bi bi-grid-3x3-gap mr-2"></i>Browse All Categories
                            </a>
                            <a
                                href="/products"
                                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
                            >
                                <i className="bi bi-shop mr-2"></i>View All Products
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
