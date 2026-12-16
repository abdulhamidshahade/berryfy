import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import RoleManagementHeader from '../../../components/roleManagement/RoleManagementHeader';
import RoleManagementStats from '../../../components/roleManagement/RoleManagementStats';
import RoleManagementTabs from '../../../components/roleManagement/RoleManagementTabs';
import RolesTable from '../../../components/roleManagement/RolesTable';
import UsersTable from '../../../components/roleManagement/UsersTable';
import CreateRoleForm from '../../../components/roleManagement/CreateRoleForm';
import BulkAssignmentForm from '../../../components/roleManagement/BulkAssignmentForm';
import { getRoleManagementData } from '../../../lib/actions/roleManagement';

interface RoleManagementPageProps {
  searchParams: Promise<{
    tab?: string;
    search?: string;
    page?: string;
    expanded?: string;
    edit?: string;
    expand?: string;
    user?: string;
    error?: string;
    success?: string;
    role?: string;
  }>;
}

function hasSuperAdminRole(roles: string[] | undefined): boolean {
  return (roles ?? []).some((r) => r.toLowerCase() === 'superadmin');
}

async function checkSuperAdminAccess() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/login?redirectTo=/admin/role-management');
  }

  if (!hasSuperAdminRole(user.roles)) {
    redirect(
      '/?error=' +
        encodeURIComponent('SuperAdmin access is required for role management.')
    );
  }

  return user;
}

function LoadingSpinner() {
  return (
    <div className="flex min-h-[400px] items-center justify-center">
      <div
        className="h-12 w-12 animate-spin rounded-full border-4 border-berryfy-primary border-t-transparent"
        role="status"
      >
        <span className="sr-only">Loading...</span>
      </div>
    </div>
  );
}

