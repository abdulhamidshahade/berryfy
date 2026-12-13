"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition } from "react";
import { addToCart } from '../../lib/actions/cart-actions';
import { useCart } from './CartProvider';

interface AddToCartFormProps {
  productId: number;
  availableStock: number;
  isInStock: boolean;
  unitPrice?: number;
  showQuantitySelector?: boolean;
  buttonText?: string;
  buttonSize?: 'sm' | 'lg';
  className?: string;
  onPendingQuantityChange?: (pendingQuantity: number) => void;
}

export default function AddToCartForm({
  productId,
  availableStock,
  isInStock,
  unitPrice = 0,
  showQuantitySelector = false,
  buttonText,
  buttonSize = 'lg',
  className = "btn-berryfy inline-flex w-full items-center justify-center rounded-lg font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50",
  onPendingQuantityChange,
}: AddToCartFormProps) {
  const cart = useCart();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const [confirmedQuantity, setConfirmedQuantity] = useState(0);
  const [pendingQuantity, addPendingQuantity] = useOptimistic(
    confirmedQuantity,
    (state: number, quantity: number) => state + quantity
  );

  const effectiveAvailable = Math.max(0, availableStock - pendingQuantity);
  const effectiveInStock = isInStock && effectiveAvailable > 0;

  const lastReportedRef = useRef<number | null>(null);
  useEffect(() => {
    if (lastReportedRef.current === pendingQuantity) return;
    lastReportedRef.current = pendingQuantity;
    onPendingQuantityChange?.(pendingQuantity);
  }, [pendingQuantity, onPendingQuantityChange]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const formData = new FormData(e.currentTarget);
    const quantity = parseInt(formData.get("quantity") as string, 10) || 1;

    if (quantity > effectiveAvailable) {
      setError(`Only ${effectiveAvailable} left in stock`);
      return;
    }

    startTransition(async () => {
      addPendingQuantity(quantity);
      cart.addOptimistic(quantity, unitPrice * quantity);
      try {
        const updatedCart = await addToCart(formData);
        setConfirmedQuantity((prev) => prev + quantity);
        cart.confirm(updatedCart);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add item to cart");
      }
    });
  }

  const sizeClasses =
    buttonSize === 'lg'
      ? 'px-5 py-2.5 text-base'
      : buttonSize === 'sm'
      ? 'px-3 py-1.5 text-xs'
      : 'px-4 py-2 text-sm';
  const buttonClassName = `${className} ${sizeClasses}`;
  const buttonLabel = isPending
    ? 'Adding...'
    : (buttonText || (!effectiveInStock ? 'Out of Stock' : 'Add to Cart'));

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <input type="hidden" name="productId" value={productId} />

      {showQuantitySelector && effectiveInStock ? (
        <div className="mb-3 grid grid-cols-12 gap-2.5">
          <div className="col-span-4">
            <label htmlFor={`quantity-${productId}`} className="mb-1 block text-xs font-medium text-slate-700">
              Quantity:
            </label>
            <input
              type="number"
              name="quantity"
              id={`quantity-${productId}`}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100"
              defaultValue={1}
              min={1}
              max={Math.max(1, Math.min(20, effectiveAvailable))}
            />
          </div>
          <div className="col-span-8 flex items-end">
            <button
              type="submit"
              className={buttonClassName}
              disabled={!effectiveInStock || isPending}
            >
              <i className="bi bi-cart-plus mr-1.5"></i>
              {buttonLabel}
            </button>
          </div>
          {error && (
            <div className="col-span-12">
              <div className="mt-1 text-xs text-red-600">{error}</div>
            </div>
          )}
        </div>
      ) : (
        <>
          <input type="hidden" name="quantity" value="1" />
          <button
            type="submit"
            className={buttonClassName}
            disabled={!effectiveInStock || isPending}
          >
            <i className="bi bi-cart-plus mr-1.5"></i>
            {buttonLabel}
          </button>
          {error && <div className="mt-1 text-xs text-red-600">{error}</div>}
        </>
      )}
    </form>
  );
}