import Link from 'next/link';
import { ProductService } from '../lib/services/product/service';
import { CategoryService } from '../lib/services/category/service';
import { getCurrentUser } from '../lib/actions/auth-actions';
import { formatCurrency } from '../lib/utils/formatCurrency';
import { ProductDto } from '../types/product';
import { CategoryDto } from '../types/category';
import { DismissibleAlert } from '../components/ui/DismissibleAlert';

function HeroSection() {
  return (
    <section className="berryfy-gradient py-16 text-white lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
          <div className="hero-content">
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Welcome to <span className="berryfy-text-gradient">Berryfy</span>
            </h1>
            <p className="mb-8 text-lg leading-relaxed text-white/85 sm:text-xl">
              Explore a live Berryfy storefront — your own private, single-tenant online store
              that anyone in the world can launch in one click with complete brand and data ownership.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-base font-semibold text-berryfy-primary shadow-md transition hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-lg"
              >
                <i className="bi bi-shop mr-2"></i>
                Explore Products
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center justify-center rounded-lg border border-white/75 px-6 py-3 text-base font-medium text-white transition hover:bg-white/15"
              >
                <i className="bi bi-grid mr-2"></i>
                Browse Categories
              </Link>
            </div>
          </div>

          <div className="hero-image text-center">
            <i className="bi bi-bag-heart text-8xl text-berryfy-accent-light opacity-80 sm:text-9xl"></i>
            <div className="mt-6">
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <div className="berryfy-hero-pill inline-flex items-center px-4 py-2 text-sm font-medium">
                  <i className="bi bi-lightning-charge mr-1.5"></i>
                  One-Click Store
                </div>
                <div className="berryfy-hero-pill inline-flex items-center px-4 py-2 text-sm font-medium">
                  <i className="bi bi-house-lock mr-1.5"></i>
                  Single-Tenant
                </div>
                <div className="berryfy-hero-pill inline-flex items-center px-4 py-2 text-sm font-medium">
                  <i className="bi bi-globe2 mr-1.5"></i>
                  For Anyone Worldwide
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturesSection() {
  const features = [
    {
      icon: 'bi-lightning-charge',
      title: 'One-Click Launch',
      description: 'Start your own online store in one click — no setup hassle, built for any user anywhere in the world.',
      color: 'text-berryfy-primary'
    },
    {
      icon: 'bi-house-lock',
      title: 'Dedicated Single-Tenant',
      description: 'Your store is 100% private and isolated to your business — your brand, your customers, and your data only.',
      color: 'text-emerald-600'
    },
    {
      icon: 'bi-shop-window',
      title: 'Complete Storefront',
      description: 'Product catalog, categories, search, wishlists, promo codes, and smooth checkout ready from day one.',
      color: 'text-berryfy-primary'
    },
    {
      icon: 'bi-speedometer2',
      title: 'All-in-One Control',
      description: 'Manage products, inventory, orders, payments, customers, and staff roles from one clean owner dashboard.',
      color: 'text-emerald-600'
    }
  ];

  return (
    <section className="bg-berryfy-bg-light py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Your Own Dedicated Store in One Click
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Everything any seller in the world needs to launch and run an independent online store
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <div
              key={index}
              className="hover-lift h-full rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
            >
              <div className={`mb-4 text-5xl ${feature.color}`}>
                <i className={`bi ${feature.icon}`}></i>
              </div>
              <h5 className="mb-2 text-lg font-bold text-slate-900">{feature.title}</h5>
              <p className="text-sm leading-relaxed text-slate-600">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function CategoriesSection() {
  let categories: CategoryDto[] = [];

  try {
    const categoryService = new CategoryService();
    const allCategories = await categoryService.getAll();
    categories = allCategories.slice(0, 6);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
  }

  return (
    <section className="py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Store Categories
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Browse organized categories from this live Berryfy store
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categories.length > 0 ? (
            categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.id}`}
                className="group block h-full"
              >
                <div className="hover-lift flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                  <div className="flex h-[200px] items-center justify-center bg-berryfy-primary/10 p-4">
                    {category.imageUrl ? (
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        className="max-h-[150px] max-w-full rounded-lg object-cover"
                      />
                    ) : (
                      <i className="bi bi-grid text-6xl text-berryfy-primary opacity-50"></i>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col items-center p-6 text-center">
                    <h5 className="mb-2 text-lg font-bold text-slate-900">{category.name}</h5>
                    <p className="mb-4 flex-1 text-sm text-slate-600">{category.description}</p>
                    <span className="inline-flex items-center rounded-lg border border-berryfy-primary px-3.5 py-1.5 text-xs font-medium text-berryfy-primary transition group-hover:bg-berryfy-primary group-hover:text-white">
                      <i className="bi bi-arrow-right mr-1.5"></i>
                      Explore
                    </span>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="col-span-full py-12 text-center">
              <i className="bi bi-grid text-7xl text-slate-400 opacity-50"></i>
              <h4 className="mt-4 text-xl font-semibold text-slate-600">No Categories Yet</h4>
              <p className="mt-2 text-slate-500">
                Store owners can add and organize categories anytime from the dashboard.
              </p>
            </div>
          )}
        </div>
        {categories.length > 0 && (
          <div className="mt-10 text-center">
            <Link
              href="/categories"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white"
            >
              <i className="bi bi-grid mr-2"></i>
              View All Categories
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

async function FeaturedProductsSection() {
  let products: ProductDto[] = [];

  try {
    const productService = new ProductService();
    const paginatedProducts = await productService.getPaginated({
      pageNumber: 1,
      pageSize: 50,
      isActive: true
    });
    products = paginatedProducts.data.slice(0, 8);
  } catch (error) {
    console.error('Failed to fetch products:', error);
  }

  return (
    <section className="bg-berryfy-bg-light py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Featured Products
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            Live catalog items managed directly from the Berryfy store dashboard
          </p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {products.length > 0 ? (
            products.map((product) => {
              const stockStatus =
                product.stockQuantity <= product.lowStockThreshold
                  ? 'danger'
                  : product.stockQuantity <= product.lowStockThreshold * 2
                  ? 'warning'
                  : 'success';
              const stockIcon =
                stockStatus === 'danger'
                  ? 'bi-exclamation-triangle-fill'
                  : stockStatus === 'warning'
                  ? 'bi-exclamation-circle-fill'
                  : 'bi-check-circle-fill';
              const stockBadgeClass =
                stockStatus === 'danger'
                  ? 'bg-red-600 text-white'
                  : stockStatus === 'warning'
                  ? 'bg-amber-400 text-slate-900'
                  : 'bg-emerald-600 text-white';

              return (
                <div
                  key={product.id}
                  className="hover-lift relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                >
                  <div className="flex h-[250px] items-center justify-center bg-white p-4">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="max-h-[200px] max-w-full object-cover"
                      />
                    ) : (
                      <i className="bi bi-box text-7xl text-slate-400 opacity-50"></i>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col border-t border-slate-100 p-4">
                    <Link
                      href={`/products/${product.id}`}
                      className="absolute inset-0 z-10"
                      aria-label={`View ${product.name}`}
                    />
                    <h6 className="truncate text-base font-bold text-slate-900" title={product.name}>
                      {product.name}
                    </h6>
                    <p className="mt-1.5 mb-4 line-clamp-2 flex-1 text-sm text-slate-500">
                      {product.description}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2">
                      <span className="text-lg font-bold text-berryfy-primary">
                        {formatCurrency(product.price)}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${stockBadgeClass}`}
                      >
                        <i className={`bi ${stockIcon} mr-1`}></i>
                        {stockStatus === 'success'
                          ? 'In Stock'
                          : `Only ${product.stockQuantity} left`}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-12 text-center">
              <i className="bi bi-box-seam text-7xl text-slate-400 opacity-50"></i>
              <h4 className="mt-4 text-xl font-semibold text-slate-600">No Products Yet</h4>
              <p className="mt-2 text-slate-500">
                Store owners can publish products with pricing and inventory from the dashboard.
              </p>
            </div>
          )}
        </div>
        {products.length > 0 && (
          <div className="mt-10 text-center">
            <Link
              href="/products"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white"
            >
              <i className="bi bi-shop mr-2"></i>
              View All Products
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}

function LaunchStoreSection() {
  return (
    <section className="berryfy-gradient py-16 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
            Launch Your Dedicated Store in One Click
          </h2>
          <p className="mb-8 text-lg leading-relaxed text-white/85">
            Every Berryfy store is single-tenant and 100% yours — built so anyone in the world
            can own their storefront, brand, and customer relationships from day one.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="https://berryfy.org"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-base font-semibold text-berryfy-primary shadow-md transition hover:-translate-y-0.5 hover:bg-slate-50 hover:shadow-lg"
            >
              <i className="bi bi-globe2 mr-2"></i>
              Visit berryfy.org
            </a>
            <a
              href="https://github.com/abdulhamidshahade/berryfy"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-lg border border-white/75 px-6 py-3 text-base font-medium text-white transition hover:bg-white/15"
            >
              <i className="bi bi-github mr-2"></i>
              Source Code
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

interface HomePageProps {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  await getCurrentUser();
  const params = await searchParams;
  const { error, message } = params;

  return (
    <>
      {error && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
          <DismissibleAlert variant="danger">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            {decodeURIComponent(error)}
          </DismissibleAlert>
        </div>
      )}

      {message && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
          <DismissibleAlert variant="success">
            <i className="bi bi-check-circle mr-2"></i>
            {decodeURIComponent(message)}
          </DismissibleAlert>
        </div>
      )}

      <HeroSection />
      <FeaturesSection />
      <CategoriesSection />
      <FeaturedProductsSection />
      <LaunchStoreSection />
    </>
  );
}

export const metadata = {
  title: 'Berryfy — Your Dedicated Online Store in One Click',
  description: 'Explore a live single-tenant Berryfy store — a dedicated online store anyone in the world can launch in one click.',
};
