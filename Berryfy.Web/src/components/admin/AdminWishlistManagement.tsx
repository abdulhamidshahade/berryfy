import {
  adminDeleteWishlist,
  adminClearWishlist,
  adminToggleWishlistVisibility,
} from '../../lib/actions/admin-wishlist-actions';
import {
  WishlistDto,
  WishlistPriority,
  WishlistPriorityLabels,
  GlobalWishlistStatsDto,
} from '../../types/wishlist';

interface AdminWishlistManagementProps {
  wishlists: WishlistDto[];
  stats: GlobalWishlistStatsDto;
  currentUser: any;
  showModal?: string;
  selectedWishlistId?: string;
  success?: string;
  error?: string;
}

export default function AdminWishlistManagement({
  wishlists,
  stats,
  showModal,
  selectedWishlistId,
  success,
  error,
}: AdminWishlistManagementProps) {
  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-heart-fill mr-2 text-red-500"></i>
            Wishlist Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage all user wishlists across the platform
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/admin/wishlists?modal=export"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-download mr-1.5"></i>
            Export Data
          </a>
          <a
            href="/admin/wishlists"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <i className="bi bi-arrow-clockwise mr-1.5"></i>
            Refresh
          </a>
        </div>
      </div>

      {/* Feedback Alerts */}
      {success && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <i className="bi bi-check-circle shrink-0"></i>
            <span>{decodeURIComponent(success)}</span>
          </div>
          <a
            href="/admin/wishlists"
            aria-label="Close"
            className="shrink-0 rounded p-1 text-emerald-700 opacity-70 transition hover:bg-emerald-100 hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      {error && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <i className="bi bi-exclamation-triangle shrink-0"></i>
            <span>{decodeURIComponent(error)}</span>
          </div>
          <a
            href="/admin/wishlists"
            aria-label="Close"
            className="shrink-0 rounded p-1 text-red-700 opacity-70 transition hover:bg-red-100 hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-berryfy-primary/40 bg-white p-5 text-center shadow-sm">
          <div className="text-4xl text-berryfy-primary">
            <i className="bi bi-people"></i>
          </div>
          <h5 className="mt-2 text-sm font-semibold text-slate-600">Total Users</h5>
          <p className="mt-1 text-3xl font-bold text-slate-900">{stats.totalUsers}</p>
          <p className="mt-1 text-xs text-slate-500">
            Avg: {stats.averageWishlistsPerUser} wishlists/user
          </p>
        </div>

        <div className="rounded-xl border border-emerald-300 bg-white p-5 text-center shadow-sm">
          <div className="text-4xl text-emerald-600">
            <i className="bi bi-list-ul"></i>
          </div>
          <h5 className="mt-2 text-sm font-semibold text-slate-600">Total Wishlists</h5>
          <p className="mt-1 text-3xl font-bold text-slate-900">{stats.totalWishlists}</p>
          <p className="mt-1 text-xs text-slate-500">
            {stats.publicWishlists} public, {stats.privateWishlists} private
          </p>
        </div>

        <div className="rounded-xl border border-amber-300 bg-white p-5 text-center shadow-sm">
          <div className="text-4xl text-amber-500">
            <i className="bi bi-bag-heart"></i>
          </div>
          <h5 className="mt-2 text-sm font-semibold text-slate-600">Total Items</h5>
          <p className="mt-1 text-3xl font-bold text-slate-900">{stats.totalItems}</p>
          <p className="mt-1 text-xs text-slate-500">
            Avg: {stats.averageItemsPerWishlist} items/wishlist
          </p>
        </div>

        <div className="rounded-xl border border-sky-300 bg-white p-5 text-center shadow-sm">
          <div className="text-4xl text-sky-600">
            <i className="bi bi-currency-dollar"></i>
          </div>
          <h5 className="mt-2 text-sm font-semibold text-slate-600">Total Value</h5>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {formatCurrency(stats.totalValue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Across all wishlists</p>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h5 className="flex items-center text-base font-semibold text-slate-900">
            <i className="bi bi-activity mr-2 text-berryfy-primary"></i>
            Recent Activity (Last 5 Days)
          </h5>
        </div>
        <div className="p-5">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">New Wishlists</th>
                  <th className="px-4 py-2.5">New Items</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(stats.recentActivity || []).map((activity, index) => (
                  <tr key={index} className="transition hover:bg-slate-50/80">
                    <td className="px-4 py-2.5 text-slate-700">
                      {formatDate(activity.date)}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                        {activity.newWishlists}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                        {activity.newItems}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* All Wishlists Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <h5 className="flex items-center text-base font-semibold text-slate-900">
            <i className="bi bi-table mr-2 text-slate-500"></i>
            All Wishlists ({wishlists.length})
          </h5>
          <select className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25">
            <option value="">All Users</option>
            <option value="public">Public Only</option>
            <option value="private">Private Only</option>
          </select>
        </div>

        <div>
          {wishlists.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <div className="mb-3 text-6xl text-slate-300">
                <i className="bi bi-heart"></i>
              </div>
              <h3 className="text-lg font-semibold text-slate-700">No Wishlists Found</h3>
              <p className="mt-1 text-sm text-slate-500">
                No wishlists have been created yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3">Wishlist</th>
                    <th className="px-4 py-3">Owner</th>
                    <th className="px-4 py-3">Items</th>
                    <th className="px-4 py-3">Value</th>
                    <th className="px-4 py-3">Visibility</th>
                    <th className="px-4 py-3">Created</th>
                    <th className="px-4 py-3">Updated</th>
                    <th className="w-36 px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {wishlists.map((wishlist) => (
                    <tr key={wishlist.id} className="transition hover:bg-slate-50/80">
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-900">{wishlist.name}</div>
                        {wishlist.isDefault && (
                          <span className="mt-0.5 inline-flex items-center rounded-full bg-berryfy-primary/15 px-2 py-0.5 text-[11px] font-semibold text-berryfy-primary">
                            Default
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        ID: {wishlist.userId}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                          {wishlist.itemCount}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">
                        {formatCurrency(wishlist.totalValue)}
                      </td>
                      <td className="px-4 py-3">
                        <form action={adminToggleWishlistVisibility} className="inline">
                          <input type="hidden" name="wishlistId" value={wishlist.id} />
                          <input
                            type="hidden"
                            name="isPublic"
                            value={wishlist.isPublic ? 'false' : 'true'}
                          />
                          <button
                            type="submit"
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                              wishlist.isPublic
                                ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                            }`}
                            title={wishlist.isPublic ? 'Make Private' : 'Make Public'}
                          >
                            <i
                              className={`bi ${
                                wishlist.isPublic ? 'bi-eye-fill' : 'bi-eye-slash'
                              }`}
                            ></i>
                            {wishlist.isPublic ? 'Public' : 'Private'}
                          </button>
                        </form>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(wishlist.createdDate)}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {formatDate(wishlist.updatedDate)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex items-center gap-1" role="group">
                          <a
                            href={`/admin/wishlists?modal=view&id=${wishlist.id}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-berryfy-primary/40 text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                            title="View Details"
                          >
                            <i className="bi bi-eye text-xs"></i>
                          </a>
                          {wishlist.itemCount > 0 && (
                            <a
                              href={`/admin/wishlists?modal=clear&id=${wishlist.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-300 text-amber-700 transition hover:bg-amber-500 hover:text-white"
                              title="Clear Items"
                            >
                              <i className="bi bi-trash3 text-xs"></i>
                            </a>
                          )}
                          {!wishlist.isDefault && (
                            <a
                              href={`/admin/wishlists?modal=delete&id=${wishlist.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-300 text-red-600 transition hover:bg-red-600 hover:text-white"
                              title="Delete Wishlist"
                            >
                              <i className="bi bi-trash text-xs"></i>
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showModal === 'export' && <ExportDataOverlay />}
      {showModal === 'view' && selectedWishlistId && (
        <ViewWishlistOverlay
          wishlist={wishlists.find((w) => w.id === parseInt(selectedWishlistId))}
        />
      )}
      {showModal === 'clear' && selectedWishlistId && (
        <AdminClearWishlistOverlay
          wishlist={wishlists.find((w) => w.id === parseInt(selectedWishlistId))}
        />
      )}
      {showModal === 'delete' && selectedWishlistId && (
        <AdminDeleteWishlistOverlay
          wishlist={wishlists.find((w) => w.id === parseInt(selectedWishlistId))}
        />
      )}
    </div>
  );
}

function ExportDataOverlay() {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-download mr-2 text-berryfy-primary"></i>
            Export Wishlist Data
          </h5>
          <a
            href="/admin/wishlists"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
            <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
            <span>
              This will export all wishlist data including user information, items, and
              statistics.
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <a
              href="/admin/wishlists/export?format=json"
              className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2.5 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
              target="_blank"
            >
              <i className="bi bi-filetype-json mr-2"></i>
              Download as JSON
            </a>
            <a
              href="/admin/wishlists/export?format=csv"
              className="inline-flex items-center justify-center rounded-lg border border-emerald-300 bg-white px-4 py-2.5 text-sm font-medium text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
              target="_blank"
            >
              <i className="bi bi-filetype-csv mr-2"></i>
              Download as CSV
            </a>
            <a
              href="/admin/wishlists/export?format=xlsx"
              className="inline-flex items-center justify-center rounded-lg border border-amber-300 bg-white px-4 py-2.5 text-sm font-medium text-amber-700 transition hover:bg-amber-500 hover:text-white"
              target="_blank"
            >
              <i className="bi bi-file-earmark-excel mr-2"></i>
              Download as Excel
            </a>
          </div>
        </div>
        <div className="flex items-center justify-end border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/wishlists"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </a>
        </div>
      </div>
    </div>
  );
}

function ViewWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getPriorityBadge = (priority: number) => {
    switch (priority) {
      case WishlistPriority.High:
        return 'bg-red-100 text-red-800';
      case WishlistPriority.Medium:
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-4xl rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-eye mr-2 text-berryfy-primary"></i>
            Wishlist Details: {wishlist.name}
          </h5>
          <a
            href="/admin/wishlists"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-6 px-6 py-5">
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 md:grid-cols-2">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="font-semibold text-slate-600">Owner ID:</dt>
                <dd className="text-slate-900">{wishlist.userId}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-semibold text-slate-600">Visibility:</dt>
                <dd>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      wishlist.isPublic
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {wishlist.isPublic ? 'Public' : 'Private'}
                  </span>
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-semibold text-slate-600">Is Default:</dt>
                <dd>
                  {wishlist.isDefault ? (
                    <span className="inline-flex items-center rounded-full bg-berryfy-primary/15 px-2.5 py-0.5 text-xs font-medium text-berryfy-primary">
                      Yes
                    </span>
                  ) : (
                    <span className="text-slate-500">No</span>
                  )}
                </dd>
              </div>
            </dl>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="font-semibold text-slate-600">Items:</dt>
                <dd className="text-slate-900">{wishlist.itemCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-semibold text-slate-600">Total Value:</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCurrency(wishlist.totalValue)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-semibold text-slate-600">Created:</dt>
                <dd className="text-slate-700">
                  {new Date(wishlist.createdDate).toLocaleString()}
                </dd>
              </div>
            </dl>
          </div>

          {wishlist.items.length > 0 && (
            <div>
              <h6 className="mb-2 text-sm font-semibold text-slate-900">
                Items ({wishlist.items.length})
              </h6>
              <div className="max-h-[300px] overflow-x-auto overflow-y-auto rounded-lg border border-slate-200">
                <table className="w-full border-collapse text-left text-sm">
                  <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                    <tr>
                      <th className="px-4 py-2.5">Product</th>
                      <th className="px-4 py-2.5">Price</th>
                      <th className="px-4 py-2.5">Priority</th>
                      <th className="px-4 py-2.5">Added</th>
                      <th className="px-4 py-2.5">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {wishlist.items.map((item) => (
                      <tr key={item.id} className="transition hover:bg-slate-50/80">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={item.product.imageUrl || '/placeholder-product.jpg'}
                              alt={item.product.name}
                              className="h-10 w-10 rounded-lg object-cover ring-1 ring-slate-200"
                            />
                            <div>
                              <div className="font-medium text-slate-900">
                                {item.product.name}
                              </div>
                              <div className="text-xs text-slate-500">
                                ID: {item.productId}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5 font-medium text-slate-800">
                          {formatCurrency(item.product.price)}
                        </td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getPriorityBadge(
                              item.priority
                            )}`}
                          >
                            {WishlistPriorityLabels[item.priority as WishlistPriority]}
                          </span>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-500">
                          {new Date(item.addedDate).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-slate-500">
                          {item.notes || ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <div className="flex items-center justify-end border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/wishlists"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </a>
        </div>
      </div>
    </div>
  );
}

function AdminClearWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-trash3 mr-2 text-amber-500"></i>
            Clear Wishlist Items
          </h5>
          <a
            href="/admin/wishlists"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-4 px-6 py-5 text-sm text-slate-700">
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
            <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0 text-amber-600"></i>
            <span>
              <strong>Warning!</strong> This action cannot be undone.
            </span>
          </div>

          <p>
            Are you sure you want to remove all items from{' '}
            <strong>&quot;{wishlist.name}&quot;</strong>?
          </p>

          <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sky-800">
            <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
            <span>
              This will remove all <strong>{wishlist.itemCount} items</strong> from the
              user&apos;s wishlist.
            </span>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/wishlists"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </a>
          <form action={adminClearWishlist} className="inline">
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

function AdminDeleteWishlistOverlay({ wishlist }: { wishlist?: WishlistDto }) {
  if (!wishlist) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-exclamation-triangle mr-2 text-red-600"></i>
            Delete Wishlist
          </h5>
          <a
            href="/admin/wishlists"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={adminDeleteWishlist}>
          <input type="hidden" name="wishlistId" value={wishlist.id} />
          <div className="space-y-4 px-6 py-5 text-sm text-slate-700">
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
              <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0"></i>
              <span>
                <strong>Danger!</strong> This action cannot be undone.
              </span>
            </div>

            <p>
              Are you sure you want to permanently delete{' '}
              <strong>&quot;{wishlist.name}&quot;</strong>?
            </p>

            {wishlist.itemCount > 0 && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
                <i className="bi bi-info-circle mt-0.5 shrink-0 text-amber-600"></i>
                <span>
                  This wishlist contains <strong>{wishlist.itemCount} items</strong> that
                  will be permanently removed.
                </span>
              </div>
            )}

            <div>
              <label
                htmlFor="confirmDelete"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Type <strong>DELETE</strong> to confirm:
              </label>
              <input
                type="text"
                className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                id="confirmDelete"
                name="confirmDelete"
                placeholder="DELETE"
                required
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/wishlists"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              <i className="bi bi-trash mr-1.5"></i>
              Delete Wishlist
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
