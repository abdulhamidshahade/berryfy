import { createProduct } from '../../../../lib/actions/product-actions';
import ProductForm from '../../../../components/product/ProductForm';
import { CategoryService } from '../../../../lib/services/category/service';
import { ICategoryService } from '../../../../lib/services/category/interface';

export const dynamic = 'force-dynamic';

export default async function CreateProductPage() {
  const categoryService: ICategoryService = new CategoryService();
  const categories = await categoryService.getAll();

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
            <i className="bi bi-plus-circle mr-1"></i>Create Product
          </li>
        </ol>
      </nav>

      <ProductForm
        action={createProduct}
        submitText="Create Product"
        isEdit={false}
        categories={categories}
      />
    </div>
  );
}
