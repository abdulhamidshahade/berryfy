import { quickAddToWishlist, quickRemoveFromWishlist, isProductInWishlist } from '../../lib/actions/wishlist-actions';
import { getCurrentUser } from '../../lib/actions/auth-actions';

interface WishlistButtonProps {
  productId: number;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'button' | 'icon';
  className?: string;
  returnUrl?: string;
}

export default async function WishlistButton({ 
  productId, 
  size = 'md', 
  variant = 'button',
  className = '',
  returnUrl
}: WishlistButtonProps) {
  
  const user = await getCurrentUser();
  
  const baseBtn = 'inline-flex items-center justify-center rounded-lg font-medium no-underline transition';

  if (!user) {
    return (
      <a 
        href={`/auth/login?redirectTo=${returnUrl || `/products/${productId}`}`}
        className={`${baseBtn} border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 ${getSizeClass(size)} ${className}`}
        title="Login to add to wishlist"
      >
        {variant === 'icon' ? (
          <i className="bi bi-heart"></i>
        ) : (
          <>
            <i className="bi bi-heart mr-1.5"></i>
            Add to Wishlist
          </>
        )}
      </a>
    );
  }

  const inWishlist = await isProductInWishlist(productId);

  if (inWishlist) {
    return (
      <form action={quickRemoveFromWishlist} className="inline">
        <input type="hidden" name="productId" value={productId} />
        {returnUrl && <input type="hidden" name="returnUrl" value={returnUrl} />}
        <button 
          type="submit" 
          className={`${baseBtn} bg-emerald-600 text-white hover:bg-emerald-700 ${getSizeClass(size)} ${className}`}
          title="Remove from wishlist"
        >
          {variant === 'icon' ? (
            <i className="bi bi-heart-fill"></i>
          ) : (
            <>
              <i className="bi bi-heart-fill mr-1.5"></i>
              Remove from Wishlist
            </>
          )}
        </button>
      </form>
    );
  }

  return (
    <form action={quickAddToWishlist} className="inline">
      <input type="hidden" name="productId" value={productId} />
      {returnUrl && <input type="hidden" name="returnUrl" value={returnUrl} />}
      <button 
        type="submit" 
        className={`${baseBtn} border border-red-300 bg-white text-red-600 hover:bg-red-50 ${getSizeClass(size)} ${className}`}
        title="Add to wishlist"
      >
        {variant === 'icon' ? (
          <i className="bi bi-heart"></i>
        ) : (
          <>
            <i className="bi bi-heart mr-1.5"></i>
            Add to Wishlist
          </>
        )}
      </button>
    </form>
  );
}

function getSizeClass(size: 'sm' | 'md' | 'lg'): string {
  switch (size) {
    case 'sm':
      return 'px-3 py-1.5 text-xs';
    case 'lg':
      return 'px-5 py-2.5 text-base';
    default:
      return 'px-4 py-2 text-sm';
  }
} 