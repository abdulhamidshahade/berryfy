"use client";

import { useState } from "react";
import Link from "next/link";
import AddToCartForm from "../cart/AddToCartForm";

interface ProductPurchasePanelProps {
  productId: number;
  price: number;
  stockQuantity: number;
  reservedStock: number;
  lowStockThreshold: number;
  isActive: boolean;
  /**
   * WishlistButton fetches the current user/wishlist state server-side, so it
   * has to be rendered by the (Server Component) page and passed in here
   * rather than imported directly into this client component.
   */
  wishlistSlot: React.ReactNode;
}

export default function ProductPurchasePanel({
  productId,
  price,
  stockQuantity,
  reservedStock,
  lowStockThreshold,
  isActive,
  wishlistSlot,
}: ProductPurchasePanelProps) {
  // Quantity added to the cart from this page so far this session, so the
  // Availability/Stock badges below decrement instantly on "Add to Cart"
  // instead of waiting on a server round-trip / page reload.
  const [pendingAdded, setPendingAdded] = useState(0);

  const displayStockQuantity = Math.max(0, stockQuantity - pendingAdded);
  const availableStock = stockQuantity - reservedStock;
  const displayAvailableStock = Math.max(0, availableStock - pendingAdded);
  const isInStock = isActive && availableStock > 0;

  const stockStatus =
    displayStockQuantity <= lowStockThreshold
      ? "danger"
      : displayStockQuantity <= lowStockThreshold * 2
      ? "warning"
      : "success";

  const stockIcon =
    stockStatus === "danger"
      ? "bi-exclamation-triangle-fill"
      : stockStatus === "warning"
      ? "bi-exclamation-circle-fill"
      : "bi-check-circle-fill";

  const stockBadgeClass =
    stockStatus === "danger"
      ? "bg-red-100 text-red-700"
      : stockStatus === "warning"
      ? "bg-amber-100 text-amber-800"
      : "bg-emerald-100 text-emerald-700";

  return (
    <>
      <div className="mb-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <h6 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Availability
            </h6>
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${stockBadgeClass}`}>
              <i className={`bi ${stockIcon} mr-1.5`}></i>
              {stockStatus === "success"
                ? "In Stock"
                : `Only ${displayStockQuantity} left`}
            </span>
          </div>
          <div>
            <h6 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Stock
            </h6>
            <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
              <i className="bi bi-box-seam mr-1.5"></i>
              {displayAvailableStock} available
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-3">
        <AddToCartForm
          productId={productId}
          availableStock={availableStock}
          isInStock={isInStock}
          unitPrice={price}
          onPendingQuantityChange={setPendingAdded}
          showQuantitySelector={true}
          buttonSize="lg"
          className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
        />

        <div className="grid grid-cols-2 gap-2.5">
          <div>{wishlistSlot}</div>
          <div>
            <Link
              href="#"
              className="inline-flex w-full items-center justify-center rounded-lg border border-sky-300 bg-white px-4 py-2 text-sm font-medium text-sky-700 no-underline transition hover:bg-sky-50"
            >
              <i className="bi bi-share mr-2"></i>Share
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