function ErrorDisplay({ error }: { error: string }) {
  return (
    <div className="min-h-screen bg-slate-50 py-6">
      <div className="mx-auto max-w-7xl px-4">
        <div
          className="rounded-xl border border-red-300 bg-red-50 p-5 text-red-800"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <div className="shrink-0 pt-0.5">
              <svg
                className="text-red-600"
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h6 className="mb-1 text-base font-semibold text-red-800">
                Error Loading Data
              </h6>
              <p className="text-sm text-red-700">{error}</p>
              <div className="mt-3">
                <a
                  href="/admin/role-management"
                  className="inline-flex items-center rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
                >
                  Try Again
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function SuccessMessage({ message }: { message: string }) {
  return (
    <div
      className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
      role="alert"
    >
      <div className="flex items-center gap-3">
        <div className="shrink-0">
          <svg
            className="text-emerald-600"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <p className="font-medium text-emerald-800">{message}</p>
      </div>
      <form action="/admin/role-management" method="get" className="inline">
        <button
          type="submit"
          aria-label="Close"
          className="rounded p-1 text-emerald-700 opacity-70 transition hover:bg-emerald-100 hover:opacity-100"
        >
          <i className="bi bi-x-lg text-xs"></i>
        </button>
      </form>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div
      className="mb-4 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
      role="alert"
    >
      <div className="flex items-center gap-3">
        <div className="shrink-0">
          <svg
            className="text-red-600"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
              clipRule="evenodd"
            />
          </svg>
        </div>
        <p className="font-medium text-red-800">{message}</p>
      </div>
      <form action="/admin/role-management" method="get" className="inline">
        <button
          type="submit"
          aria-label="Close"
          className="rounded p-1 text-red-700 opacity-70 transition hover:bg-red-100 hover:opacity-100"
        >
          <i className="bi bi-x-lg text-xs"></i>
        </button>
      </form>
    </div>
  );
}

export default async function RoleManagementPage({
  searchParams,
}: RoleManagementPageProps) {
  const currentUser = await checkSuperAdminAccess();

  const params = await searchParams;
  const activeTab = params.tab || 'overview';
  const searchQuery = params.search || '';
  const currentPage = Math.max(1, parseInt(params.page || '1'));
  const expandedForm = params.expanded;
  const editingRoleId = params.edit;
  const expandedRoleId = params.expand;
  const selectedUserId = params.user ? parseInt(params.user) : undefined;
  const errorMessage = params.error;
  const successMessage = params.success;
  const selectedRole = params.role;

  const { roles, users, stats, error } = await getRoleManagementData();

  if (error) {
    return <ErrorDisplay error={error} />;
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      searchQuery === '' ||
      [
        user.userName,
        user.email,
        user.firstName || '',
        user.lastName || '',
        ...user.roles,
      ].some((field) => field.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesRole = !selectedRole || user.roles.includes(selectedRole);

    return matchesSearch && matchesRole;
  });

  const filteredRoles = roles.filter(
    (role) =>
      searchQuery === '' ||
      (role.name ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const usersPerPage = 10;
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage);
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  const startIndex = (safePage - 1) * usersPerPage;
  const paginatedUsers = filteredUsers.slice(startIndex, startIndex + usersPerPage);

  const roleDistribution = {
    superAdmins: users.filter((u) => u.roles.includes('SuperAdmin')).length,
    admins: users.filter((u) => u.roles.includes('Admin')).length,
    regularUsers: users.filter(
      (u) =>
        u.roles.includes('User') &&
        !u.roles.includes('Admin') &&
        !u.roles.includes('SuperAdmin')
    ).length,
    unassigned: users.filter((u) => u.roles.length === 0).length,
    totalWithRoles: users.filter((u) => u.roles.length > 0).length,
  };

  const additionalStats = {
    customRoles: roles.filter(
      (r) => !['SuperAdmin', 'Admin', 'User'].includes(r.name)
    ).length,
    systemRoles: roles.filter((r) =>
      ['SuperAdmin', 'Admin', 'User'].includes(r.name)
    ).length,
    usersPerRole: roles.map((role) => ({
      roleName: role.name,
      userCount: users.filter((u) => u.roles.includes(role.name)).length,
    })),
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <RoleManagementHeader currentUser={currentUser} />

      <div className="mx-auto max-w-7xl py-4">
        {successMessage && <SuccessMessage message={decodeURIComponent(successMessage)} />}
        {errorMessage && <ErrorMessage message={decodeURIComponent(errorMessage)} />}

        {stats && (
          <Suspense fallback={<LoadingSpinner />}>
            <RoleManagementStats
              stats={{
                ...stats,
                additionalStats,
              }}
            />
          </Suspense>
        )}

        <RoleManagementTabs
          activeTab={activeTab}
          searchParams={params}
          rolesCount={filteredRoles.length}
          usersCount={filteredUsers.length}
        />

        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          {activeTab === 'overview' && (
            <div className="p-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="h-full rounded-xl border border-slate-200 p-5">
                  <h3 className="mb-4 flex items-center text-base font-semibold text-slate-900">
                    <svg
                      className="mr-2 text-berryfy-primary"
                      width="20"
                      height="20"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.847a4.5 4.5 0 003.09 3.09L15.75 12l-2.847.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 00-2.456 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z"
                      />
                    </svg>
                    Quick Actions
                  </h3>
                  <div className="flex flex-col gap-3">
                    <CreateRoleForm isExpanded={expandedForm === 'create-role'} />
                    <BulkAssignmentForm
                      roles={roles}
                      users={users}
                      isExpanded={expandedForm === 'bulk-assign'}
                    />
                  </div>
                </div>

                <div className="h-full rounded-xl border border-slate-200 p-5">
                  <h3 className="mb-4 flex items-center text-base font-semibold text-slate-900">
                    <svg
                      className="mr-2 text-berryfy-primary"
                      width="20"
                      height="20"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth="1.5"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0018 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l-1-3m1 3l-1-3m-16.5 0h2.25"
                      />
                    </svg>
                    System Overview
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Total Roles:</span>
                      <span className="font-semibold text-berryfy-primary">{roles.length}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">System Roles:</span>
                      <span className="font-semibold text-slate-700">
                        {additionalStats.systemRoles}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Custom Roles:</span>
                      <span className="font-semibold text-sky-600">
                        {additionalStats.customRoles}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Total Users:</span>
                      <span className="font-semibold text-berryfy-primary">{users.length}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Super Admins:</span>
                      <span className="font-semibold text-red-600">
                        {roleDistribution.superAdmins}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Admins:</span>
                      <span className="font-semibold text-amber-600">
                        {roleDistribution.admins}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Regular Users:</span>
                      <span className="font-semibold text-emerald-600">
                        {roleDistribution.regularUsers}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-1 rounded-lg bg-slate-50 px-3 py-2">
                      <span className="text-xs text-slate-500">Unassigned:</span>
                      <span className="font-semibold text-slate-600">
                        {roleDistribution.unassigned}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5">
                    <h6 className="mb-3 text-xs font-semibold tracking-wider text-slate-500 uppercase">
                      Role Usage
                    </h6>
                    <div className="space-y-2.5">
                      {additionalStats.usersPerRole
                        .filter((r) => r.userCount > 0)
                        .sort((a, b) => b.userCount - a.userCount)
                        .slice(0, 5)
                        .map((role) => (
                          <div key={role.roleName}>
                            <div className="mb-1 flex items-center justify-between text-xs">
                              <span className="text-slate-600">{role.roleName}</span>
                              <span className="font-semibold text-slate-800">
                                {role.userCount}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-berryfy-primary"
                                style={{
                                  width: `${users.length > 0 ? (role.userCount / users.length) * 100 : 0}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <Suspense fallback={<LoadingSpinner />}>
              <RolesTable
                roles={filteredRoles}
                users={users}
                searchQuery={searchQuery}
                editingRoleId={editingRoleId}
                expandedRoleId={expandedRoleId}
                searchParams={params}
              />
            </Suspense>
          )}

          {activeTab === 'users' && (
            <Suspense fallback={<LoadingSpinner />}>
              <UsersTable
                users={paginatedUsers}
                roles={roles}
                searchQuery={searchQuery}
                currentPage={safePage}
                totalPages={totalPages}
                totalUsers={filteredUsers.length}
                selectedUserId={selectedUserId}
                selectedRole={selectedRole}
                searchParams={params}
              />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Role Management - Berryfy Admin',
  description: 'Manage user roles and permissions in the Berryfy system',
};
