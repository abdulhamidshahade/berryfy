import Link from 'next/link';
import { ProductService } from '../lib/services/product/service';
import { CategoryService } from '../lib/services/category/service';
import { getCurrentUser } from '../lib/actions/auth-actions';
import { formatCurrency } from '../lib/utils/formatCurrency';
import { ProductDto } from '../types/product';
import { CategoryDto } from '../types/category';
import './home.css';

function HeroSection() {
  return (
    <section className="bg-primary text-white py-5">
      <div className="container">
        <div className="row align-items-center min-vh-50">
          <div className="col-lg-6">
            <div className="hero-content">
              <h1 className="display-4 fw-bold mb-4">
                Welcome to <span className="berryfy-text-gradient">Berryfy</span>
              </h1>
              <p className="lead mb-4 text-white-75">
                Explore a live Berryfy storefront — your own private, single-tenant online store
                that anyone in the world can launch in one click with complete brand and data ownership.
              </p>
              <div className="d-flex gap-3 flex-wrap">
                <Link href="/products" className="btn btn-light berryfy-hero-cta btn-lg px-4">
                  <i className="bi bi-shop me-2"></i>
                  Explore Products
                </Link>
                <Link href="/categories" className="btn btn-outline-light btn-lg px-4">
                  <i className="bi bi-grid me-2"></i>
                  Browse Categories
                </Link>
              </div>
            </div>
          </div>
          <div className="col-lg-6 text-center">
            <div className="hero-image mt-4 mt-lg-0">
              <i className="bi bi-bag-heart display-1 berryfy-accent-light opacity-75"></i>
                <div className="mt-3">
                  <div className="d-flex justify-content-center align-items-center gap-2 flex-wrap">
                    <div className="badge berryfy-hero-pill fs-6 px-3 py-2">
                      <i className="bi bi-lightning-charge me-1"></i>
                      One-Click Store
                    </div>
                    <div className="badge berryfy-hero-pill fs-6 px-3 py-2">
                      <i className="bi bi-house-lock me-1"></i>
                      Single-Tenant
                    </div>
                    <div className="badge berryfy-hero-pill fs-6 px-3 py-2">
                      <i className="bi bi-globe2 me-1"></i>
                      For Anyone Worldwide
                    </div>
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
      color: 'text-primary'
    },
    {
      icon: 'bi-house-lock',
      title: 'Dedicated Single-Tenant',
      description: 'Your store is 100% private and isolated to your business — your brand, your customers, and your data only.',
      color: 'text-success'
    },
    {
      icon: 'bi-shop-window',
      title: 'Complete Storefront',
      description: 'Product catalog, categories, search, wishlists, promo codes, and smooth checkout ready from day one.',
      color: 'text-primary'
    },
    {
      icon: 'bi-speedometer2',
      title: 'All-in-One Control',
      description: 'Manage products, inventory, orders, payments, customers, and staff roles from one clean owner dashboard.',
      color: 'text-success'
    }
  ];

  return (
    <section className="py-5 bg-light">
      <div className="container">
        <div className="row">
          <div className="col-12 text-center mb-5">
            <h2 className="display-5 fw-bold text-dark">Your Own Dedicated Store in One Click</h2>
            <p className="lead text-muted">Everything any seller in the world needs to launch and run an independent online store</p>
          </div>
        </div>
        <div className="row g-4">
          {features.map((feature, index) => (
            <div key={index} className="col-md-6 col-lg-3">
              <div className="card h-100 border-0 shadow-sm hover-lift">
                <div className="card-body text-center p-4">
                  <div className={`display-4 ${feature.color} mb-3`}>
                    <i className={feature.icon}></i>
                  </div>
                  <h5 className="card-title fw-bold">{feature.title}</h5>
                  <p className="card-text text-muted">{feature.description}</p>
                </div>
              </div>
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
    <section className="py-5">
      <div className="container">
        <div className="row">
          <div className="col-12 text-center mb-5">
            <h2 className="display-5 fw-bold text-dark">Store Categories</h2>
            <p className="lead text-muted">Browse organized categories from this live Berryfy store</p>
          </div>
        </div>
        <div className="row g-4">
          {categories.length > 0 ? (
            categories.map((category) => (
              <div key={category.id} className="col-md-6 col-lg-4">
                <Link href={`/categories/${category.id}`} className="text-decoration-none">
                  <div className="card border-0 shadow-sm hover-lift h-100">
                    <div className="card-img-top bg-primary bg-opacity-10 d-flex align-items-center justify-content-center" style={{ height: '200px' }}>
                      {category.imageUrl ? (
                        <img 
                          src={category.imageUrl} 
                          alt={category.name}
                          className="img-fluid rounded"
                          style={{ maxHeight: '150px', objectFit: 'cover' }}
                        />
                      ) : (
                        <i className="bi bi-grid display-1 text-primary opacity-50"></i>
                      )}
                    </div>
                    <div className="card-body text-center">
                      <h5 className="card-title fw-bold text-dark">{category.name}</h5>
                      <p className="card-text text-muted small">{category.description}</p>
                      <div className="btn btn-outline-primary btn-sm">
                        <i className="bi bi-arrow-right me-1"></i>
                        Explore
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))
          ) : (
            <div className="col-12 text-center">
              <div className="py-5">
                <i className="bi bi-grid display-1 text-muted opacity-50"></i>
                <h4 className="text-muted mt-3">No Categories Yet</h4>
                <p className="text-muted">Store owners can add and organize categories anytime from the dashboard.</p>
              </div>
            </div>
          )}
        </div>
        {categories.length > 0 && (
          <div className="row mt-4">
            <div className="col-12 text-center">
              <Link href="/categories" className="btn btn-primary btn-lg">
                <i className="bi bi-grid me-2"></i>
                View All Categories
              </Link>
            </div>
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
    <section className="py-5 bg-light">
      <div className="container">
        <div className="row">
          <div className="col-12 text-center mb-5">
            <h2 className="display-5 fw-bold text-dark">Featured Products</h2>
            <p className="lead text-muted">Live catalog items managed directly from the Berryfy store dashboard</p>
          </div>
        </div>
        <div className="row g-4">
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

              return (
                <div key={product.id} className="col-md-6 col-lg-3">
                  <div className="card border-0 shadow-sm hover-lift h-100 position-relative">
                    <div className="position-relative">
                      <div className="card-img-top bg-white d-flex align-items-center justify-content-center" style={{ height: '250px' }}>
                        {product.imageUrl ? (
                          <img 
                            src={product.imageUrl} 
                            alt={product.name}
                            className="img-fluid"
                            style={{ maxHeight: '200px', objectFit: 'cover' }}
                          />
                        ) : (
                          <i className="bi bi-box display-1 text-muted opacity-50"></i>
                        )}
                      </div>
                    </div>
                    <div className="card-body d-flex flex-column">
                      <Link
                        href={`/products/${product.id}`}
                        className="stretched-link"
                        aria-label={`View ${product.name}`}
                      />
                      <h6 className="card-title fw-bold text-truncate" title={product.name}>
                        {product.name}
                      </h6>
                      <p className="card-text text-muted small flex-grow-1 text-truncate-2">
                        {product.description}
                      </p>
                      <div className="mt-auto">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <span className="h5 text-primary fw-bold mb-0">
                            {formatCurrency(product.price)}
                          </span>
                          <span className={`badge bg-${stockStatus}`}>
                            <i className={`bi ${stockIcon} me-1`}></i>
                            {stockStatus === 'success'
                              ? 'In Stock'
                              : `Only ${product.stockQuantity} left`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-12 text-center">
              <div className="py-5">
                <i className="bi bi-box-seam display-1 text-muted opacity-50"></i>
                <h4 className="text-muted mt-3">No Products Yet</h4>
                <p className="text-muted">Store owners can publish products with pricing and inventory from the dashboard.</p>
              </div>
            </div>
          )}
        </div>
        {products.length > 0 && (
          <div className="row mt-4">
            <div className="col-12 text-center">
              <Link href="/products" className="btn btn-primary btn-lg">
                <i className="bi bi-shop me-2"></i>
                View All Products
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

function LaunchStoreSection() {
  return (
    <section className="py-5 bg-primary text-white">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-lg-8 text-center">
            <h2 className="display-5 fw-bold mb-4">Launch Your Dedicated Store in One Click</h2>
            <p className="lead mb-4 text-white-75">
              Every Berryfy store is single-tenant and 100% yours — built so anyone in the world
              can own their storefront, brand, and customer relationships from day one.
            </p>
            <div className="d-flex justify-content-center gap-3 flex-wrap">
              <a
                href="https://berryfy.org"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-light berryfy-hero-cta btn-lg px-4"
              >
                <i className="bi bi-globe2 me-2"></i>
                Visit berryfy.org
              </a>
              <a
                href="https://github.com/abdulhamidshahade/berryfy"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline-light btn-lg px-4"
              >
                <i className="bi bi-github me-2"></i>
                Source Code
              </a>
            </div>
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
  const user = await getCurrentUser();
  const params = await searchParams;
  const { error, message } = params;

  return (
    <>
      {error && (
        <div className="container mt-3">
          <div className="alert alert-danger alert-dismissible fade show" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
            {decodeURIComponent(error)}
            <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
          </div>
        </div>
      )}
      
      {message && (
        <div className="container mt-3">
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            <i className="bi bi-check-circle me-2"></i>
            {decodeURIComponent(message)}
            <button type="button" className="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
          </div>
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
