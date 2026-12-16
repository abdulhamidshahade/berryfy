import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProduct } from '../../../lib/actions/product-actions';
import WishlistButton from '../../../components/product/WishlistButton';
import ProductPurchasePanel from '../../../components/product/ProductPurchasePanel';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: PageProps) {
  const id = await params;
  const productId = parseInt(id.id);
  
  if (isNaN(productId)) {
    notFound();
  }

  const product = await getProduct(productId);

  if (!product || !product.isActive) {
    notFound();
  }

  const availableStock = product.stockQuantity - product.reservedStock;
  const isInStock = availableStock > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <a href="/" className="text-berryfy-primary no-underline hover:underline">
              <i className="bi bi-house-door mr-1"></i>Home
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a href="/products" className="text-berryfy-primary no-underline hover:underline">
              <i className="bi bi-box-seam mr-1"></i>Products
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-700" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="relative flex items-center justify-center bg-slate-50 p-6">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  className="h-[min(60vw,500px)] max-h-[500px] w-full object-contain"
                  alt={product.name}
                />
              ) : (
                <div 
                  className="flex h-[min(60vw,500px)] max-h-[500px] w-full items-center justify-center bg-slate-100"
                >
                  <i className="bi bi-image text-7xl text-slate-300"></i>
                </div>
              )}
              
              {!isInStock && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs">
                  <span className="inline-flex items-center rounded-full bg-red-600 px-4 py-2 text-base font-semibold text-white shadow-lg">
                    <i className="bi bi-exclamation-triangle mr-2"></i>Out of Stock
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="h-full">
            <h1 className="mb-2 text-3xl font-bold text-slate-900">{product.name}</h1>
            
            <div className="mb-4">
              <span className="text-sm text-slate-500">SKU: {product.sku}</span>
            </div>

            <div className="mb-6">
              <span className="text-4xl font-bold text-berryfy-primary">
                ${product.price.toFixed(2)}
              </span>
            </div>

            <div className="mb-6">
              <h5 className="mb-2 text-base font-semibold text-slate-900">Description</h5>
              <p className="text-base leading-relaxed text-slate-600">{product.description}</p>
            </div>

            <ProductPurchasePanel
              productId={product.id}
              price={product.price}
              stockQuantity={product.stockQuantity}
              reservedStock={product.reservedStock}
              lowStockThreshold={product.lowStockThreshold}
              isActive={product.isActive}
              wishlistSlot={
                <WishlistButton
                  productId={product.id}
                  size="md"
                  variant="button"
                  className="w-full"
                  returnUrl={`/products/${product.id}`}
                />
              }
            />

            <div className="mt-6 border-t border-slate-200 pt-6">
              <h6 className="mb-3 text-sm font-semibold text-slate-900">Product Features</h6>
              <ul className="space-y-2 text-sm text-slate-600">
                <li className="flex items-center">
                  <i className="bi bi-check-circle mr-2 text-emerald-600"></i>
                  High quality materials
                </li>
                <li className="flex items-center">
                  <i className="bi bi-check-circle mr-2 text-emerald-600"></i>
                  Fast shipping available
                </li>
                <li className="flex items-center">
                  <i className="bi bi-check-circle mr-2 text-emerald-600"></i>
                  30-day return policy
                </li>
                <li className="flex items-center">
                  <i className="bi bi-check-circle mr-2 text-emerald-600"></i>
                  Customer support included
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/products"
          className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
        >
          <i className="bi bi-arrow-left mr-2"></i>Back to Products
        </Link>
      </div>
    </div>
  );
}
