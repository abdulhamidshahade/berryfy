"use client";

import { useState } from "react";
import { ProductDto } from "../../types/product";
import Link from "next/link";
import AddToCartForm from "../cart/AddToCartForm";

interface ProductCardProps {
  product: ProductDto;
  showAdminActions?: boolean;
  /** When true with showAdminActions, Edit is disabled (read-only catalog). */
  catalogMutationsDisabled?: boolean;
  onDelete?: (id: number) => void;
}

export default function ProductCard({
  product,
  showAdminActions = false,
  catalogMutationsDisabled = false,
}: ProductCardProps) {
  const displayName = product.name.replace(/\s*\([^)]*\)\s*/g, " ").trim();

  const [pendingAdded, setPendingAdded] = useState(0);
  const displayStockQuantity = Math.max(0, product.stockQuantity - pendingAdded);

  const stockStatus =
    displayStockQuantity <= product.lowStockThreshold
      ? "danger"
      : displayStockQuantity <= product.lowStockThreshold * 2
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
    <div className="h-full">
      <div className="hover-lift relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {product.imageUrl && (
          <div className="h-52 overflow-hidden bg-slate-50 p-2">
            <img
              src={product.imageUrl}
              className="h-full w-full object-contain object-center"
              alt={product.name}
            />
          </div>
        )}

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {!showAdminActions && (
            <Link
              href={`/products/${product.id}`}
              className="absolute inset-0 z-0"
              aria-label={`View ${displayName}`}
            />
          )}

          <div className="mb-1.5 flex items-start justify-between gap-2">
            <h5 className="mb-0 text-base font-semibold text-slate-900">{displayName}</h5>
            {!product.isActive && (
              <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                Inactive
              </span>
            )}
          </div>

          <p className="mb-2 text-xs text-slate-500">
            SKU: {product.sku}
          </p>

          <p className="mb-4 flex-1 text-sm text-slate-600 line-clamp-3">{product.description}</p>

          <div className="mb-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xl font-bold text-berryfy-primary">
                ${product.price.toFixed(2)}
              </span>
              <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${stockBadgeClass}`}>
                <i className={`bi ${stockIcon} mr-1`}></i>
                {stockStatus === "success"
                  ? "In Stock"
                  : `Only ${displayStockQuantity} left`}
              </span>
            </div>

            {showAdminActions && (
              <div className="mb-2 flex gap-1">
                <small className="text-xs text-slate-500">
                  Reserved: {product.reservedStock} | Low Stock Alert:{" "}
                  {product.lowStockThreshold}
                </small>
              </div>
            )}
          </div>

          <div className="relative z-10 flex items-center gap-2">
            {showAdminActions ? (
              <>
                {catalogMutationsDisabled ? (
                  <button
                    type="button"
                    disabled
                    className="inline-flex flex-1 cursor-not-allowed items-center justify-center rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-700 opacity-50"
                    title="Editing products is disabled"
                  >
                    <i className="bi bi-pencil-square mr-1"></i>Edit
                  </button>
                ) : (
                  <a
                    href={`/admin/products/update/${product.id}`}
                    className="inline-flex flex-1 items-center justify-center rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-700 no-underline transition hover:bg-amber-50"
                  >
                    <i className="bi bi-pencil-square mr-1"></i>Edit
                  </a>
                )}
                <a
                  href={`/admin/products/delete/${product.id}`}
                  className="inline-flex flex-1 items-center justify-center rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-600 no-underline transition hover:bg-red-50"
                >
                  <i className="bi bi-trash mr-1"></i>Delete
                </a>
              </>
            ) : (
              <>
                <div className="flex-1">
                  <AddToCartForm
                    productId={product.id}
                    availableStock={product.stockQuantity - product.reservedStock}
                    isInStock={product.isActive && product.stockQuantity > product.reservedStock}
                    unitPrice={product.price}
                    onPendingQuantityChange={setPendingAdded}
                    buttonSize="sm"
                    className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>
                <Link
                  href={`/products/${product.id}`}
                  className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 no-underline transition hover:bg-slate-50"
                >
                  <i className="bi bi-eye mr-1"></i>View
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
