import { PaginationDto } from '../../types/pagination';

interface PaginationProps {
  pagination: PaginationDto<any>;
  currentPage: number;
  baseUrl: string;
  searchParams?: Record<string, string>;
}

export default function Pagination({ pagination, currentPage, baseUrl, searchParams = {} }: PaginationProps) {
  if (pagination.totalPages <= 1) {
    return null;
  }

  const createPageUrl = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page.toString());
    return `${baseUrl}?${params.toString()}`;
  };

  const baseLinkClass =
    'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-berryfy-primary';
  const activeLinkClass =
    'inline-flex h-8 min-w-8 items-center justify-center rounded-lg border border-berryfy-primary bg-berryfy-primary px-2.5 text-sm font-semibold text-white shadow-xs';

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(pagination.totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    // First page
    if (startPage > 1) {
      pages.push(
        <li key="first">
          <a className={baseLinkClass} href={createPageUrl(1)} aria-label="First page">
            <i className="bi bi-chevron-double-left text-xs"></i>
          </a>
        </li>
      );
    }

    // Previous page
    if (pagination.hasPreviousPage) {
      pages.push(
        <li key="prev">
          <a className={baseLinkClass} href={createPageUrl(currentPage - 1)} aria-label="Previous page">
            <i className="bi bi-chevron-left text-xs"></i>
          </a>
        </li>
      );
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <li key={i}>
          <a
            className={i === currentPage ? activeLinkClass : baseLinkClass}
            href={createPageUrl(i)}
            aria-current={i === currentPage ? 'page' : undefined}
          >
            {i}
          </a>
        </li>
      );
    }

    // Next page
    if (pagination.hasNextPage) {
      pages.push(
        <li key="next">
          <a className={baseLinkClass} href={createPageUrl(currentPage + 1)} aria-label="Next page">
            <i className="bi bi-chevron-right text-xs"></i>
          </a>
        </li>
      );
    }

    // Last page
    if (endPage < pagination.totalPages) {
      pages.push(
        <li key="last">
          <a className={baseLinkClass} href={createPageUrl(pagination.totalPages)} aria-label="Last page">
            <i className="bi bi-chevron-double-right text-xs"></i>
          </a>
        </li>
      );
    }

    return pages;
  };

  return (
    <div className="mt-6 flex flex-col items-center justify-between gap-3 sm:flex-row">
      <div className="text-sm text-slate-500">
        Showing {pagination.firstItemOnPage} to {pagination.lastItemOnPage} of {pagination.totalCount} products
      </div>

      <nav aria-label="Product pagination">
        <ul className="mb-0 flex list-none flex-wrap items-center gap-1 p-0">
          {renderPageNumbers()}
        </ul>
      </nav>
    </div>
  );
}
