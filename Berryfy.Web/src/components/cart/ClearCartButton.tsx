import { clearCart } from "../../lib/actions/cart-actions";
import Link from "next/link";

interface ClearCartButtonProps {
  showConfirm?: boolean;
}

export default function ClearCartButton({ showConfirm = false }: ClearCartButtonProps) {
  if (showConfirm) {
    return (
      <div className="rounded-xl border border-red-300 bg-white shadow-sm">
        <div className="p-5 text-center">
          <h5 className="mb-2 text-lg font-semibold text-red-600">
            <i className="bi bi-exclamation-triangle mr-2"></i>
            Clear Cart?
          </h5>
          <p className="mb-4 text-sm text-slate-600">
            Are you sure you want to remove all items from your cart? This action cannot be undone.
          </p>
          <div className="flex justify-center gap-2.5">
            <form action={clearCart} className="inline">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                <i className="bi bi-trash mr-2"></i>
                Yes, Clear Cart
              </button>
            </form>
            <Link
              href="/cart"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Link
      href="/cart?confirm_clear=true"
      className="inline-flex w-full items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 no-underline transition hover:bg-red-50"
    >
      <i className="bi bi-trash mr-2"></i>
      Clear Cart
    </Link>
  );
} 