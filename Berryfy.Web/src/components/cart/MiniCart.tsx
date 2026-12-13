"use client";

import Link from 'next/link';
import { formatCurrency } from '../../lib/utils/formatCurrency';
import { useCart } from './CartProvider';

export default function MiniCart() {
  const { itemCount, total } = useCart();
  const hasItems = itemCount > 0;
  const totalPrice = formatCurrency(total || 0);

  return (
    <Link
      href="/cart"
      className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-3 py-1.5 text-sm font-medium text-white no-underline transition hover:bg-white/15"
    >
      <span className="relative inline-flex flex-col items-center leading-none">
        <i className="bi bi-cart3 text-base"></i>
        <small className="mt-0.5 text-[11px] font-semibold">{totalPrice}</small>
        {hasItems && (
          <span className="absolute -top-1.5 -right-2.5 inline-flex min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
            {itemCount > 99 ? '99+' : itemCount}
          </span>
        )}
      </span>
      <span className="ml-1 hidden md:inline">
        Cart{hasItems && ` (${itemCount})`}
      </span>
    </Link>
  );
}