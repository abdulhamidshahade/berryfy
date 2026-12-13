import { redirect } from 'next/navigation';
import { UserWithRoles } from '../../types/roleManagement';
import {
  lockCustomerAccount,
  unlockCustomerAccount,
  resetCustomerPassword,
  verifyCustomerEmail,
  updateCustomer,
  createCustomer,
  deleteCustomer,
} from '../../lib/actions/customer-actions';

interface CustomerManagementProps {
  customers: UserWithRoles[];
  searchQuery?: string;
  statusFilter?: string;
  showModal?: string;
  selectedCustomerId?: string;
}

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25';

export default function CustomerManagement({
  customers,
  searchQuery = '',
  statusFilter = '',
  showModal,
  selectedCustomerId,
}: CustomerManagementProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  const getUserStatus = (customer: UserWithRoles) => {
    if (customer.lockoutEnd && new Date(customer.lockoutEnd) > new Date()) {
      return { status: 'Locked', className: 'bg-red-100 text-red-800' };
    }
    if (!customer.emailConfirmed) {
      return { status: 'Unverified', className: 'bg-amber-100 text-amber-800' };
    }
    return { status: 'Active', className: 'bg-emerald-100 text-emerald-800' };
  };

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch =
      searchQuery === '' ||
      customer.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.userName.toLowerCase().includes(searchQuery.toLowerCase());

    const status = getUserStatus(customer).status.toLowerCase();
    const matchesStatus = statusFilter === '' || status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const selectedCustomer = selectedCustomerId
    ? customers.find((c) => c.id.toString() === selectedCustomerId)
    : null;

  const quickActionLock = async (formData: FormData) => {
    'use server';
    const userId = parseInt(formData.get('userId') as string);
    await lockCustomerAccount(userId);
  };

  const quickActionUnlock = async (formData: FormData) => {
    'use server';
    const userId = parseInt(formData.get('userId') as string);
    await unlockCustomerAccount(userId);
  };

  const quickActionVerify = async (formData: FormData) => {
    'use server';
    const userId = parseInt(formData.get('userId') as string);
    await verifyCustomerEmail(userId);
  };

  const handleEditSubmit = async (formData: FormData) => {
    'use server';
    const userId = parseInt(formData.get('userId') as string);
    const userData = {
      email: formData.get('email') as string,
      userName: formData.get('userName') as string,
      firstName: (formData.get('firstName') as string) || undefined,
      lastName: (formData.get('lastName') as string) || undefined,
      emailConfirmed: formData.get('emailConfirmed') === 'on',
    };
    const res = await updateCustomer(userId, userData);
    if (res.success) {
      redirect('/admin/customers?success=updated');
    }
    redirect(
      `/admin/customers?modal=edit&id=${userId}&error=${encodeURIComponent(
        res.error || 'Failed to update customer'
      )}`
    );
  };

  const handleCreateSubmit = async (formData: FormData) => {
    'use server';
    const userData = {
      email: formData.get('email') as string,
      userName: formData.get('userName') as string,
      firstName: (formData.get('firstName') as string) || undefined,
      lastName: (formData.get('lastName') as string) || undefined,
      password: formData.get('password') as string,
      emailConfirmed: formData.get('emailConfirmed') === 'on',
      roles: ['User'],
    };
    const res = await createCustomer(userData);
    if (res.success) {
      redirect('/admin/customers?success=created');
    }
    redirect(
      `/admin/customers?modal=create&error=${encodeURIComponent(
        res.error || 'Failed to create customer'
      )}`
    );
  };

  const handleResetPasswordSubmit = async (formData: FormData) => {
    'use server';
    const userId = parseInt(formData.get('userId') as string);
    const newPassword = formData.get('newPassword') as string;
    const confirmPassword = formData.get('confirmPassword') as string;
    if (confirmPassword && newPassword !== confirmPassword) {
      redirect(
        `/admin/customers?modal=resetPassword&id=${userId}&error=${encodeURIComponent(
          'Passwords do not match'
        )}`
      );
    }
    const res = await resetCustomerPassword(userId, newPassword);
    if (res.success) {
      redirect('/admin/customers?success=password_reset');
    }
    redirect(
      `/admin/customers?modal=resetPassword&id=${userId}&error=${encodeURIComponent(
        res.error || 'Failed to reset password'
      )}`
    );
  };

  const handleDeleteConfirm = async (formData: FormData) => {
    'use server';
    const userId = parseInt(formData.get('userId') as string);
    const res = await deleteCustomer(userId);
    if (res.success) {
      redirect('/admin/customers?success=deleted');
    }
    redirect(
      `/admin/customers?modal=delete&id=${userId}&error=${encodeURIComponent(
        res.error || 'Failed to delete customer'
      )}`
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-people mr-2 text-berryfy-primary"></i>
            Customers Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage all customer accounts and their information
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group">
          <a
            href="/admin/customers/export"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-download mr-1.5"></i>
            Export
          </a>
          <a
            href="/admin/customers?modal=create"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-person-plus mr-1.5"></i>
            Add Customer
          </a>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-berryfy-primary bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-berryfy-primary uppercase">
                Total Customers
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {customers.length}
              </div>
            </div>
            <i className="bi bi-people text-3xl text-slate-300"></i>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-emerald-600 uppercase">
                Active Customers
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {customers.filter((c) => getUserStatus(c).status === 'Active').length}
              </div>
            </div>
            <i className="bi bi-check-circle text-3xl text-slate-300"></i>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-amber-600 uppercase">
                Unverified
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {customers.filter((c) => !c.emailConfirmed).length}
              </div>
            </div>
            <i className="bi bi-exclamation-triangle text-3xl text-slate-300"></i>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-red-500 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-red-600 uppercase">
                Locked Accounts
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {customers.filter((c) => getUserStatus(c).status === 'Locked').length}
              </div>
            </div>
            <i className="bi bi-lock text-3xl text-slate-300"></i>
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <form method="GET" action="/admin/customers">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <i className="bi bi-search pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-slate-400"></i>
              <input
                type="text"
                className="block w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                name="search"
                placeholder="Search customers by name, email, or username..."
                defaultValue={searchQuery}
              />
            </div>
            <div className="md:col-span-3">
              <select
                className={inputClass}
                name="status"
                defaultValue={statusFilter}
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="unverified">Unverified</option>
                <option value="locked">Locked</option>
              </select>
            </div>
            <div className="md:col-span-1">
              <button
                type="submit"
                aria-label="Search customers"
                className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
              >
                <i className="bi bi-search"></i>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Customers Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h6 className="flex items-center text-sm font-bold text-berryfy-primary">
            Customers List
            {(searchQuery || statusFilter) && (
              <span className="ml-2 inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {filteredCustomers.length} filtered
              </span>
            )}
          </h6>
        </div>

        <div className="p-5">
          {filteredCustomers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3 text-center">ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Username</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-center">Email Verified</th>
                    <th className="px-4 py-3 text-center">Failed Attempts</th>
                    <th className="px-4 py-3">Lockout End</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCustomers.map((customer) => {
                    const status = getUserStatus(customer);
                    return (
                      <tr key={customer.id} className="transition hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-center font-semibold text-slate-700">
                          #{customer.id}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="berryfy-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white">
                              <i className="bi bi-person"></i>
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {customer.firstName && customer.lastName
                                  ? `${customer.firstName} ${customer.lastName}`
                                  : 'No name provided'}
                              </div>
                              <div className="text-xs text-slate-500">
                                Customer ID: {customer.id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <a
                            href={`mailto:${customer.email}`}
                            className="text-berryfy-primary transition hover:underline"
                          >
                            {customer.email}
                          </a>
                        </td>
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {customer.userName}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}
                          >
                            {status.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          {customer.emailConfirmed ? (
                            <i className="bi bi-check-circle text-emerald-600"></i>
                          ) : (
                            <i className="bi bi-x-circle text-red-600"></i>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                              customer.accessFailedCount > 0
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {customer.accessFailedCount}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600">
                          {formatDate(customer.lockoutEnd)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex flex-wrap items-center gap-1" role="group">
                            <a
                              href={`/admin/customers?modal=details&id=${customer.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-berryfy-primary/40 text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                              title="View Details"
                            >
                              <i className="bi bi-eye text-xs"></i>
                            </a>
                            <a
                              href={`/admin/customers?modal=edit&id=${customer.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-100"
                              title="Edit"
                            >
                              <i className="bi bi-pencil text-xs"></i>
                            </a>
                            <a
                              href={`/admin/customers?modal=resetPassword&id=${customer.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-300 text-amber-700 transition hover:bg-amber-500 hover:text-white"
                              title="Reset Password"
                            >
                              <i className="bi bi-key text-xs"></i>
                            </a>
                            {status.status === 'Locked' ? (
                              <form action={quickActionUnlock} className="inline">
                                <input type="hidden" name="userId" value={customer.id} />
                                <button
                                  type="submit"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-300 text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                                  title="Unlock Account"
                                >
                                  <i className="bi bi-unlock text-xs"></i>
                                </button>
                              </form>
                            ) : (
                              <form action={quickActionLock} className="inline">
                                <input type="hidden" name="userId" value={customer.id} />
                                <button
                                  type="submit"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-300 text-red-600 transition hover:bg-red-600 hover:text-white"
                                  title="Lock Account"
                                >
                                  <i className="bi bi-lock text-xs"></i>
                                </button>
                              </form>
                            )}
                            {!customer.emailConfirmed && (
                              <form action={quickActionVerify} className="inline">
                                <input type="hidden" name="userId" value={customer.id} />
                                <button
                                  type="submit"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-300 text-sky-700 transition hover:bg-sky-600 hover:text-white"
                                  title="Verify Email"
                                >
                                  <i className="bi bi-check-lg text-xs"></i>
                                </button>
                              </form>
                            )}
                            <a
                              href={`/admin/customers?modal=delete&id=${customer.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-300 text-red-600 transition hover:bg-red-600 hover:text-white"
                              title="Delete Customer"
                            >
                              <i className="bi bi-trash text-xs"></i>
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-12 text-center">
              <i className="bi bi-people mb-3 block text-6xl text-slate-300"></i>
              <h4 className="text-lg font-semibold text-slate-700">No customers found</h4>
              <p className="mt-1 mb-5 text-sm text-slate-500">
                {searchQuery || statusFilter
                  ? 'Try adjusting your search criteria or filters.'
                  : 'There are no customer accounts in the system yet.'}
              </p>
              {!searchQuery && !statusFilter && (
                <a
                  href="/admin/customers?modal=create"
                  className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
                >
                  <i className="bi bi-person-plus mr-2"></i>
                  Add First Customer
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Pagination Info */}
      {filteredCustomers.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-slate-500">
            Showing 1 to {filteredCustomers.length} of {filteredCustomers.length} customers
          </div>
          <nav aria-label="Pagination">
            <ul className="inline-flex items-center overflow-hidden rounded-lg border border-slate-200 bg-white text-sm">
              <li className="cursor-not-allowed px-3 py-1.5 text-slate-400">Previous</li>
              <li className="berryfy-gradient px-3.5 py-1.5 font-medium text-white">1</li>
              <li className="cursor-not-allowed px-3 py-1.5 text-slate-400">Next</li>
            </ul>
          </nav>
        </div>
      )}

      {/* Modals */}
      {showModal === 'details' && selectedCustomer && (
        <CustomerDetailsOverlay customer={selectedCustomer} />
      )}
      {showModal === 'edit' && selectedCustomer && (
        <EditCustomerOverlay customer={selectedCustomer} onSubmit={handleEditSubmit} />
      )}
      {showModal === 'create' && <CreateCustomerOverlay onSubmit={handleCreateSubmit} />}
      {showModal === 'resetPassword' && selectedCustomer && (
        <ResetPasswordOverlay
          customer={selectedCustomer}
          onSubmit={handleResetPasswordSubmit}
        />
      )}
      {showModal === 'delete' && selectedCustomer && (
        <DeleteCustomerOverlay
          customer={selectedCustomer}
          onSubmit={handleDeleteConfirm}
        />
      )}
    </div>
  );
}

function CustomerDetailsOverlay({ customer }: { customer: UserWithRoles }) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  const getUserStatus = (c: UserWithRoles) => {
    if (c.lockoutEnd && new Date(c.lockoutEnd) > new Date()) {
      return { status: 'Locked', className: 'bg-red-100 text-red-800' };
    }
    if (!c.emailConfirmed) {
      return { status: 'Unverified', className: 'bg-amber-100 text-amber-800' };
    }
    return { status: 'Active', className: 'bg-emerald-100 text-emerald-800' };
  };

  const status = getUserStatus(customer);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-person-circle mr-2 text-berryfy-primary"></i>
            Customer Details
          </h5>
          <a
            href="/admin/customers"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="grid grid-cols-1 gap-4 px-6 py-5 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <h6 className="text-sm font-semibold text-slate-800">Basic Information</h6>
            </div>
            <div className="space-y-3 p-4 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Full Name
                </div>
                <p className="mt-0.5 text-slate-900">
                  {customer.firstName && customer.lastName
                    ? `${customer.firstName} ${customer.lastName}`
                    : 'No name provided'}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">Email</div>
                <p className="mt-0.5 text-slate-900">{customer.email}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Username
                </div>
                <p className="mt-0.5 text-slate-900">{customer.userName}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Customer ID
                </div>
                <p className="mt-0.5 text-slate-900">#{customer.id}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <h6 className="text-sm font-semibold text-slate-800">Account Status</h6>
            </div>
            <div className="space-y-3 p-4 text-sm">
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">Status</div>
                <span
                  className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}
                >
                  {status.status}
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Email Verified
                </div>
                <p className="mt-0.5">
                  {customer.emailConfirmed ? (
                    <span className="font-medium text-emerald-600">
                      <i className="bi bi-check-circle mr-1"></i>Verified
                    </span>
                  ) : (
                    <span className="font-medium text-red-600">
                      <i className="bi bi-x-circle mr-1"></i>Not Verified
                    </span>
                  )}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Failed Login Attempts
                </div>
                <span
                  className={`mt-1 inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    customer.accessFailedCount > 0
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {customer.accessFailedCount}
                </span>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Lockout End
                </div>
                <p className="mt-0.5 text-slate-900">{formatDate(customer.lockoutEnd)}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/customers"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </a>
        </div>
      </div>
    </div>
  );
}

function EditCustomerOverlay({
  customer,
  onSubmit,
}: {
  customer: UserWithRoles;
  onSubmit: any;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-pencil mr-2 text-berryfy-primary"></i>
            Edit Customer
          </h5>
          <a
            href="/admin/customers"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={onSubmit}>
          <div className="space-y-4 px-6 py-5">
            <input type="hidden" name="userId" value={customer.id} />

            <div>
              <label
                htmlFor="firstName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                First Name
              </label>
              <input
                type="text"
                className={inputClass}
                id="firstName"
                name="firstName"
                defaultValue={customer.firstName || ''}
              />
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Last Name
              </label>
              <input
                type="text"
                className={inputClass}
                id="lastName"
                name="lastName"
                defaultValue={customer.lastName || ''}
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email Address
              </label>
              <input
                type="email"
                className={inputClass}
                id="email"
                name="email"
                defaultValue={customer.email}
                required
              />
            </div>

            <div>
              <label
                htmlFor="userName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Username
              </label>
              <input
                type="text"
                className={inputClass}
                id="userName"
                name="userName"
                defaultValue={customer.userName}
                required
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                id="emailConfirmed"
                name="emailConfirmed"
                defaultChecked={customer.emailConfirmed}
                className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
              />
              <span>Email Verified</span>
            </label>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/customers"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            >
              <i className="bi bi-save mr-1.5"></i>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateCustomerOverlay({ onSubmit }: { onSubmit: any }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-person-plus mr-2 text-berryfy-primary"></i>
            Add New Customer
          </h5>
          <a
            href="/admin/customers"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={onSubmit}>
          <div className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="firstName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                First Name
              </label>
              <input
                type="text"
                className={inputClass}
                id="firstName"
                name="firstName"
                placeholder="Enter first name"
              />
            </div>

            <div>
              <label
                htmlFor="lastName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Last Name
              </label>
              <input
                type="text"
                className={inputClass}
                id="lastName"
                name="lastName"
                placeholder="Enter last name"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email Address *
              </label>
              <input
                type="email"
                className={inputClass}
                id="email"
                name="email"
                placeholder="Enter email address"
                required
              />
            </div>

            <div>
              <label
                htmlFor="userName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Username *
              </label>
              <input
                type="text"
                className={inputClass}
                id="userName"
                name="userName"
                placeholder="Enter username"
                required
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password *
              </label>
              <input
                type="password"
                className={inputClass}
                id="password"
                name="password"
                placeholder="Enter password"
                minLength={6}
                required
              />
              <p className="mt-1 text-xs text-slate-500">
                Password must be at least 6 characters long.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700">
              <input
                type="checkbox"
                id="emailConfirmed"
                name="emailConfirmed"
                className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
              />
              <span>Mark email as verified</span>
            </label>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/customers"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            >
              <i className="bi bi-person-plus mr-1.5"></i>
              Create Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ResetPasswordOverlay({
  customer,
  onSubmit,
}: {
  customer: UserWithRoles;
  onSubmit: any;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-key mr-2 text-amber-500"></i>
            Reset Password
          </h5>
          <a
            href="/admin/customers"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={onSubmit}>
          <div className="space-y-4 px-6 py-5">
            <input type="hidden" name="userId" value={customer.id} />

            <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
              <span>
                You are about to reset the password for <strong>{customer.email}</strong>
              </span>
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                New Password *
              </label>
              <input
                type="password"
                className={inputClass}
                id="newPassword"
                name="newPassword"
                placeholder="Enter new password"
                minLength={6}
                required
              />
              <p className="mt-1 text-xs text-slate-500">
                Password must be at least 6 characters long.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Confirm New Password *
              </label>
              <input
                type="password"
                className={inputClass}
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm new password"
                minLength={6}
                required
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/customers"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-600"
            >
              <i className="bi bi-key mr-1.5"></i>
              Reset Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DeleteCustomerOverlay({
  customer,
  onSubmit,
}: {
  customer: UserWithRoles;
  onSubmit: any;
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-exclamation-triangle mr-2 text-red-600"></i>
            Delete Customer
          </h5>
          <a
            href="/admin/customers"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={onSubmit}>
          <input type="hidden" name="userId" value={customer.id} />
          <div className="space-y-4 px-6 py-5 text-sm text-slate-700">
            <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
              <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0"></i>
              <span>
                <strong>Warning!</strong> This action cannot be undone.
              </span>
            </div>

            <p>Are you sure you want to delete the customer account for:</p>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h6 className="font-semibold text-slate-900">
                {customer.firstName && customer.lastName
                  ? `${customer.firstName} ${customer.lastName}`
                  : 'No name provided'}
              </h6>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                <strong>Email:</strong> {customer.email}
                <br />
                <strong>Username:</strong> {customer.userName}
                <br />
                <strong>ID:</strong> #{customer.id}
              </p>
            </div>

            <p className="text-xs text-slate-500">
              This will permanently delete all customer data including orders, shopping
              cart, and account history.
            </p>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/customers"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              <i className="bi bi-trash mr-1.5"></i>
              Delete Customer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
