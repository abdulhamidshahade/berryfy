import { UserWithRoles, Role } from '../../types/roleManagement';
import {
  promoteUserToAdmin,
  demoteAdminUser,
  updateUserRoles,
  resetUserPassword,
  createAdminUser,
} from '../../lib/actions/user-actions';

interface UserManagementProps {
  users: UserWithRoles[];
  roles: Role[];
  currentUser: any;
  searchQuery?: string;
  statusFilter?: string;
  showModal?: string;
  selectedUserId?: string;
  showAll?: string;
}

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25';

export default function UserManagement({
  users,
  roles,
  currentUser,
  searchQuery = '',
  showModal,
  selectedUserId,
  showAll,
}: UserManagementProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString();
  };

  const getUserStatus = (user: UserWithRoles) => {
    if (user.lockoutEnd && new Date(user.lockoutEnd) > new Date()) {
      return { status: 'Locked', className: 'bg-red-100 text-red-800' };
    }
    if (!user.emailConfirmed) {
      return { status: 'Unverified', className: 'bg-amber-100 text-amber-800' };
    }
    return { status: 'Active', className: 'bg-emerald-100 text-emerald-800' };
  };

  const getHighestRole = (userRoles: string[]) => {
    if (userRoles.some((role) => role.toLowerCase().includes('superadmin'))) {
      return { role: 'Super Admin', className: 'bg-red-100 text-red-800' };
    }
    if (userRoles.some((role) => role.toLowerCase().includes('admin'))) {
      return {
        role: 'Admin',
        className: 'bg-berryfy-primary/15 text-berryfy-primary',
      };
    }
    return { role: 'User', className: 'bg-slate-100 text-slate-700' };
  };

  const adminUsers = users.filter((user: UserWithRoles) => {
    const userRoles = user.roles || [];
    return userRoles.some(
      (role: string) =>
        role.toLowerCase().includes('admin') ||
        role.toLowerCase().includes('superadmin')
    );
  });

  const regularUsers = users.filter((user: UserWithRoles) => {
    const userRoles = user.roles || [];
    return !userRoles.some(
      (role: string) =>
        role.toLowerCase().includes('admin') ||
        role.toLowerCase().includes('superadmin')
    );
  });

  const adminRoles = roles.filter(
    (role: Role) =>
      role.name.toLowerCase().includes('admin') ||
      role.name.toLowerCase().includes('superadmin')
  );

  const selectedUser = selectedUserId
    ? users.find((u) => u.id.toString() === selectedUserId)
    : null;

  const filteredAdminUsers = adminUsers.filter((user) => {
    if (searchQuery === '') return true;
    return (
      user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.userName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const filteredRegularUsers = regularUsers.filter((user) => {
    if (searchQuery === '') return true;
    return (
      user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.userName.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center text-2xl font-bold text-slate-900">
            <i className="bi bi-person-gear mr-2 text-berryfy-primary"></i>
            Admin Users Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage super admin and admin users with elevated privileges
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group">
          <a
            href="/admin/users/export"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-3.5 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-download mr-1.5"></i>
            Export
          </a>
          <a
            href="/admin/users?modal=promote"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-3.5 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-person-plus mr-1.5"></i>
            Promote User
          </a>
          <a
            href="/admin/users?modal=create"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-shield-plus mr-1.5"></i>
            Create Admin
          </a>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-red-500 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-red-600 uppercase">
                Super Admins
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {
                  adminUsers.filter((u) =>
                    u.roles.some((r) => r.toLowerCase().includes('superadmin'))
                  ).length
                }
              </div>
            </div>
            <i className="bi bi-shield-fill-exclamation text-3xl text-slate-300"></i>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-berryfy-primary bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-berryfy-primary uppercase">
                Admins
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {
                  adminUsers.filter((u) =>
                    u.roles.some(
                      (r) =>
                        r.toLowerCase().includes('admin') &&
                        !r.toLowerCase().includes('superadmin')
                    )
                  ).length
                }
              </div>
            </div>
            <i className="bi bi-shield-fill-check text-3xl text-slate-300"></i>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-500 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-emerald-600 uppercase">
                Active Admin Users
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {adminUsers.filter((u) => getUserStatus(u).status === 'Active').length}
              </div>
            </div>
            <i className="bi bi-check-circle text-3xl text-slate-300"></i>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-sky-500 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold tracking-wider text-sky-600 uppercase">
                Regular Users
              </div>
              <div className="mt-1 text-2xl font-bold text-slate-900">
                {regularUsers.length}
              </div>
            </div>
            <i className="bi bi-people text-3xl text-slate-300"></i>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <form method="GET" action="/admin/users">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-10">
              <i className="bi bi-search pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm text-slate-400"></i>
              <input
                type="text"
                className="block w-full rounded-lg border border-slate-300 bg-white py-2 pr-3.5 pl-10 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                name="search"
                placeholder="Search users by name, email, or username..."
                defaultValue={searchQuery}
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
              >
                <i className="bi bi-search mr-1.5"></i>
                Search
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Current Admin Users Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <h6 className="text-sm font-bold text-berryfy-primary">Current Admin Users</h6>
          <span className="inline-flex items-center rounded-full bg-berryfy-primary/15 px-2.5 py-0.5 text-xs font-semibold text-berryfy-primary">
            {filteredAdminUsers.length} Users
          </span>
        </div>
        <div className="p-5">
          {filteredAdminUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3 text-center">ID</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role Level</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">All Roles</th>
                    <th className="px-4 py-3">Last Activity</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAdminUsers.map((adminUser) => {
                    const status = getUserStatus(adminUser);
                    const highestRole = getHighestRole(adminUser.roles);
                    return (
                      <tr key={adminUser.id} className="transition hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-center font-semibold text-slate-700">
                          #{adminUser.id}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="berryfy-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white">
                              <i className="bi bi-shield-fill"></i>
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {adminUser.firstName && adminUser.lastName
                                  ? `${adminUser.firstName} ${adminUser.lastName}`
                                  : adminUser.userName}
                              </div>
                              <div className="text-xs text-slate-500">
                                @{adminUser.userName}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <a
                            href={`mailto:${adminUser.email}`}
                            className="text-berryfy-primary transition hover:underline"
                          >
                            {adminUser.email}
                          </a>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${highestRole.className}`}
                          >
                            <i className="bi bi-shield-fill text-[10px]"></i>
                            {highestRole.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}
                          >
                            {status.status}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1">
                            {adminUser.roles.map((role, index) => (
                              <span
                                key={index}
                                className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
                              >
                                {role}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {formatDate(adminUser.lockoutEnd)}
                        </td>
                        <td className="px-4 py-3">
                          <div className="inline-flex items-center gap-1" role="group">
                            <a
                              href={`/admin/users?modal=details&id=${adminUser.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-berryfy-primary/40 text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                              title="View Details"
                            >
                              <i className="bi bi-eye text-xs"></i>
                            </a>
                            <a
                              href={`/admin/users?modal=editRoles&id=${adminUser.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-slate-600 transition hover:bg-slate-100"
                              title="Edit Roles"
                            >
                              <i className="bi bi-shield-check text-xs"></i>
                            </a>
                            <a
                              href={`/admin/users?modal=resetPassword&id=${adminUser.id}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-amber-300 text-amber-700 transition hover:bg-amber-500 hover:text-white"
                              title="Reset Password"
                            >
                              <i className="bi bi-key text-xs"></i>
                            </a>
                            {adminUser.id !== currentUser.id && (
                              <a
                                href={`/admin/users?modal=demote&id=${adminUser.id}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red-300 text-red-600 transition hover:bg-red-600 hover:text-white"
                                title="Remove Admin"
                              >
                                <i className="bi bi-shield-x text-xs"></i>
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="py-10 text-center">
              <i className="bi bi-shield-exclamation mb-3 block text-5xl text-slate-300"></i>
              <h4 className="text-lg font-semibold text-slate-700">No admin users found</h4>
              <p className="mt-1 text-sm text-slate-500">
                {searchQuery
                  ? 'No admin users match your search criteria.'
                  : 'There are no users with admin privileges.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Regular Users Available for Promotion */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <h6 className="text-sm font-bold text-emerald-700">
            Users Available for Promotion
          </h6>
          <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
            {filteredRegularUsers.length} Users
          </span>
        </div>
        <div className="p-5">
          {filteredRegularUsers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wider text-slate-600 uppercase">
                  <tr>
                    <th className="px-4 py-3 text-center">ID</th>
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Current Status</th>
                    <th className="px-4 py-3 text-center">Email Verified</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRegularUsers
                    .slice(0, showAll === 'true' ? regularUsers.length : 10)
                    .map((regularUser) => {
                      const status = getUserStatus(regularUser);
                      return (
                        <tr
                          key={regularUser.id}
                          className="transition hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3 text-center font-semibold text-slate-700">
                            #{regularUser.id}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-500 text-white">
                                <i className="bi bi-person text-sm"></i>
                              </div>
                              <div>
                                <div className="font-semibold text-slate-900">
                                  {regularUser.firstName && regularUser.lastName
                                    ? `${regularUser.firstName} ${regularUser.lastName}`
                                    : regularUser.userName}
                                </div>
                                <div className="text-xs text-slate-500">
                                  @{regularUser.userName}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <a
                              href={`mailto:${regularUser.email}`}
                              className="text-berryfy-primary transition hover:underline"
                            >
                              {regularUser.email}
                            </a>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${status.className}`}
                            >
                              {status.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            {regularUser.emailConfirmed ? (
                              <i
                                className="bi bi-check-circle text-emerald-600"
                                title="Verified"
                              ></i>
                            ) : (
                              <i
                                className="bi bi-x-circle text-red-600"
                                title="Not Verified"
                              ></i>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1.5" role="group">
                              <form action={promoteUserToAdmin} className="inline">
                                <input type="hidden" name="userId" value={regularUser.id} />
                                <input type="hidden" name="roleName" value="Admin" />
                                <button
                                  type="submit"
                                  className="inline-flex items-center rounded-lg border border-berryfy-primary/40 bg-white px-2.5 py-1 text-xs font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                  title="Promote to Admin"
                                  disabled={!regularUser.emailConfirmed}
                                >
                                  <i className="bi bi-shield-plus mr-1"></i>
                                  Make Admin
                                </button>
                              </form>
                              <form action={promoteUserToAdmin} className="inline">
                                <input type="hidden" name="userId" value={regularUser.id} />
                                <input type="hidden" name="roleName" value="SuperAdmin" />
                                <button
                                  type="submit"
                                  className="inline-flex items-center rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                  title="Promote to Super Admin"
                                  disabled={!regularUser.emailConfirmed}
                                >
                                  <i className="bi bi-shield-fill-exclamation mr-1"></i>
                                  Super Admin
                                </button>
                              </form>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              {filteredRegularUsers.length > 10 && showAll !== 'true' && (
                <div className="mt-4 text-center">
                  <a
                    href="/admin/users?showAll=true"
                    className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary/40 bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                  >
                    View All {filteredRegularUsers.length} Users
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="py-10 text-center">
              <i className="bi bi-people mb-3 block text-5xl text-slate-300"></i>
              <h4 className="text-lg font-semibold text-slate-700">
                No regular users found
              </h4>
              <p className="mt-1 text-sm text-slate-500">
                {searchQuery
                  ? 'No regular users match your search criteria.'
                  : 'All users in the system already have admin privileges.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showModal === 'details' && selectedUser && (
        <UserDetailsOverlay user={selectedUser} />
      )}
      {showModal === 'editRoles' && selectedUser && (
        <EditUserRolesOverlay user={selectedUser} roles={roles} />
      )}
      {showModal === 'resetPassword' && selectedUser && (
        <ResetPasswordOverlay user={selectedUser} />
      )}
      {showModal === 'demote' && selectedUser && (
        <DemoteUserOverlay user={selectedUser} />
      )}
      {showModal === 'promote' && (
        <PromoteUserOverlay
          regularUsers={regularUsers.filter((u) => u.emailConfirmed)}
          adminRoles={adminRoles}
        />
      )}
      {showModal === 'create' && <CreateAdminOverlay adminRoles={adminRoles} />}
    </div>
  );
}

function UserDetailsOverlay({ user }: { user: UserWithRoles }) {
  const getUserStatus = (u: UserWithRoles) => {
    if (u.lockoutEnd && new Date(u.lockoutEnd) > new Date()) {
      return { status: 'Locked', className: 'bg-red-100 text-red-800' };
    }
    if (!u.emailConfirmed) {
      return { status: 'Unverified', className: 'bg-amber-100 text-amber-800' };
    }
    return { status: 'Active', className: 'bg-emerald-100 text-emerald-800' };
  };

  const status = getUserStatus(user);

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
            User Details
          </h5>
          <a
            href="/admin/users"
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
                  {user.firstName && user.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : 'No name provided'}
                </p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">Email</div>
                <p className="mt-0.5 text-slate-900">{user.email}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Username
                </div>
                <p className="mt-0.5 text-slate-900">{user.userName}</p>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  User ID
                </div>
                <p className="mt-0.5 text-slate-900">#{user.id}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <h6 className="text-sm font-semibold text-slate-800">
                Account Status &amp; Roles
              </h6>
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
                <div className="text-xs font-semibold text-slate-500 uppercase">Roles</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  {user.roles.map((role, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center rounded-full bg-berryfy-primary/15 px-2.5 py-0.5 text-xs font-medium text-berryfy-primary"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500 uppercase">
                  Email Verified
                </div>
                <p className="mt-0.5">
                  {user.emailConfirmed ? (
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
                    user.accessFailedCount > 0
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {user.accessFailedCount}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/users"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </a>
        </div>
      </div>
    </div>
  );
}

function EditUserRolesOverlay({ user, roles }: { user: UserWithRoles; roles: Role[] }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-shield-check mr-2 text-berryfy-primary"></i>
            Edit User Roles
          </h5>
          <a
            href="/admin/users"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={updateUserRoles}>
          <div className="space-y-4 px-6 py-5">
            <input type="hidden" name="userId" value={user.id} />

            <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
              <span>
                Managing roles for:{' '}
                <strong>
                  {user.firstName && user.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : user.userName}{' '}
                  ({user.email})
                </strong>
              </span>
            </div>

            <div>
              <span className="mb-2 block text-sm font-semibold text-slate-700">
                Assign Roles:
              </span>
              <div className="space-y-2">
                {roles.map((role) => (
                  <label
                    key={role.id}
                    htmlFor={`role-${role.id}`}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      id={`role-${role.id}`}
                      name="roles"
                      value={role.name}
                      defaultChecked={user.roles.includes(role.name)}
                      className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                    />
                    <span>{role.name}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/users"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            >
              <i className="bi bi-save mr-1.5"></i>
              Update Roles
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ResetPasswordOverlay({ user }: { user: UserWithRoles }) {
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
            href="/admin/users"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={resetUserPassword}>
          <div className="space-y-4 px-6 py-5">
            <input type="hidden" name="userId" value={user.id} />

            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <i className="bi bi-exclamation-triangle mt-0.5 shrink-0 text-amber-600"></i>
              <span>
                You are about to reset the password for <strong>{user.email}</strong>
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
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/users"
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

function DemoteUserOverlay({ user }: { user: UserWithRoles }) {
  const adminRoles = user.roles.filter(
    (role) =>
      role.toLowerCase().includes('admin') ||
      role.toLowerCase().includes('superadmin')
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-lg rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-shield-x mr-2 text-red-600"></i>
            Remove Admin Privileges
          </h5>
          <a
            href="/admin/users"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <div className="space-y-4 px-6 py-5 text-sm text-slate-700">
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-800">
            <i className="bi bi-exclamation-triangle-fill mt-0.5 shrink-0"></i>
            <span>
              <strong>Warning!</strong> This will remove admin privileges.
            </span>
          </div>

          <p>Are you sure you want to remove admin privileges from:</p>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h6 className="font-semibold text-slate-900">
              {user.firstName && user.lastName
                ? `${user.firstName} ${user.lastName}`
                : user.userName}
            </h6>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              <strong>Email:</strong> {user.email}
              <br />
              <strong>Current Admin Roles:</strong> {adminRoles.join(', ')}
              <br />
              <strong>ID:</strong> #{user.id}
            </p>
          </div>

          <div>
            <p className="mb-2 text-xs text-slate-500">
              Choose which admin role to remove:
            </p>
            <div className="flex flex-wrap gap-2">
              {adminRoles.map((role) => (
                <form key={role} action={demoteAdminUser} className="inline">
                  <input type="hidden" name="userId" value={user.id} />
                  <input type="hidden" name="roleName" value={role} />
                  <button
                    type="submit"
                    className="inline-flex items-center rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-600 hover:text-white"
                  >
                    Remove {role}
                  </button>
                </form>
              ))}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end border-t border-slate-200 px-6 py-4">
          <a
            href="/admin/users"
            className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </a>
        </div>
      </div>
    </div>
  );
}

function PromoteUserOverlay({
  regularUsers,
  adminRoles,
}: {
  regularUsers: UserWithRoles[];
  adminRoles: Role[];
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-person-plus mr-2 text-berryfy-primary"></i>
            Promote User to Admin
          </h5>
          <a
            href="/admin/users"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={promoteUserToAdmin}>
          <div className="space-y-4 px-6 py-5">
            <div>
              <label
                htmlFor="promoteUserId"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Select User
              </label>
              <select
                id="promoteUserId"
                className={inputClass}
                name="userId"
                required
              >
                <option value="">Choose a user to promote...</option>
                {regularUsers.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName} (${user.email})`
                      : `${user.userName} (${user.email})`}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="promoteRoleName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Admin Role
              </label>
              <select
                id="promoteRoleName"
                className={inputClass}
                name="roleName"
                required
              >
                <option value="">Select admin role...</option>
                {adminRoles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
              <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
              <span>
                <strong>Note:</strong> Promoting a user to admin will grant them access to
                the admin dashboard and management features.
              </span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/users"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            >
              <i className="bi bi-shield-plus mr-1.5"></i>
              Promote User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CreateAdminOverlay({ adminRoles }: { adminRoles: Role[] }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-4 backdrop-blur-xs"
    >
      <div className="my-8 w-full max-w-2xl rounded-xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h5 className="flex items-center text-lg font-semibold text-slate-900">
            <i className="bi bi-shield-plus mr-2 text-berryfy-primary"></i>
            Create New Admin User
          </h5>
          <a
            href="/admin/users"
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <i className="bi bi-x-lg text-sm"></i>
          </a>
        </div>
        <form action={createAdminUser}>
          <div className="space-y-4 px-6 py-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="createFirstName"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  First Name
                </label>
                <input
                  id="createFirstName"
                  type="text"
                  className={inputClass}
                  name="firstName"
                />
              </div>
              <div>
                <label
                  htmlFor="createLastName"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Last Name
                </label>
                <input
                  id="createLastName"
                  type="text"
                  className={inputClass}
                  name="lastName"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="createEmail"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Email Address *
              </label>
              <input
                id="createEmail"
                type="email"
                className={inputClass}
                name="email"
                required
              />
            </div>
            <div>
              <label
                htmlFor="createUserName"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Username *
              </label>
              <input
                id="createUserName"
                type="text"
                className={inputClass}
                name="userName"
                required
              />
            </div>
            <div>
              <label
                htmlFor="createPassword"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Password *
              </label>
              <input
                id="createPassword"
                type="password"
                className={inputClass}
                name="password"
                minLength={6}
                required
              />
              <p className="mt-1 text-xs text-slate-500">
                Password must be at least 6 characters long.
              </p>
            </div>
            <div>
              <span className="mb-2 block text-sm font-medium text-slate-700">
                Admin Roles
              </span>
              <div className="space-y-2">
                {adminRoles.map((role) => (
                  <label
                    key={role.id}
                    htmlFor={`admin-role-${role.id}`}
                    className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700"
                  >
                    <input
                      type="checkbox"
                      name="roles"
                      value={role.name}
                      id={`admin-role-${role.id}`}
                      className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                    />
                    <span>{role.name}</span>
                  </label>
                ))}
              </div>
            </div>
            <label
              htmlFor="emailConfirmed"
              className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-700"
            >
              <input
                type="checkbox"
                name="emailConfirmed"
                id="emailConfirmed"
                className="h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
              />
              <span>Mark email as verified</span>
            </label>
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <i className="bi bi-exclamation-triangle mt-0.5 shrink-0 text-amber-600"></i>
              <span>
                <strong>Security Note:</strong> The user will be created with the provided
                password. They should change it on first login.
              </span>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
            <a
              href="/admin/users"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </a>
            <button
              type="submit"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
            >
              <i className="bi bi-person-plus mr-1.5"></i>
              Create Admin User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
