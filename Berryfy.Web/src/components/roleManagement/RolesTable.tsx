import React from 'react';
import { Role, UserWithRoles } from '../../types/roleManagement';
import { updateRoleAction, deleteRoleAction } from '../../lib/actions/roleManagement';

interface RolesTableProps {
  roles: Role[];
  users: UserWithRoles[];
  searchQuery: string;
  editingRoleId?: string;
  expandedRoleId?: string;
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

export default function RolesTable({
  roles,
  users,
  searchQuery,
  editingRoleId,
  expandedRoleId,
  searchParams
}: RolesTableProps) {
  const createRoleUrl = (roleId?: string, action?: string) => {
    const params = new URLSearchParams();
    params.set('tab', 'roles');
    if (searchQuery) {
      params.set('search', searchQuery);
    }
    if (action === 'edit' && roleId) {
      params.set('edit', roleId);
    } else if (action === 'expand' && roleId) {
      params.set('expand', roleId);
    }
    return `/admin/role-management?${params.toString()}#roles-table`;
  };

  const getRoleUsageCount = (roleName: string) => {
    return users.filter(user => user.roles.includes(roleName)).length;
  };

  const getRoleBadgeClass = (role: Role) => {
    const base = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold';
    if (role.name === 'SuperAdmin') return `${base} bg-red-600 text-white`;
    if (role.name === 'Admin') return `${base} bg-amber-400 text-slate-900`;
    if (role.name === 'User') return `${base} bg-berryfy-primary text-white`;
    return `${base} bg-slate-600 text-white`;
  };

  const isSystemRole = (roleName: string) => {
    return ['SuperAdmin', 'Admin', 'User'].includes(roleName);
  };

  const canDeleteRole = (role: Role) => {
    return !isSystemRole(role.name) && getRoleUsageCount(role.name) === 0;
  };

  const canEditRole = (role: Role) => {
    return !isSystemRole(role.name);
  };

  return (
    <div className="p-5 sm:p-6">
      <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex-1">
          <h3 className="mb-1 flex items-center text-xl font-semibold text-slate-900">
            <svg className="mr-2 h-5 w-5 text-berryfy-primary" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.623 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
            </svg>
            Roles Management
          </h3>
          <p className="mb-0 text-sm text-slate-500">
            Manage system roles and permissions. Showing {roles.length} roles.
            {searchQuery && ` Filtered by "${searchQuery}".`}
          </p>
        </div>

        <div>
          <form action="/admin/role-management#roles-table" method="get">
            <input type="hidden" name="tab" value="roles" />
            <div className="flex">
              <input
                type="text"
                name="search"
                defaultValue={searchQuery}
                className="block w-full rounded-l-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                placeholder="Search roles..."
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-r-lg border border-l-0 border-slate-300 bg-slate-50 px-3 py-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                aria-label="Search roles"
              >
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                </svg>
              </button>
            </div>
          </form>
        </div>
      </div>

      {searchQuery && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-500">Active filter:</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-800">
            Search: &quot;{searchQuery}&quot;
            <a href="/admin/role-management?tab=roles#roles-table" className="ml-1 text-slate-500 hover:text-slate-900">
              ×
            </a>
          </span>
          <a
            href="/admin/role-management?tab=roles#roles-table"
            className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Clear search
          </a>
        </div>
      )}

      <div id="roles-table" className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-5 py-3.5">Role</th>
                <th scope="col" className="px-5 py-3.5">Type</th>
                <th scope="col" className="px-5 py-3.5">Users</th>
                <th scope="col" className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {roles.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center">
                      <svg className="mb-3 h-12 w-12 text-slate-300" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.623 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                      </svg>
                      <h6 className="font-semibold text-slate-700">No roles found</h6>
                      <p className="mt-1 mb-0 text-xs text-slate-500">
                        {searchQuery ? 'No roles match your search criteria.' : 'No roles available in the system.'}
                      </p>
                      {searchQuery && (
                        <a
                          href="/admin/role-management?tab=roles#roles-table"
                          className="mt-3 inline-flex items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          Clear search
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                roles.map((role) => {
                  const usageCount = getRoleUsageCount(role.name);
                  const isExpanded = expandedRoleId === role.id;
                  const isEditing = editingRoleId === role.id;
                  const roleCanBeEdited = canEditRole(role);
                  const roleCanBeDeleted = canDeleteRole(role);

                  return (
                    <React.Fragment key={role.id}>
                      <tr className={`transition hover:bg-slate-50 ${isExpanded || isEditing ? 'bg-berryfy-primary/5' : ''}`}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className={getRoleBadgeClass(role)}>
                              {role.name}
                            </span>
                            <div>
                              <div className="font-semibold text-slate-900">{role.name}</div>
                              <div className="text-xs text-slate-500">ID: {role.id}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              isSystemRole(role.name)
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}
                          >
                            {isSystemRole(role.name) ? 'System Role' : 'Custom Role'}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-slate-900">{usageCount}</span>
                            <span className="text-xs text-slate-500">
                              {usageCount === 1 ? 'user' : 'users'}
                            </span>
                            {usageCount > 0 && (
                              <a
                                href={`/admin/role-management?tab=users&role=${encodeURIComponent(role.name)}#users-table`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-berryfy-primary/40 text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                                title="View users with this role"
                              >
                                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M1 2.828c.885-.37 2.154-.769 3.388-.893 1.33-.134 2.458.063 3.112.752v9.746c-.935-.53-2.12-.603-3.213-.493-1.18.12-2.37.461-3.287.811V2.828zm7.5-.141c.654-.689 1.782-.886 3.112-.752 1.234.124 2.503.523 3.388.893v9.923c-.918-.35-2.107-.692-3.287-.81-1.094-.111-2.278-.039-3.213.492V2.687zM8 1.783C7.015.936 5.587.81 4.287.94c-1.514.153-3.042.672-3.994 1.105A.5.5 0 0 0 0 2.5v11a.5.5 0 0 0 .707.455c.882-.4 2.303-.881 3.68-1.02 1.409-.142 2.59.087 3.223.877a.5.5 0 0 0 .78 0c.633-.79 1.814-1.019 3.222-.877 1.378.139 2.8.62 3.681 1.02A.5.5 0 0 0 16 13.5v-11a.5.5 0 0 0-.293-.455c-.952-.433-2.48-.952-3.994-1.105C10.413.809 8.985.936 8 1.783z"/>
                                </svg>
                              </a>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap items-center gap-2">
                            {roleCanBeEdited ? (
                              <>
                                <a
                                  href={createRoleUrl(isExpanded ? undefined : role.id, 'expand')}
                                  className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                    isExpanded
                                      ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                                      : 'border-sky-300 bg-white text-sky-700 hover:bg-sky-50'
                                  }`}
                                  title={isExpanded ? 'Collapse' : 'View details'}
                                >
                                  <svg className="mr-1 h-3.5 w-3.5" fill="currentColor" viewBox="0 0 16 16">
                                    {isExpanded ? (
                                      <path d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"/>
                                    ) : (
                                      <path d="M1.5 1.5A.5.5 0 0 1 2 1h12a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.128.334L10 8.692V13.5a.5.5 0 0 1-.342.474l-3 1A.5.5 0 0 1 6 14.5V8.692L1.628 3.834A.5.5 0 0 1 1.5 3.5v-2z"/>
                                    )}
                                  </svg>
                                  {isExpanded ? 'Collapse' : 'Details'}
                                </a>
                                <a
                                  href={createRoleUrl(isEditing ? undefined : role.id, 'edit')}
                                  className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                                    isEditing
                                      ? 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                                      : 'border-amber-300 bg-white text-amber-700 hover:bg-amber-50'
                                  }`}
                                  title={isEditing ? 'Cancel edit' : 'Edit role'}
                                >
                                  <svg className="mr-1 h-3.5 w-3.5" fill="currentColor" viewBox="0 0 16 16">
                                    {isEditing ? (
                                      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/>
                                    ) : (
                                      <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708L14.5 5.207l-3-3L12.146.146zm-.106 3.394L14.5 6l-3 3L5.5 9l.5-4 3.5-3.5zm-4.5 4.5L6.5 9l1 1 1-1-1-1z"/>
                                    )}
                                  </svg>
                                  {isEditing ? 'Cancel' : 'Edit'}
                                </a>
                                {roleCanBeDeleted && (
                                  <form action={deleteRoleAction} className="inline">
                                    <input type="hidden" name="roleName" value={role.name} />
                                    <input type="hidden" name="redirectUrl" value={createRoleUrl()} />
                                    <button
                                      type="submit"
                                      className="inline-flex items-center rounded-lg border border-red-300 bg-white px-2.5 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                                      title={`Delete role "${role.name}" - This action cannot be undone`}
                                    >
                                      <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 16 16">
                                        <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                                        <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                                      </svg>
                                    </button>
                                  </form>
                                )}
                              </>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-800">
                                <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                                  <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533L8.93 6.588zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0z"/>
                                </svg>
                                System Role
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-slate-50/80">
                          <td colSpan={4} className="px-5 py-5">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                              <div>
                                <h6 className="mb-3 text-sm font-semibold text-slate-900">Role Information</h6>
                                <dl className="grid grid-cols-1 gap-y-2 text-xs sm:grid-cols-3">
                                  <dt className="font-medium text-slate-500">Role ID:</dt>
                                  <dd className="text-slate-900 sm:col-span-2">{role.id}</dd>
                                  <dt className="font-medium text-slate-500">Role Name:</dt>
                                  <dd className="text-slate-900 sm:col-span-2">{role.name}</dd>
                                  <dt className="font-medium text-slate-500">Normalized Name:</dt>
                                  <dd className="text-slate-900 sm:col-span-2">{role.normalizedName}</dd>
                                  <dt className="font-medium text-slate-500">Type:</dt>
                                  <dd className="sm:col-span-2">
                                    <span
                                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                                        isSystemRole(role.name)
                                          ? 'bg-sky-100 text-sky-800'
                                          : 'bg-emerald-100 text-emerald-800'
                                      }`}
                                    >
                                      {isSystemRole(role.name) ? 'System Role' : 'Custom Role'}
                                    </span>
                                  </dd>
                                  <dt className="font-medium text-slate-500">Users Assigned:</dt>
                                  <dd className="text-slate-900 sm:col-span-2">{usageCount}</dd>
                                </dl>
                              </div>

                              <div>
                                <h6 className="mb-3 text-sm font-semibold text-slate-900">Role Usage</h6>
                                {usageCount === 0 ? (
                                  <p className="text-xs text-slate-500">No users are currently assigned to this role.</p>
                                ) : (
                                  <div>
                                    <p className="mb-2 text-xs text-slate-500">
                                      This role is assigned to {usageCount} {usageCount === 1 ? 'user' : 'users'}.
                                    </p>
                                    <a
                                      href={`/admin/role-management?tab=users&role=${encodeURIComponent(role.name)}#users-table`}
                                      className="inline-flex items-center rounded-lg border border-berryfy-primary px-3 py-1.5 text-xs font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
                                    >
                                      <svg className="mr-1.5 h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                                      </svg>
                                      View Users with this Role
                                    </a>
                                  </div>
                                )}

                                {roleCanBeEdited && (
                                  <div className="mt-4 border-t border-slate-200 pt-4">
                                    <h6 className="mb-2 text-xs font-semibold text-slate-900">Management Actions</h6>
                                    <div className="flex flex-wrap gap-2">
                                      <a
                                        href={createRoleUrl(role.id, 'edit')}
                                        className="inline-flex items-center rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-700 transition hover:bg-amber-50"
                                      >
                                        <svg className="mr-1.5 h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                                          <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708L14.5 5.207l-3-3L12.146.146zm-.106 3.394L14.5 6l-3 3L5.5 9l.5-4 3.5-3.5zm-4.5 4.5L6.5 9l1 1 1-1-1-1z"/>
                                        </svg>
                                        Edit Role
                                      </a>
                                      {roleCanBeDeleted && (
                                        <form action={deleteRoleAction} className="inline">
                                          <input type="hidden" name="roleName" value={role.name} />
                                          <input type="hidden" name="redirectUrl" value={createRoleUrl()} />
                                          <button
                                            type="submit"
                                            className="inline-flex items-center rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                                            title={`Delete role "${role.name}" - This action cannot be undone`}
                                          >
                                            <svg className="mr-1.5 h-3 w-3" fill="currentColor" viewBox="0 0 16 16">
                                              <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                                              <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                                            </svg>
                                            Delete Role
                                          </button>
                                        </form>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}

                      {isEditing && roleCanBeEdited && (
                        <tr className="bg-amber-50/50">
                          <td colSpan={4} className="px-5 py-5">
                            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
                              <div className="md:col-span-8">
                                <h6 className="mb-3 text-sm font-semibold text-slate-900">Edit Role</h6>
                                <form action={updateRoleAction}>
                                  <input type="hidden" name="oldRoleName" value={role.name} />
                                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                      <label htmlFor={`newRoleName-${role.id}`} className="mb-1.5 block text-sm font-medium text-slate-700">
                                        Role Name <span className="text-red-600">*</span>
                                      </label>
                                      <input
                                        type="text"
                                        name="newRoleName"
                                        id={`newRoleName-${role.id}`}
                                        defaultValue={role.name}
                                        required
                                        maxLength={50}
                                        pattern="^[a-zA-Z][a-zA-Z0-9\s]*$"
                                        title="Role name must start with a letter and contain only letters, numbers, and spaces"
                                        className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
                                        placeholder="Enter new role name"
                                        autoComplete="off"
                                      />
                                      <p className="mt-1 text-xs text-slate-500">
                                        Role names must start with a letter and can contain letters, numbers, and spaces (max 50 characters).
                                      </p>
                                    </div>
                                    <div className="flex items-end pb-5">
                                      <div className="flex flex-wrap gap-2">
                                        <button
                                          type="submit"
                                          className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                                        >
                                          <svg className="mr-1.5 h-3.5 w-3.5" fill="currentColor" viewBox="0 0 16 16">
                                            <path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"/>
                                          </svg>
                                          Save Changes
                                        </button>
                                        <a
                                          href={createRoleUrl()}
                                          className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                        >
                                          Cancel
                                        </a>
                                      </div>
                                    </div>
                                  </div>
                                </form>
                              </div>
                              <div className="md:col-span-4">
                                <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                                  <strong>Warning:</strong> Changing the role name will affect all users who have this role assigned.
                                </div>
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
      </div>
    </div>
  );
}
