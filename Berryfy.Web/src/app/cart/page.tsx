import { unstable_rethrow } from 'next/navigation';
import { getCart } from '../../lib/actions/cart-actions';
import { getProducts } from '../../lib/actions/product-actions';
import CartItem from '../../components/cart/CartItem';
import CartSummary from '../../components/cart/CartSummary';
import CouponSection from '../../components/cart/CouponSection';
import ClearCartButton from '../../components/cart/ClearCartButton';
import CartStatusIndicator, { CartStatusMessage } from '../../components/cart/CartStatus';
import { ProductDto } from '../../types/product';
import { CartStatus } from '../../types/cart';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function CartPage({
  searchParams,
}: {
  searchParams: Promise<{ confirm_clear?: string; error?: string; couponError?: string; code?: string }>;
}) {
  try {
    return await loadCartPage({
      searchParams,
    });
  } catch (error) {
    unstable_rethrow(error);
    console.error('Error loading cart page:', error);
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <i className="bi bi-exclamation-triangle mb-3 block text-5xl text-red-500"></i>
          <h2 className="mb-2 text-2xl font-bold text-slate-900">Error Loading Cart</h2>
          <p className="mb-6 text-slate-500">
            {error instanceof Error ? error.message : 'An unexpected error occurred'}
          </p>
          <div className="flex justify-center gap-3">
            <Link
              href="/products"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
            >
              <i className="bi bi-arrow-left mr-2"></i>
              Continue Shopping
            </Link>
            <Link
              href="/cart"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
            >
              <i className="bi bi-arrow-clockwise mr-2"></i>
              Refresh Page
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

async function loadCartPage({
  searchParams,
}: {
  searchParams: Promise<{ confirm_clear?: string; error?: string; couponError?: string; code?: string }>;
}) {
  const cart = await getCart();
  const allProducts = await getProducts();

  if (!cart) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center">
          <i className="bi bi-cart-x mb-3 block text-5xl text-slate-400"></i>
          <h2 className="mb-2 text-2xl font-bold text-slate-900">Unable to load cart</h2>
          <p className="mb-6 text-slate-500">Please try refreshing the page</p>
          <Link
            href="/products"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
          >
            <i className="bi bi-arrow-left mr-2"></i>
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const productMap = new Map<number, ProductDto>();
  allProducts.forEach(product => {
    productMap.set(product.id, product);
  });

  const search = await searchParams;
  const hasItems = cart.cartItems && cart.cartItems.length > 0;
  const showClearConfirm = search.confirm_clear === 'true';
  const errorMessage = search.error;
  const couponError = search.couponError ? decodeURIComponent(search.couponError) : undefined;
  const isActiveCart = cart.status === CartStatus.Active;
  const isPendingPayment = cart.status === CartStatus.PendingPayment;
  const isEditable = isActiveCart || isPendingPayment; // Can edit both Active and PendingPayment carts

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <Link href="/" className="text-berryfy-primary no-underline hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href="/products" className="text-berryfy-primary no-underline hover:underline">
              Products
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-slate-700" aria-current="page">
            Shopping Cart
          </li>
        </ol>
      </nav>

      {errorMessage && (
        <div
          className="mb-6 flex items-start justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          role="alert"
        >
          <div className="flex items-center">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            <span>{decodeURIComponent(errorMessage)}</span>
          </div>
          <Link
            href="/cart"
            className="shrink-0 rounded p-0.5 text-amber-700 opacity-70 transition hover:opacity-100"
            aria-label="Close"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </Link>
        </div>
      )}

      <CartStatusMessage status={cart.status} className="mb-6" />

      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="mb-0 flex flex-wrap items-center gap-2.5 text-2xl font-bold text-slate-900 sm:text-3xl">
          <i className="bi bi-cart3 text-berryfy-primary"></i>
          Shopping Cart
          {hasItems && (
            <span className="inline-flex items-center rounded-full bg-berryfy-primary px-3 py-0.5 text-sm font-semibold text-white">
              {cart.cartItems.reduce((sum, item) => sum + item.quantity, 0)} items
            </span>
          )}
          <CartStatusIndicator status={cart.status} />
        </h1>
        <Link
          href="/products"
          className="inline-flex shrink-0 items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
        >
          <i className="bi bi-arrow-left mr-2"></i>
          Continue Shopping
        </Link>
      </div>

      {showClearConfirm && hasItems && isActiveCart && (
        <div className="mb-6">
          <ClearCartButton showConfirm={true} />
        </div>
      )}

      {hasItems ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-6">
              {cart.cartItems.map((item) => {
                const product = productMap.get(item.productId);
                if (!product) {
                  return (
                    <div key={item.id} className="mb-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                        <i className="bi bi-exclamation-triangle mr-2"></i>
                        Product not found (ID: {item.productId})
                      </div>
                    </div>
                  );
                }
                return (
                  <CartItem
                    key={item.id}
                    item={item}
                    product={product}
                    disabled={!isEditable}
                  />
                );
              })}
            </div>

            {isEditable && (
              <CouponSection
                appliedCoupons={cart.cartCoupons || []}
                couponError={couponError}
                initialCode={search.code}
              />
            )}
          </div>

          <div className="lg:col-span-4">
            <CartSummary cart={cart} />

            {!isEditable && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                <i className="bi bi-info-circle mb-2 block text-2xl text-slate-400"></i>
                <p className="mb-0 text-sm text-slate-500">
                  This cart has been completed and cannot be modified.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="py-16 text-center">
          <i className="bi bi-cart-x mb-4 block text-7xl text-slate-300"></i>
          <h2 className="mb-2 text-2xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="mb-6 text-slate-500">
            Looks like you haven&apos;t added any items to your cart yet.
          </p>
          <Link
            href="/products"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white no-underline transition"
          >
            <i className="bi bi-bag-plus mr-2"></i>
            Start Shopping
          </Link>
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <Link
          href="/products"
          className="inline-flex items-center text-sm font-medium text-berryfy-primary no-underline hover:underline"
        >
          <i className="bi bi-arrow-left mr-2"></i>
          Back to Products
        </Link>
      </div>
    </div>
  );
}
