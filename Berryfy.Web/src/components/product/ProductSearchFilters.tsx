import { Dropdown } from '../ui/Dropdown';

interface ProductSearchFiltersProps {
  currentCategory: string;
  currentSort: string;
  currentSearch: string;
  currentPage: number;
  availableCategories?: string[];
}

export default function ProductSearchFilters({ 
  currentCategory, 
  currentSort, 
  currentSearch,
  currentPage,
  availableCategories,
}: ProductSearchFiltersProps) {
  const createFilterUrl = (type: string, value: string, resetPage: boolean = true) => {
    const params = new URLSearchParams();
    
    if (type !== 'category' && currentCategory && currentCategory !== 'all') {
      params.set('category', currentCategory);
    }
    if (type !== 'sort' && currentSort && currentSort !== 'name') {
      params.set('sort', currentSort);
    }
    if (type !== 'search' && currentSearch) {
      params.set('search', currentSearch);
    }
    
    if (type === 'category') {
      if (value !== 'all') params.set('category', value);
    } else if (type === 'sort') {
      if (value !== 'name') params.set('sort', value);
    } else if (type === 'search') {
      if (value) params.set('search', value);
    }
    
    if (resetPage && currentPage > 1) {
      params.set('page', '1');
    }
    
    return `/products${params.toString() ? '?' + params.toString() : ''}`;
  };

  const defaultCategoryNames = [
    'Vegetables & Fruits',
    'Water & Drinks',
    'Snack',
    'Breakfast',
  ];
  const categoryNames =
    availableCategories && availableCategories.length > 0
      ? availableCategories
      : defaultCategoryNames;

  const categories = [
    { value: 'all', label: 'All Categories' },
    ...categoryNames.map((name) => ({ value: name, label: name })),
  ];

  const sortOptions = [
    { value: 'name', label: 'Sort by Name' },
    { value: 'price-low', label: 'Price: Low to High' },
    { value: 'price-high', label: 'Price: High to Low' },
    { value: 'newest', label: 'Newest First' }
  ];

  return (
    <div className="mb-6 rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="md:col-span-2">
            <form action="/products" method="GET" className="flex gap-2">
              <input 
                type="hidden" 
                name="category" 
                value={currentCategory === 'all' ? '' : currentCategory} 
              />
              <input 
                type="hidden" 
                name="sort" 
                value={currentSort === 'name' ? '' : currentSort} 
              />
              <input 
                type="hidden" 
                name="page" 
                value="1" 
              />
              <input
                type="text"
                name="search"
                className="block w-full flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                placeholder="Search products..."
                defaultValue={currentSearch}
              />
              <button
                type="submit"
                className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
                aria-label="Search products"
              >
                <i className="bi bi-search"></i>
              </button>
            </form>
          </div>

          <div>
            <Dropdown
              align="left"
              className="w-full"
              buttonClassName="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
              menuClassName="w-full"
              ariaLabel="Filter by category"
              trigger={
                <>
                  <span>
                    <i className="bi bi-funnel mr-2 text-slate-500"></i>
                    {categories.find(cat => cat.value === (currentCategory || 'all'))?.label}
                  </span>
                  <i className="bi bi-chevron-down ml-2 text-xs text-slate-400"></i>
                </>
              }
            >
              {categories.map(category => {
                const isActive = (currentCategory || 'all') === category.value;
                return (
                  <a
                    key={category.value}
                    role="menuitem"
                    className={`block px-4 py-2 text-sm no-underline transition ${
                      isActive
                        ? 'bg-berryfy-primary/10 font-semibold text-berryfy-primary'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    href={createFilterUrl('category', category.value)}
                  >
                    {category.label}
                  </a>
                );
              })}
            </Dropdown>
          </div>

          <div>
            <Dropdown
              align="left"
              className="w-full"
              buttonClassName="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
              menuClassName="w-full"
              ariaLabel="Sort products"
              trigger={
                <>
                  <span>
                    <i className="bi bi-sort-down mr-2 text-slate-500"></i>
                    {sortOptions.find(opt => opt.value === (currentSort || 'name'))?.label}
                  </span>
                  <i className="bi bi-chevron-down ml-2 text-xs text-slate-400"></i>
                </>
              }
            >
              {sortOptions.map(option => {
                const isActive = (currentSort || 'name') === option.value;
                return (
                  <a
                    key={option.value}
                    role="menuitem"
                    className={`block px-4 py-2 text-sm no-underline transition ${
                      isActive
                        ? 'bg-berryfy-primary/10 font-semibold text-berryfy-primary'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    href={createFilterUrl('sort', option.value)}
                  >
                    {option.label}
                  </a>
                );
              })}
            </Dropdown>
          </div>

          {(currentCategory !== 'all' || currentSort !== 'name' || currentSearch) && (
            <div className="pt-1 text-center md:col-span-2">
              <a
                href="/products"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 no-underline transition hover:bg-slate-50"
              >
                <i className="bi bi-x-circle mr-1.5"></i>
                Clear All Filters
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 