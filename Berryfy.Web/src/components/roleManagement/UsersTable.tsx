import React from 'react';
import { Role, UserWithRoles } from '../../types/roleManagement';
import { assignRoleToUserAction, removeRoleFromUserAction } from '../../lib/actions/roleManagement';

interface UsersTableProps {
  users: UserWithRoles[];
  roles: Role[];
  searchQuery: string;
  currentPage: number;
  totalPages: number;
  totalUsers: number;
  selectedUserId?: number;
  selectedRole?: string;
  searchParams: {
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
  };
}

export default function UsersTable({
  users,
  roles,
  searchQuery,
  currentPage,
  totalPages,
  totalUsers,
  selectedUserId,
  selectedRole,
  searchParams
}: UsersTableProps) {
  const createPageUrl = (page: number) => {
    const params = new URLSearchParams();
    params.set('tab', 'users');
    params.set('page', page.toString());
    if (searchQuery) {
      params.set('search', searchQuery);
    }
    if (selectedRole) {
      params.set('role', selectedRole);
    }
    if (selectedUserId) {
      params.set('user', selectedUserId.toString());
    }
    return `/admin/role-management?${params.toString()}#users-table`;
  };

  const createUserUrl = (userId?: number, additionalParams: Record<string, string> = {}) => {
    const params = new URLSearchParams();
    params.set('tab', 'users');
    if (searchQuery) {
      params.set('search', searchQuery);
    }
    if (currentPage > 1) {
      params.set('page', currentPage.toString());
    }
    if (selectedRole) {
      params.set('role', selectedRole);
    }
    if (userId) {
      params.set('user', userId.toString());
    }
    Object.entries(additionalParams).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });
    return `/admin/role-management?${params.toString()}#users-table`;
  };

  const getUserStatusColor = (user: UserWithRoles) => {
    if (user.lockoutEnd && new Date(user.lockoutEnd) > new Date()) {
      return 'bg-red-600 text-white';
    }
    if (!user.emailConfirmed) {
      return 'bg-amber-400 text-slate-900';
    }
    return 'bg-emerald-600 text-white';
  };

  const getUserStatus = (user: UserWithRoles) => {
    if (user.lockoutEnd && new Date(user.lockoutEnd) > new Date()) {
      return 'Locked';
    }
    if (!user.emailConfirmed) {
      return 'Unconfirmed';
    }
    return 'Active';
  };

  const getRoleBadgeClass = (role: string) => {
    const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold';
    if (role === 'SuperAdmin') return `${base} bg-red-600 text-white`;
    if (role === 'Admin') return `${base} bg-amber-400 text-slate-900`;
    if (role === 'User') return `${base} bg-berryfy-primary text-white`;
    return `${base} bg-slate-600 text-white`;
  };

  const getAvailableRolesForUser = (user: UserWithRoles) => {
    return roles.filter(role => !user.roles.includes(role.name));
  };

  const canModifyUser = (user: UserWithRoles) => {
    return !user.roles.includes('SuperAdmin');
  };

  return (
    <div className="p-5 sm:p-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <h3 className="mb-1 flex items-center text-xl font-semibold text-slate-900">
            <svg className="mr-2 h-5 w-5 text-berryfy-primary" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
            Users Management
          </h3>
          <p className="mb-0 text-sm text-slate-500">
            Manage user roles and permissions. Showing {users.length} of {totalUsers} users.
            {searchQuery && ` Filtered by "${searchQuery}".`}
            {selectedRole && ` Role filter: "${selectedRole}".`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <form action="/admin/role-management#users-table" method="get">
            <input type="hidden" name="tab" value="users" />
            {searchQuery && <input type="hidden" name="search" value={searchQuery} />}
            {selectedUserId && <input type="hidden" name="user" value={selectedUserId} />}
            <div className="flex items-center gap-1.5">
              <select
                name="role"
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                defaultValue={selectedRole || ''}
              >
                <option value="">All Roles</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
                title="Apply role filter"
              >
                <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M6 10.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 0 1h-3a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h7a.5.5 0 0 1 0 1h-7a.5.5 0 0 1-.5-.5zm-2-3a.5.5 0 0 1 .5-.5h11a.5.5 0 0 1 0 1h-11a.5.5 0 0 1-.5-.5z"/>
                </svg>
              </button>
            </div>
          </form>

          <form action="/admin/role-management#users-table" method="get">
            <input type="hidden" name="tab" value="users" />
            {selectedRole && <input type="hidden" name="role" value={selectedRole} />}
            {selectedUserId && <input type="hidden" name="user" value={selectedUserId} />}
            <div className="flex">
              <input
                type="text"
                name="search"
                defaultValue={searchQuery}
                className="block w-full rounded-l-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                placeholder="Search users..."
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 px-3 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Search users"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>

      {(searchQuery || selectedRole) && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Active filters:</span>
          {searchQuery && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800">
              Search: &quot;{searchQuery}&quot;
              <a href={createUserUrl(selectedUserId, { role: selectedRole || '' })} className="ml-1 text-slate-500 hover:text-slate-900">
                ×
              </a>
            </span>
          )}
          {selectedRole && (
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800">
              Role: {selectedRole}
              <a href={createUserUrl(selectedUserId, { search: searchQuery })} className="ml-1 text-slate-500 hover:text-slate-900">
                ×
              </a>
            </span>
          )}
          <a
            href="/admin/role-management?tab=users#users-table"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Clear all
          </a>
        </div>
      )}

      <div id="users-table" className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3.5">User</th>
                <th scope="col" className="px-5 py-3.5">Status</th>
                <th scope="col" className="px-5 py-3.5">Current Roles</th>
                <th scope="col" className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center">
                      <svg className="mb-3 h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                      </svg>
                      <h6 className="font-semibold text-slate-700">No users found</h6>
                      <p className="mt-1 mb-0 text-xs text-slate-500">
                        {searchQuery || selectedRole ? 'No users match your search criteria.' : 'No users available in the system.'}
                      </p>
                      {(searchQuery || selectedRole) && (
                        <a
                          href="/admin/role-management?tab=users#users-table"
                          className="mt-3 inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          Clear filters
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const availableRoles = getAvailableRolesForUser(user);
                  const isExpanded = selectedUserId === user.id;
                  const userCanBeModified = canModifyUser(user);

                  return (
                    <React.Fragment key={user.id}>
                      <tr className={`transition hover:bg-slate-50 ${isExpanded ? 'bg-berryfy-primary/5' : ''}`}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-berryfy-primary/15 text-xs font-semibold text-berryfy-primary">
                              {user.firstName?.[0] || user.userName[0]}
                              {user.lastName?.[0] || ''}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {user.firstName && user.lastName
                                  ? `${user.firstName} ${user.lastName}`
                                  : user.userName
                                }
                              </div>
                              <div className="text-xs text-slate-500">{user.email}</div>
                              <div className="text-xs text-slate-400">ID: {user.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${getUserStatusColor(user)}`}>
                            {getUserStatus(user)}
                          </span>
                          {user.accessFailedCount > 0 && (
                            <div className="mt-1 text-xs text-amber-600">
                              {user.accessFailedCount} failed attempts
                            </div>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {user.roles.length === 0 ? (
                              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                                No roles assigned
                              </span>
                            ) : (
                              user.roles.map(role => (
                                <span key={role} className={getRoleBadgeClass(role)}>
                                  {role}
                                </span>
                              ))
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            {userCanBeModified ? (
                              <a
                                href={createUserUrl(isExpanded ? undefined : user.id)}
                                className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                  isExpanded
                                    ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                                    : 'border-berryfy-primary bg-white text-berryfy-primary hover:bg-berryfy-primary hover:text-white'
                                }`}
                                title={isExpanded ? 'Collapse' : 'Manage roles'}
                              >
                                <svg className="mr-1 h-3.5 w-3.5" fill="currentColor" viewBox="0 0 16 16">
                                  {isExpanded ? (
                                    <path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"/>
                                  ) : (
                                    <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                                  )}
                                </svg>
                                {isExpanded ? 'Collapse' : 'Manage'}
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-semibold text-white">
                                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                                  <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                                </svg>
                                Protected
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>

                      {isExpanded && userCanBeModified && (
                        <tr className="bg-slate-50/80">
                          <td colSpan={4} className="px-5 py-5">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                              <div>
                                <h6 className="mb-3 text-sm font-semibold text-slate-900">Current Roles</h6>
                                {user.roles.length === 0 ? (
                                  <p className="text-xs text-slate-500">No roles assigned to this user.</p>
                                ) : (
                                  <div className="flex flex-col gap-2">
                                    {user.roles.map(role => (
                                      <div
                                        key={role}
                                        className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2"
                                      >
                                        <span className={getRoleBadgeClass(role)}>{role}</span>
                                        {role !== 'SuperAdmin' && (
                                          <form action={removeRoleFromUserAction} className="inline">
                                            <input type="hidden" name="userId" value={user.id} />
                                            <input type="hidden" name="roleName" value={role} />
                                            <input type="hidden" name="redirectUrl" value={createUserUrl(user.id)} />
                                            <button
                                              type="submit"
                                              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-red-200 text-red-600 transition hover:bg-red-600 hover:text-white"
                                              title={`Remove ${role} role`}
                                            >
                                              <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                                                <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                                              </svg>
                                            </button>
                                          </form>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>

                              <div>
                                <h6 className="mb-3 text-sm font-semibold text-slate-900">Assign New Role</h6>
                                {availableRoles.length === 0 ? (
                                  <p className="text-xs text-slate-500">All available roles have been assigned to this user.</p>
                                ) : (
                                  <form action={assignRoleToUserAction}>
                                    <input type="hidden" name="userId" value={user.id} />
                                    <input type="hidden" name="redirectUrl" value={createUserUrl(user.id)} />
                                    <div className="flex items-center gap-2">
                                      <select
                                        name="roleName"
                                        className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                                        required
                                      >
                                        <option value="">Select a role...</option>
                                        {availableRoles
                                          .filter(role => role.name !== 'SuperAdmin')
                                          .map((role) => (
                                            <option key={role.id} value={role.name}>
                                              {role.name}
                                              {['Admin', 'User'].includes(role.name) && ' (System Role)'}
                                            </option>
                                          ))
                                        }
                                      </select>
                                      <button
                                        type="submit"
                                        className="inline-flex shrink-0 items-center rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-emerald-700"
                                        title="Assign role"
                                      >
                                        <svg className="mr-1 h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                                          <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/>
                                        </svg>
                                        Assign
                                      </button>
                                    </div>
                                  </form>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="border-t border-slate-200 bg-slate-50/70 px-5 py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                Page {currentPage} of {totalPages} ({totalUsers} total users)
              </div>
              <nav aria-label="Users pagination">
                <ul className="mb-0 flex list-none items-center gap-1 p-0">
                  <li>
                    <a
                      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium transition ${
                        currentPage <= 1
                          ? 'pointer-events-none border-slate-200 bg-slate-100 text-slate-400'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-berryfy-primary'
                      }`}
                      href={currentPage > 1 ? createPageUrl(currentPage - 1) : '#'}
                      aria-label="Previous"
                      aria-disabled={currentPage <= 1}
                    >
                      <span aria-hidden="true">&laquo;</span>
                    </a>
                  </li>

                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }

                    const isCurrent = currentPage === pageNum;

                    return (
                      <li key={pageNum}>
                        <a
                          className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-medium transition ${
                            isCurrent
                              ? 'border-berryfy-primary bg-berryfy-primary font-semibold text-white'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-berryfy-primary'
                          }`}
                          href={createPageUrl(pageNum)}
                          aria-current={isCurrent ? 'page' : undefined}
                        >
                          {pageNum}
                        </a>
                      </li>
                    );
                  })}

                  <li>
                    <a
                      className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 text-xs font-medium transition ${
                        currentPage >= totalPages
                          ? 'pointer-events-none border-slate-200 bg-slate-100 text-slate-400'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-berryfy-primary'
                      }`}
                      href={currentPage < totalPages ? createPageUrl(currentPage + 1) : '#'}
                      aria-label="Next"
                      aria-disabled={currentPage >= totalPages}
                    >
                      <span aria-hidden="true">&raquo;</span>
                    </a>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
