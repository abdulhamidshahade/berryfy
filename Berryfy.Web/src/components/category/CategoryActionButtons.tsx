import Link from 'next/link';

interface Props {
  categoryId: number;
  editDisabled?: boolean;
}

export default function CategoryActionButtons({ categoryId, editDisabled = false }: Props) {
  return (
    <div className="inline-flex overflow-hidden rounded-lg border border-slate-200 shadow-xs" role="group">
      {editDisabled ? (
        <button
          type="button"
          disabled
          className="inline-flex cursor-not-allowed items-center justify-center bg-white px-2.5 py-1.5 text-xs font-medium text-berryfy-primary opacity-40"
          title="Editing categories is disabled"
        >
          <i className="bi bi-pencil"></i>
        </button>
      ) : (
        <Link
          href={`/admin/categories/update/${categoryId}`}
          className="inline-flex items-center justify-center bg-white px-2.5 py-1.5 text-xs font-medium text-berryfy-primary no-underline transition hover:bg-indigo-50"
          title="Edit Category"
        >
          <i className="bi bi-pencil"></i>
        </Link>
      )}
      <Link 
        href={`/admin/categories/delete/${categoryId}`}
        className="inline-flex items-center justify-center border-l border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 no-underline transition hover:bg-red-50"
        title="Delete Category"
      >
        <i className="bi bi-trash"></i>
      </Link>
    </div>
  );
} 