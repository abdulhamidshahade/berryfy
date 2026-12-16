import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { RoleManagementService } from '../../../lib/services/roleManagement/service';
import { UserWithRoles, Role } from '../../../types/roleManagement';
import UserManagement from '../../../components/admin/UserManagement';

interface UsersPageProps {
  searchParams: Promise<{
    search?: string;
    status?: string;
    modal?: string;
    id?: string;
    showAll?: string;
    success?: string;
    error?: string;
  }>;
}

export default async function UsersPage({ searchParams }: UsersPageProps) {
  const user = await getCurrentUser();
  const resolvedSearchParams = await searchParams;
  if (!user) {
    redirect('/auth/login?redirectTo=/admin/users');
  }

  const userRoles = user.roles || [];
  const hasAdminRole = userRoles.some(
    (role: string) => role === 'Admin' || role === 'SuperAdmin'
  );

  if (!hasAdminRole) {
    redirect(
      '/?error=' + encodeURIComponent('You do not have permission to access this page')
    );
  }

  let users: UserWithRoles[] = [];
  let roles: Role[] = [];

  try {
    const [usersResponse, rolesResponse] = await Promise.all([
      RoleManagementService.getAllUsers(),
      RoleManagementService.getAllRoles(),
    ]);
    users = usersResponse || [];
    roles = rolesResponse.data || [];
  } catch (error) {
    console.error('Failed to fetch data:', error);
  }

  return (
    <div className="space-y-4 p-2 sm:p-4">
      {resolvedSearchParams.success && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <i className="bi bi-check-circle shrink-0"></i>
            <span>{decodeURIComponent(resolvedSearchParams.success)}</span>
          </div>
          <a
            href="/admin/users"
            aria-label="Close"
            className="shrink-0 rounded p-1 text-emerald-700 opacity-70 transition hover:bg-emerald-100 hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      {resolvedSearchParams.error && (
        <div
          className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <div className="flex items-center gap-2">
            <i className="bi bi-exclamation-triangle shrink-0"></i>
            <span>{decodeURIComponent(resolvedSearchParams.error)}</span>
          </div>
          <a
            href="/admin/users"
            aria-label="Close"
            className="shrink-0 rounded p-1 text-red-700 opacity-70 transition hover:bg-red-100 hover:opacity-100"
          >
            <i className="bi bi-x-lg text-xs"></i>
          </a>
        </div>
      )}

      <UserManagement
        users={users}
        roles={roles}
        currentUser={user}
        searchQuery={resolvedSearchParams.search}
        statusFilter={resolvedSearchParams.status}
        showModal={resolvedSearchParams.modal}
        selectedUserId={resolvedSearchParams.id}
        showAll={resolvedSearchParams.showAll}
      />
    </div>
  );
}

export const metadata = {
  title: 'Admin Users | Admin Dashboard | Berryfy',
  description: 'Manage super admin and admin users with elevated privileges.',
};
