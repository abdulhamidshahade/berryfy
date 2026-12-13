import { CartDto, CartStatus } from "../../types/cart";
import { proceedToCheckout } from "../../lib/actions/cart-actions";
import ClearCartButton from "./ClearCartButton";
import Link from "next/link";

interface CartSummaryProps {
  cart: CartDto;
}

export default function CartSummary({ cart }: CartSummaryProps) {
  const hasItems = cart.cartItems && cart.cartItems.length > 0;
  const itemCount = cart.cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const isActiveCart = cart.status === CartStatus.Active;
  const isPendingPayment = cart.status === CartStatus.PendingPayment;

  return (
    <div className="sticky top-6 rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 px-5 py-4">
        <h5 className="mb-0 text-base font-semibold text-slate-900">
          <i className="bi bi-receipt mr-2 text-berryfy-primary"></i>
          Order Summary
        </h5>
      </div>
      <div className="p-5">
        <div className="mb-2 flex justify-between text-sm text-slate-600">
          <span>Items ({itemCount}):</span>
          <span className="font-medium text-slate-900">${cart.subTotal.toFixed(2)}</span>
        </div>

        {cart.discountTotal > 0 && (
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-emerald-600">Discounts:</span>
            <span className="font-medium text-emerald-600">-${cart.discountTotal.toFixed(2)}</span>
          </div>
        )}

        <div className="mb-2 flex justify-between text-sm text-slate-600">
          <span>Tax:</span>
          <span className="font-medium text-slate-900">${cart.taxAmount.toFixed(2)}</span>
        </div>

        <hr className="my-4 border-slate-200" />

        <div className="mb-4 flex items-center justify-between">
          <strong className="text-slate-900">Total:</strong>
          <strong className="text-xl font-bold text-berryfy-primary">${cart.total.toFixed(2)}</strong>
        </div>

        {hasItems ? (
          <div className="grid gap-2.5">
            {isActiveCart ? (
              <>
                <form action={proceedToCheckout}>
                  <button
                    type="submit"
                    className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white transition"
                  >
                    <i className="bi bi-credit-card mr-2"></i>
                    Proceed to Checkout
                  </button>
                </form>
                
                <ClearCartButton />
              </>
            ) : isPendingPayment ? (
              <>
                <Link 
                  href="/checkout"
                  className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 text-base font-medium text-white no-underline shadow-sm transition hover:bg-emerald-700"
                >
                  <i className="bi bi-arrow-right-circle mr-2"></i>
                  Continue to Payment
                </Link>
                <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-800">
                  <i className="bi bi-info-circle mr-1.5"></i>
                  Your order is awaiting payment. You can still modify items.
                </div>
              </>
            ) : (
              <div className="text-center">
                <button
                  type="button"
                  className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-lg bg-slate-200 px-5 py-3 text-base font-medium text-slate-500"
                  disabled
                >
                  <i className="bi bi-lock mr-2"></i>
                  Cart Completed
                </button>
                <small className="mt-2 block text-xs text-slate-500">
                  This cart has been completed
                </small>
              </div>
            )}
          </div>
        ) : (
          <div className="py-4 text-center text-slate-500">
            <i className="bi bi-cart-x mb-2 block text-3xl opacity-50"></i>
            <p className="mb-0 font-medium">Your cart is empty</p>
            <small className="text-xs">Add some products to get started</small>
          </div>
        )}

        {cart.discountTotal > 0 && (
          <div className="mt-4 rounded-lg bg-emerald-50 p-2.5">
            <div className="text-center text-sm">
              <i className="bi bi-piggy-bank-fill mr-1.5 text-emerald-600"></i>
              <span className="font-semibold text-emerald-700">
                You&apos;re saving ${cart.discountTotal.toFixed(2)}!
              </span>
            </div>
          </div>
        )}

        {cart.cartCoupons && cart.cartCoupons.length > 0 && (
          <div className="mt-4">
            <small className="block text-xs font-medium text-slate-500">Applied coupons:</small>
            {cart.cartCoupons.map((coupon) => (
              <div key={coupon.id} className="mt-1 flex justify-between text-xs">
                <span className="text-emerald-600">{coupon.description}</span>
                <span className="font-medium text-emerald-600">-${coupon.discountAmount.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
} 