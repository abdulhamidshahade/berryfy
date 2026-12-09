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
    <div className="container py-4">
      <nav aria-label="breadcrumb" className="mb-4">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <a href="/" className="text-decoration-none">
              <i className="bi bi-house-door me-1"></i>Home
            </a>
          </li>
          <li className="breadcrumb-item">
            <a href="/products" className="text-decoration-none">
              <i className="bi bi-box-seam me-1"></i>Products
            </a>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="row">
        <div className="col-lg-6 mb-4">
          <div className="card shadow-sm">
            <div className="position-relative">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  className="card-img-top"
                  alt={product.name}
                  style={{ maxHeight: '500px', height: 'min(60vw, 500px)', objectFit: 'contain' }}
                />
              ) : (
                <div 
                  className="card-img-top bg-light d-flex align-items-center justify-content-center"
                  style={{ maxHeight: '500px', height: 'min(60vw, 500px)' }}
                >
                  <i className="bi bi-image display-1 text-muted"></i>
                </div>
              )}
              
              {!isInStock && (
                <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-dark bg-opacity-50">
                  <span className="badge bg-danger fs-5 px-3 py-2">
                    <i className="bi bi-exclamation-triangle me-2"></i>Out of Stock
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="h-100">
            <h1 className="h2 fw-bold mb-3">{product.name}</h1>
            
            <div className="mb-3">
              <span className="text-muted">SKU: {product.sku}</span>
            </div>

            <div className="mb-4">
              <span className="fs-1 text-primary fw-bold">
                ${product.price.toFixed(2)}
              </span>
            </div>

            <div className="mb-4">
              <h5>Description</h5>
              <p className="lead">{product.description}</p>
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
                  className="w-100"
                  returnUrl={`/products/${product.id}`}
                />
              }
            />

            <div className="mt-4 pt-4 border-top">
              <h6>Product Features</h6>
              <ul className="list-unstyled">
                <li className="mb-2">
                  <i className="bi bi-check-circle text-success me-2"></i>
                  High quality materials
                </li>
                <li className="mb-2">
                  <i className="bi bi-check-circle text-success me-2"></i>
                  Fast shipping available
                </li>
                <li className="mb-2">
                  <i className="bi bi-check-circle text-success me-2"></i>
                  30-day return policy
                </li>
                <li className="mb-2">
                  <i className="bi bi-check-circle text-success me-2"></i>
                  Customer support included
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center mt-5">
        <Link href="/products" className="btn btn-outline-primary">
          <i className="bi bi-arrow-left me-2"></i>Back to Products
        </Link>
      </div>
    </div>
  );
} 