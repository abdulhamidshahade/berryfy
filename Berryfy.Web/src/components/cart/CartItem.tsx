import { CartItemDto } from "../../types/cart";
import { ProductDto } from "../../types/product";
import { removeFromCart } from "../../lib/actions/cart-actions";
import QuantitySelector from "./QuantitySelector";

interface CartItemProps {
  item: CartItemDto;
  product: ProductDto;
  disabled?: boolean;
}

export default function CartItem({ item, product, disabled = false }: CartItemProps) {
  const itemTotal = item.quantity * item.unitPrice;
  
  const isOutOfStock = product.stockQuantity <= product.reservedStock;
  const maxQuantity = product.stockQuantity - product.reservedStock;

  return (
    <div className={`mb-3 rounded-xl border border-slate-200 bg-white shadow-sm ${disabled ? 'opacity-75' : ''}`}>
      <div className="p-4 sm:p-5">
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-12">
          <div className="md:col-span-2">
            <div className="flex justify-center">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="max-h-20 w-auto rounded-lg object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-slate-100">
                  <i className="bi bi-image text-slate-400"></i>
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-4">
            <h6 className="mb-1 text-base font-semibold text-slate-900">{product.name}</h6>
            <p className="mb-1 text-xs text-slate-500">SKU: {product.sku}</p>
            <p className="mb-0 font-bold text-berryfy-primary">${item.unitPrice.toFixed(2)}</p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {isOutOfStock && (
                <span className="inline-flex items-center rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                  Out of Stock
                </span>
              )}
              {disabled && (
                <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  Read Only
                </span>
              )}
            </div>
          </div>

          <div className="md:col-span-3">
            {disabled ? (
              <div>
                <span className="font-semibold text-slate-800">Quantity: {item.quantity}</span>
                <br />
                <small className="text-xs text-slate-500">
                  Cart is not active
                </small>
              </div>
            ) : (
              <>
                <QuantitySelector
                  productId={item.productId}
                  currentQuantity={item.quantity}
                  maxQuantity={maxQuantity}
                  isOutOfStock={isOutOfStock}
                />
                <small className="mt-1 block text-xs text-slate-500">
                  Max: {maxQuantity} available
                </small>
              </>
            )}
          </div>

          <div className="md:col-span-2">
            <div className="text-left md:text-right">
              <p className="mb-0 font-bold text-slate-900">${itemTotal.toFixed(2)}</p>
              <small className="text-xs text-slate-500">
                {item.quantity} × ${item.unitPrice.toFixed(2)}
              </small>
            </div>
          </div>

          <div className="md:col-span-1 flex md:justify-end">
            {disabled ? (
              <div className="text-center">
                <i className="bi bi-lock text-slate-400" title="Cart is not active"></i>
              </div>
            ) : (
              <form action={removeFromCart} className="inline">
                <input type="hidden" name="productId" value={item.productId} />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 hover:border-red-300"
                  title="Remove item"
                >
                  <i className="bi bi-trash"></i>
                </button>
              </form>
            )}
          </div>
        </div>

        {!disabled && product.stockQuantity <= product.lowStockThreshold && !isOutOfStock && (
          <div className="mt-3">
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              <i className="bi bi-exclamation-triangle mr-1.5"></i>
              Only {product.stockQuantity - product.reservedStock} left in stock!
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 