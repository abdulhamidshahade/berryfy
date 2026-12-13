import {
  createWishlist,
  updateWishlist,
  deleteWishlist,
  removeFromWishlist,
  bulkRemoveItems,
  clearWishlist,
  shareWishlist,
  duplicateWishlist,
  updateWishlistItem
} from '../../lib/actions/wishlist-actions';
import { WishlistDto, WishlistPriority, WishlistPriorityLabels } from '../../types/wishlist';
import { Dropdown } from '../ui/Dropdown';

interface WishlistManagementProps {
  wishlists: WishlistDto[];
  currentUser: any;
  showModal?: string;
  selectedWishlistId?: string;
  selectedProductId?: string;
  success?: string;
  error?: string;
}

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100';

const primaryBtnClass =
  'btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50';

const secondaryBtnClass =
  'inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50';

const getPriorityBadgeClass = (priority: number) => {
  switch (priority) {
    case WishlistPriority.High:
      return 'bg-red-100 text-red-700';
    case WishlistPriority.Medium:
      return 'bg-amber-100 text-amber-800';
    default:
      return 'bg-slate-200 text-slate-700';
  }
};

export default function WishlistManagement({
  wishlists,
  currentUser,
  showModal,
  selectedWishlistId,
  selectedProductId,
  success,
  error
}: WishlistManagementProps) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const totalItems = wishlists.reduce((sum, wishlist) => sum + wishlist.itemCount, 0);
  const totalValue = wishlists.reduce((sum, wishlist) => sum + wishlist.totalValue, 0);

  return (
    <>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="mb-1 text-2xl font-bold text-slate-900">
            <i className="bi bi-heart mr-2 text-berryfy-primary"></i>
            My Wishlists
          </h1>
          <p className="mb-0 text-sm text-slate-500">
            Manage your saved products and wish lists
          </p>
        </div>
        <div>
          <a href="/profile/wishlist?modal=create" className={primaryBtnClass}>
            <i className="bi bi-plus-lg mr-1.5"></i>
            Create Wishlist
          </a>
        </div>
      </div>

      {/* Alert Messages */}
      {success && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <div>
            <i className="bi bi-check-circle mr-2"></i>
            {decodeURIComponent(success)}
          </div>
          <a
            href="/profile/wishlist"
            aria-label="Dismiss"
            className="shrink-0 rounded p-0.5 text-emerald-700 opacity-70 transition hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <div>
            <i className="bi bi-exclamation-triangle mr-2"></i>
            {decodeURIComponent(error)}
          </div>
          <a
            href="/profile/wishlist"
            aria-label="Dismiss"
            className="shrink-0 rounded p-0.5 text-red-700 opacity-70 transition hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      {/* Summary Cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-berryfy-primary/40 bg-white p-6 text-center shadow-sm">
          <div className="mb-2 text-4xl text-berryfy-primary">
            <i className="bi bi-list-ul"></i>
          </div>
          <h5 className="text-base font-semibold text-slate-700">Total Wishlists</h5>
          <p className="mt-1 text-3xl font-bold text-slate-900">{wishlists.length}</p>
        </div>
        <div className="rounded-xl border border-emerald-300 bg-white p-6 text-center shadow-sm">
          <div className="mb-2 text-4xl text-emerald-600">
            <i className="bi bi-bag-heart"></i>
          </div>
          <h5 className="text-base font-semibold text-slate-700">Total Items</h5>
          <p className="mt-1 text-3xl font-bold text-slate-900">{totalItems}</p>
        </div>
        <div className="rounded-xl border border-amber-300 bg-white p-6 text-center shadow-sm">
          <div className="mb-2 text-4xl text-amber-500">
            <i className="bi bi-currency-dollar"></i>
          </div>
          <h5 className="text-base font-semibold text-slate-700">Total Value</h5>
          <p className="mt-1 text-3xl font-bold text-slate-900">{formatCurrency(totalValue)}</p>
        </div>
      </div>

      {/* Wishlists */}
      {wishlists.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white py-16 text-center shadow-sm">
          <div className="mb-4 text-7xl text-slate-300">
            <i className="bi bi-heart"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-900">No Wishlists Yet</h3>
          <p className="mt-2 mb-6 text-slate-500">
            Create your first wishlist to start saving your favorite products.
          </p>
          <a
            href="/profile/wishlist?modal=create"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white"
          >
            <i className="bi bi-plus-lg mr-2"></i>
            Create Your First Wishlist
          </a>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
          {wishlists.map((wishlist) => (
            <div
              key={wishlist.id}
              className={`flex h-full flex-col rounded-xl border bg-white shadow-sm ${
                wishlist.isDefault ? 'border-berryfy-primary' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 px-5 py-4 sm:items-center">
                <div className="flex flex-wrap items-center gap-2">
                  <h5 className="mb-0 text-base font-semibold text-slate-900">
                    {wishlist.name}
                  </h5>
                  {wishlist.isDefault && (
                    <span className="inline-flex items-center rounded-full bg-berryfy-primary/15 px-2.5 py-0.5 text-xs font-semibold text-berryfy-primary">
                      Default
                    </span>
                  )}
                  {wishlist.isPublic && (
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      Public
                    </span>
                  )}
                </div>

                <Dropdown
                  align="right"
                  ariaLabel={`Actions for ${wishlist.name}`}
                  buttonClassName="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                  trigger={<i className="bi bi-three-dots"></i>}
                >
                  <a
                    role="menuitem"
                    className="flex items-center px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                    href={`/profile/wishlist?modal=edit&id=${wishlist.id}`}
                  >
                    <i className="bi bi-pencil mr-2 text-slate-400"></i>
                    Edit
                  </a>
                  <a
                    role="menuitem"
                    className="flex items-center px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                    href={`/profile/wishlist?modal=duplicate&id=${wishlist.id}`}
                  >
                    <i className="bi bi-files mr-2 text-slate-400"></i>
                    Duplicate
                  </a>
                  <a
                    role="menuitem"
                    className="flex items-center px-3.5 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
                    href={`/profile/wishlist?modal=share&id=${wishlist.id}`}
                  >
                    <i className="bi bi-share mr-2 text-slate-400"></i>
                    Share Settings
                  </a>
                  {wishlist.itemCount > 0 && (
                    <a
                      role="menuitem"
                      className="flex items-center px-3.5 py-2 text-sm text-amber-700 transition hover:bg-amber-50"
                      href={`/profile/wishlist?modal=clear&id=${wishlist.id}`}
                    >
                      <i className="bi bi-trash3 mr-2"></i>
                      Clear All Items
                    </a>
                  )}
                  {!wishlist.isDefault && (
                    <a
                      role="menuitem"
                      className="flex items-center px-3.5 py-2 text-sm text-red-600 transition hover:bg-red-50"
                      href={`/profile/wishlist?modal=delete&id=${wishlist.id}`}
                    >
                      <i className="bi bi-trash mr-2"></i>
                      Delete Wishlist
                    </a>
                  )}
                </Dropdown>
              </div>

              <div className="flex-1 p-5">
                <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    <i className="bi bi-bag mr-1"></i>
                    {wishlist.itemCount} items
                  </span>
                  <span>
                    <i className="bi bi-currency-dollar mr-1"></i>
                    {formatCurrency(wishlist.totalValue)}
                  </span>
                </div>

                {wishlist.items.length === 0 ? (
                  <div className="py-6 text-center">
                    <i className="bi bi-heart text-4xl text-slate-300"></i>
                    <p className="mt-2 text-sm text-slate-500">No items in this wishlist</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {wishlist.items.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-lg bg-slate-50 p-2.5"
                      >
                        <img
                          src={item.product.imageUrl || '/placeholder-product.jpg'}
                          alt={item.product.name}
                          className="h-10 w-10 shrink-0 rounded object-contain"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-medium text-slate-900">
                            {item.product.name}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
                            <span>{formatCurrency(item.product.price)}</span>
                            <span
                              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${getPriorityBadgeClass(item.priority)}`}
                            >
                              {WishlistPriorityLabels[item.priority as WishlistPriority]}
                            </span>
                          </div>
                        </div>
                        <form action={removeFromWishlist} className="inline">
                          <input type="hidden" name="wishlistId" value={wishlist.id} />
                          <input type="hidden" name="productId" value={item.productId} />
                          <button
                            type="submit"
                            title="Remove"
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-600 hover:text-white"
                          >
                            <i className="bi bi-x"></i>
                          </button>
                        </form>
                      </div>
                    ))}

                    {wishlist.items.length > 3 && (
                      <div className="pt-1 text-center">
                        <span className="text-xs text-slate-500">
                          +{wishlist.items.length - 3} more items
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-b-xl border-t border-slate-200 bg-slate-50/70 px-5 py-3 text-xs text-slate-500">
                <span>Updated {formatDate(wishlist.updatedDate)}</span>
                {wishlist.itemCount > 0 && (
                  <a
                    href={`/profile/wishlist?modal=bulk&id=${wishlist.id}`}
                    className="inline-flex items-center rounded-lg border border-berryfy-primary px-3 py-1 text-xs font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                  >
                    Manage Items
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Overlays */}
      {showModal === 'create' && <CreateWishlistOverlay />}
      {showModal === 'edit' && selectedWishlistId && (
        <EditWishlistOverlay wishlist={wishlists.find(w => w.id === parseInt(selectedWishlistId))} />
      )}
      {showModal === 'delete' && selectedWishlistId && (
        <DeleteWishlistOverlay wishlist={wishlists.find(w => w.id === parseInt(selectedWishlistId))} />
      )}
      {showModal === 'duplicate' && selectedWishlistId && (
        <DuplicateWishlistOverlay wishlist={wishlists.find(w => w.id === parseInt(selectedWishlistId))} />
      )}
      {showModal === 'share' && selectedWishlistId && (
        <ShareWishlistOverlay wishlist={wishlists.find(w => w.id === parseInt(selectedWishlistId))} />
      )}
      {showModal === 'clear' && selectedWishlistId && (
        <ClearWishlistOverlay wishlist={wishlists.find(w => w.id === parseInt(selectedWishlistId))} />
      )}
      {showModal === 'bulk' && selectedWishlistId && (
        <BulkManageOverlay wishlist={wishlists.find(w => w.id === parseInt(selectedWishlistId))} />
      )}
      {showModal === 'editItem' && selectedWishlistId && selectedProductId && (
        <EditWishlistItemOverlay
          wishlist={wishlists.find(w => w.id === parseInt(selectedWishlistId))}
          productId={parseInt(selectedProductId)}
        />
      )}
    </>
  );
}

// Modal Components
function CreateWishlistOverlay() {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-plus-lg mr-2 text-berryfy-primary"></i>
            Create New Wishlist
          </h5>
          <a
            href="/profile/wishlist"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={createWishlist}>
          <div className="space-y-4 p-6">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Wishlist Name *
              </label>
              <input
                type="text"
                className={inputClass}
                id="name"
                name="name"
                placeholder="e.g., Birthday Gifts, Holiday Shopping"
                required
                maxLength={100}
              />
            </div>

            <div className="flex items-start gap-2.5">
              <input
                className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                type="checkbox"
                id="isPublic"
                name="isPublic"
              />
              <label className="text-sm text-slate-700" htmlFor="isPublic">
                <span className="font-medium">Make this wishlist public</span>
                <span className="block text-xs text-slate-500">
                  Others will be able to view your wishlist
                </span>
              </label>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a href="/profile/wishlist" className={secondaryBtnClass}>Cancel</a>
            <button type="submit" className={primaryBtnClass}>
              <i className="bi bi-plus-lg mr-1.5"></i>
              Create Wishlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-pencil mr-2 text-berryfy-primary"></i>
            Edit Wishlist
          </h5>
          <a
            href="/profile/wishlist"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={updateWishlist}>
          <input type="hidden" name="id" value={wishlist.id} />
          <div className="space-y-4 p-6">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-slate-700">
                Wishlist Name *
              </label>
              <input
                type="text"
                className={inputClass}
                id="name"
                name="name"
                defaultValue={wishlist.name}
                required
                maxLength={100}
              />
            </div>

            <div className="flex items-start gap-2.5">
              <input
                className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                type="checkbox"
                id="isPublic"
                name="isPublic"
                defaultChecked={wishlist.isPublic}
              />
              <label className="text-sm text-slate-700" htmlFor="isPublic">
                <span className="font-medium">Make this wishlist public</span>
                <span className="block text-xs text-slate-500">
                  Others will be able to view your wishlist
                </span>
              </label>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a href="/profile/wishlist" className={secondaryBtnClass}>Cancel</a>
            <button type="submit" className={primaryBtnClass}>
              <i className="bi bi-check2 mr-1.5"></i>
              Update Wishlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-exclamation-triangle mr-2 text-red-600"></i>
            Delete Wishlist
          </h5>
          <a
            href="/profile/wishlist"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-4 p-6">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            <i className="bi bi-exclamation-triangle-fill mr-2"></i>
            <strong>Warning!</strong> This action cannot be undone.
          </div>

          <p className="text-sm text-slate-700">
            Are you sure you want to delete the wishlist <strong>&quot;{wishlist.name}&quot;</strong>?
          </p>

          {wishlist.itemCount > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <i className="bi bi-info-circle mr-2"></i>
              This wishlist contains <strong>{wishlist.itemCount} items</strong> that will be permanently removed.
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <a href="/profile/wishlist" className={secondaryBtnClass}>Cancel</a>
          <form action={deleteWishlist} className="inline">
            <input type="hidden" name="id" value={wishlist.id} />
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              <i className="bi bi-trash mr-1.5"></i>
              Delete Wishlist
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function DuplicateWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-files mr-2 text-berryfy-primary"></i>
            Duplicate Wishlist
          </h5>
          <a
            href="/profile/wishlist"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={duplicateWishlist}>
          <input type="hidden" name="wishlistId" value={wishlist.id} />
          <div className="space-y-4 p-6">
            <p className="text-sm text-slate-700">
              Create a copy of <strong>&quot;{wishlist.name}&quot;</strong> with all its items.
            </p>

            <div>
              <label htmlFor="newName" className="mb-1.5 block text-sm font-medium text-slate-700">
                New Wishlist Name *
              </label>
              <input
                type="text"
                className={inputClass}
                id="newName"
                name="newName"
                defaultValue={`${wishlist.name} (Copy)`}
                required
                maxLength={100}
              />
            </div>

            <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              <i className="bi bi-info-circle mr-2"></i>
              The new wishlist will contain all <strong>{wishlist.itemCount} items</strong> from the original wishlist.
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a href="/profile/wishlist" className={secondaryBtnClass}>Cancel</a>
            <button type="submit" className={primaryBtnClass}>
              <i className="bi bi-files mr-1.5"></i>
              Duplicate Wishlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ShareWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-share mr-2 text-berryfy-primary"></i>
            Share Settings
          </h5>
          <a
            href="/profile/wishlist"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-4 p-6">
          <p className="text-sm text-slate-700">
            Manage sharing settings for <strong>&quot;{wishlist.name}&quot;</strong>.
          </p>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4">
            <div>
              <strong className="text-sm text-slate-900">Public Visibility</strong>
              <div className="text-xs text-slate-500">
                {wishlist.isPublic ? 'Others can view this wishlist' : 'Only you can view this wishlist'}
              </div>
            </div>
            <div>
              <form action={shareWishlist} className="inline">
                <input type="hidden" name="wishlistId" value={wishlist.id} />
                <input type="hidden" name="isPublic" value={wishlist.isPublic ? 'false' : 'true'} />
                <button
                  type="submit"
                  className={`inline-flex items-center rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                    wishlist.isPublic
                      ? 'border-red-300 text-red-700 hover:bg-red-50'
                      : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                  }`}
                >
                  {wishlist.isPublic ? 'Make Private' : 'Make Public'}
                </button>
              </form>
            </div>
          </div>

          {wishlist.isPublic && (
            <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              <i className="bi bi-info-circle mr-2"></i>
              Your wishlist is currently public and can be viewed by others.
            </div>
          )}
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <a href="/profile/wishlist" className={secondaryBtnClass}>Close</a>
        </div>
      </div>
    </div>
  );
}

function ClearWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-trash3 mr-2 text-amber-500"></i>
            Clear Wishlist
          </h5>
          <a
            href="/profile/wishlist"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-4 p-6">
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <i className="bi bi-exclamation-triangle-fill mr-2"></i>
            <strong>Warning!</strong> This action cannot be undone.
          </div>

          <p className="text-sm text-slate-700">
            Are you sure you want to remove all items from <strong>&quot;{wishlist.name}&quot;</strong>?
          </p>

          <div className="rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
            <i className="bi bi-info-circle mr-2"></i>
            This will remove all <strong>{wishlist.itemCount} items</strong> from the wishlist. The wishlist itself will remain.
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <a href="/profile/wishlist" className={secondaryBtnClass}>Cancel</a>
          <form action={clearWishlist} className="inline">
            <input type="hidden" name="wishlistId" value={wishlist.id} />
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-600"
            >
              <i className="bi bi-trash3 mr-1.5"></i>
              Clear All Items
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function BulkManageOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-4xl rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-list-check mr-2 text-berryfy-primary"></i>
            Manage &quot;{wishlist.name}&quot; Items
          </h5>
          <a
            href="/profile/wishlist"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="p-6">
          <form action={bulkRemoveItems}>
            <input type="hidden" name="wishlistId" value={wishlist.id} />

            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="text-sm text-slate-700">
                <strong>{wishlist.itemCount} items</strong> in this wishlist
              </div>
              <div>
                <button
                  type="submit"
                  className="inline-flex items-center rounded-lg border border-red-300 bg-white px-3.5 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  <i className="bi bi-trash mr-1.5"></i>
                  Remove Selected
                </button>
              </div>
            </div>

            <div className="max-h-[400px] overflow-auto rounded-lg border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="w-12 px-4 py-3">
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                        title="Select All"
                      />
                    </th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Priority</th>
                    <th className="px-4 py-3">Added</th>
                    <th className="w-28 px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {wishlist.items.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                          name="selectedItems"
                          value={item.productId}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.product.imageUrl || '/placeholder-product.jpg'}
                            alt={item.product.name}
                            className="h-12 w-12 shrink-0 rounded object-cover"
                          />
                          <div>
                            <div className="font-medium text-slate-900">{item.product.name}</div>
                            {item.notes && (
                              <div className="text-xs text-slate-500">{item.notes}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {formatCurrency(item.product.price)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getPriorityBadgeClass(item.priority)}`}
                        >
                          {WishlistPriorityLabels[item.priority as WishlistPriority]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {new Date(item.addedDate).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-1" role="group">
                          <a
                            href={`/products/${item.productId}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-berryfy-primary/40 text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                            title="View Product"
                          >
                            <i className="bi bi-eye"></i>
                          </a>
                          <a
                            href={`/profile/wishlist?modal=editItem&wishlistId=${wishlist.id}&productId=${item.productId}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-100"
                            title="Edit"
                          >
                            <i className="bi bi-pencil"></i>
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </form>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <a href="/profile/wishlist" className={secondaryBtnClass}>Close</a>
        </div>
      </div>
    </div>
  );
}

function EditWishlistItemOverlay({ wishlist, productId }: { wishlist?: WishlistDto; productId: number }) {
  if (!wishlist) return null;
  const item = wishlist.items.find(i => i.productId === productId);
  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="text-lg font-semibold text-slate-900">
            <i className="bi bi-pencil mr-2 text-berryfy-primary"></i>
            Edit Item: {item.product.name}
          </h5>
          <a
            href={`/profile/wishlist?modal=bulk&id=${wishlist.id}`}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={updateWishlistItem}>
          <input type="hidden" name="wishlistId" value={wishlist.id} />
          <input type="hidden" name="productId" value={item.productId} />
          <div className="space-y-4 p-6">
            <div>
              <label htmlFor="priority" className="mb-1.5 block text-sm font-medium text-slate-700">
                Priority
              </label>
              <select
                className={inputClass}
                id="priority"
                name="priority"
                defaultValue={item.priority}
              >
                <option value={WishlistPriority.Low}>Low</option>
                <option value={WishlistPriority.Medium}>Medium</option>
                <option value={WishlistPriority.High}>High</option>
              </select>
            </div>
            <div>
              <label htmlFor="notes" className="mb-1.5 block text-sm font-medium text-slate-700">
                Notes
              </label>
              <textarea
                className={inputClass}
                id="notes"
                name="notes"
                rows={3}
                defaultValue={item.notes || ''}
                placeholder="Optional notes about this item..."
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href={`/profile/wishlist?modal=bulk&id=${wishlist.id}`}
              className={secondaryBtnClass}
            >
              Cancel
            </a>
            <button type="submit" className={primaryBtnClass}>
              <i className="bi bi-check2 mr-1.5"></i>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
