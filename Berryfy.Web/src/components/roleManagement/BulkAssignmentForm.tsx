import { Role, UserWithRoles } from '../../types/roleManagement';
import { bulkAssignRolesAction } from '../../lib/actions/roleManagement';

interface BulkAssignmentFormProps {
  roles: Role[];
  users: UserWithRoles[];
  isExpanded?: boolean;
}

export default function BulkAssignmentForm({
  roles,
  users,
  isExpanded = false
}: BulkAssignmentFormProps) {
  const availableRoles = roles.filter(role => role.name !== 'SuperAdmin');
  const availableUsers = users.filter(user => !user.roles.includes('SuperAdmin'));

  return (
    <div className="mb-4">
      {!isExpanded ? (
        <div>
          <form action="/admin/role-management" method="get">
            <input type="hidden" name="expanded" value="bulk-assign" />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
            >
              <svg className="mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
              Bulk Assign Roles
            </button>
          </form>
        </div>
      ) : null}

      {isExpanded && (
        <div className="overflow-hidden rounded-xl border border-berryfy-primary/40 bg-white shadow-sm">
          <div className="flex items-center border-b border-berryfy-primary/20 bg-berryfy-primary/10 px-5 py-3.5">
            <svg className="mr-2 h-5 w-5 text-berryfy-primary" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
            <h5 className="mb-0 text-base font-semibold text-berryfy-primary">Bulk Role Assignment</h5>
          </div>
          <div className="p-5">
            {availableRoles.length === 0 || availableUsers.length === 0 ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
              >
                <div className="shrink-0">
                  <svg className="h-5 w-5 text-amber-500" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div>
                  {availableRoles.length === 0 ? (
                    <>No roles available for bulk assignment. SuperAdmin role cannot be bulk assigned.</>
                  ) : (
                    <>No users available for role assignment. SuperAdmin users cannot be modified via bulk assignment.</>
                  )}
                </div>
              </div>
            ) : (
              <form action={bulkAssignRolesAction}>
                <input type="hidden" name="redirectUrl" value="/admin/role-management?success=Bulk role assignment completed successfully" />

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label htmlFor="roleName" className="mb-1.5 block text-sm font-medium text-slate-700">
                      Select Role <span className="text-red-600">*</span>
                    </label>
                    <select
                      name="roleName"
                      id="roleName"
                      required
                      className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100"
                    >
                      <option value="">Choose a role...</option>
                      {availableRoles.map((role) => (
                        <option key={role.id} value={role.name}>
                          {role.name}
                          {['Admin', 'User'].includes(role.name) && ' (System Role)'}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Select Users <span className="text-red-600">*</span>
                    </label>
                    <div className="max-h-[200px] space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-3">
                      {availableUsers.length === 0 ? (
                        <p className="mb-0 text-xs text-slate-500">No users available</p>
                      ) : (
                        <>
                          {availableUsers.map((user) => (
                            <div key={user.id} className="flex items-start gap-2.5">
                              <input
                                type="checkbox"
                                name="userIds"
                                value={user.id}
                                className="mt-1 h-4 w-4 rounded border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                                id={`user-${user.id}`}
                              />
                              <label className="flex-1 cursor-pointer text-xs text-slate-700" htmlFor={`user-${user.id}`}>
                                <div className="flex flex-wrap items-start justify-between gap-2 sm:items-center">
                                  <div>
                                    <span className="font-medium text-slate-900">
                                      {user.firstName && user.lastName
                                        ? `${user.firstName} ${user.lastName}`
                                        : user.userName
                                      }
                                    </span>
                                    <br />
                                    <span className="text-slate-500">{user.email}</span>
                                  </div>
                                  <div>
                                    {user.roles.length > 0 && (
                                      <div className="flex flex-wrap gap-1">
                                        {user.roles.slice(0, 2).map(role => (
                                          <span
                                            key={role}
                                            className="inline-flex items-center rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                                          >
                                            {role}
                                          </span>
                                        ))}
                                        {user.roles.length > 2 && (
                                          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                            +{user.roles.length - 2}
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </label>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-500">
                      Select one or more users to assign the chosen role to.
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-sky-800"
                  >
                    <div className="shrink-0">
                      <svg className="h-4 w-4 text-sky-600" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <strong>Note:</strong> This will assign the selected role to all chosen users.
                      Users who already have this role will be skipped. SuperAdmin users and the SuperAdmin role are excluded for security.
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-col justify-end gap-2 sm:flex-row">
                  <a
                    href="/admin/role-management"
                    className="order-2 inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 sm:order-1"
                  >
                    Cancel
                  </a>

                  <button
                    type="submit"
                    className="btn-berryfy order-1 inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition disabled:opacity-50 sm:order-2"
                  >
                    <svg className="mr-2 h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                    </svg>
                    Assign Roles
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
