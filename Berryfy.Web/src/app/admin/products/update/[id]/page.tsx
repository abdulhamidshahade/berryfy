import { notFound } from 'next/navigation';
import { updateProduct, getProduct } from '../../../../../lib/actions/product-actions';
import ProductForm from '../../../../../components/product/ProductForm';
import { ICategoryService } from '../../../../../lib/services/category/interface';
import { CategoryService } from '../../../../../lib/services/category/service';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params;
  const productId = parseInt(id as string);

  if (isNaN(productId)) {
    notFound();
  }

  const product = await getProduct(productId);

  if (!product) {
    notFound();
  }

  const categoryService: ICategoryService = new CategoryService();
  const categories = await categoryService.getAll();

  async function handleUpdateProduct(formData: FormData) {
    'use server';
    const existingProduct = await getProduct(parseInt(formData.get('id') as string));
    await updateProduct(formData, existingProduct!.imageUrl);
  }

  return (
    <div className="space-y-6">
      <nav aria-label="breadcrumb">
        <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <li>
            <a
              href="/admin"
              className="inline-flex items-center text-berryfy-primary transition hover:underline"
            >
              <i className="bi bi-house-door mr-1"></i>Admin
            </a>
          </li>
          <li className="text-slate-300">/</li>
          <li>
            <a
              href="/admin/products"
              className="inline-flex items-center text-berryfy-primary transition hover:underline"
            >
              <i className="bi bi-box-seam mr-1"></i>Products
            </a>
          </li>
          <li className="text-slate-300">/</li>
          <li className="inline-flex items-center font-medium text-slate-700" aria-current="page">
            <i className="bi bi-pencil-square mr-1"></i>Edit: {product.name}
          </li>
        </ol>
      </nav>

      <ProductForm
        product={product}
        action={handleUpdateProduct}
        submitText="Update Product"
        isEdit={true}
        categories={categories}
      />
    </div>
  );
}
