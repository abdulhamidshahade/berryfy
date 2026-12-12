import { RoleStats } from '../../types/roleManagement';

interface RoleManagementStatsProps {
  stats: RoleStats;
}

export default function RoleManagementStats({ stats }: RoleManagementStatsProps) {
  const statsCards = [
    {
      name: 'Total Roles',
      value: stats.totalRoles,
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.623 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
        </svg>
      ),
      iconBoxClass: 'bg-berryfy-primary/10 text-berryfy-primary',
      subtitle: stats.additionalStats ? `${stats.additionalStats.systemRoles} system, ${stats.additionalStats.customRoles} custom` : undefined
    },
    {
      name: 'Total Users',
      value: stats.totalUsers,
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
      ),
      iconBoxClass: 'bg-emerald-50 text-emerald-600',
    },
    {
      name: 'Users with Roles',
      value: stats.usersWithRoles,
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
        </svg>
      ),
      iconBoxClass: 'bg-sky-50 text-sky-600',
    },
    {
      name: 'Users without Roles',
      value: stats.usersWithoutRoles,
      icon: (
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M22 10.5h-6m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.674-1.334c.343.684.526 1.445.526 2.227 0 .312-.026.614-.073.904M4 19.235a5.994 5.994 0 010-.114z" />
        </svg>
      ),
      iconBoxClass: 'bg-amber-50 text-amber-600',
    },
  ];

  const usersWithRolesPercentage = stats.totalUsers > 0
    ? Math.round((stats.usersWithRoles / stats.totalUsers) * 100)
    : 0;

  const avgRolesPerUser = stats.totalUsers > 0
    ? (stats.usersWithRoles / stats.totalUsers).toFixed(1)
    : '0';

  const barColors = [
    'bg-berryfy-primary',
    'bg-emerald-500',
    'bg-sky-500',
    'bg-amber-500',
    'bg-red-500',
    'bg-slate-500',
  ];

  return (
    <div className="mb-8 space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <div key={stat.name} className="h-full rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-4">
              <div className={`shrink-0 rounded-lg p-3 ${stat.iconBoxClass}`}>
                {stat.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-slate-500">
                  {stat.name}
                </div>
                <div className="text-xl font-bold text-slate-900">
                  {stat.value.toLocaleString()}
                </div>
                {stat.subtitle && (
                  <div className="text-xs text-slate-500">
                    {stat.subtitle}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-lg font-semibold text-slate-900">
          Role Assignment Overview
        </h3>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">Role Assignment Coverage</span>
              <span className="text-slate-500">{usersWithRolesPercentage}%</span>
            </div>
            <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-berryfy-primary transition-all"
                role="progressbar"
                style={{ width: `${usersWithRolesPercentage}%` }}
                aria-valuenow={usersWithRolesPercentage}
                aria-valuemin={0}
                aria-valuemax={100}
              ></div>
            </div>
            <p className="mb-0 text-xs text-slate-500">
              {stats.usersWithRoles} of {stats.totalUsers} users have assigned roles
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Role Coverage Rate:</span>
              <span
                className={`font-semibold ${
                  usersWithRolesPercentage >= 80
                    ? 'text-emerald-600'
                    : usersWithRolesPercentage >= 60
                    ? 'text-amber-600'
                    : 'text-red-600'
                }`}
              >
                {usersWithRolesPercentage}%
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Avg Roles per User:</span>
              <span className="font-semibold text-slate-900">
                {avgRolesPerUser}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-500">Users Needing Roles:</span>
              <span
                className={`font-semibold ${
                  stats.usersWithoutRoles > 0 ? 'text-amber-600' : 'text-emerald-600'
                }`}
              >
                {stats.usersWithoutRoles}
              </span>
            </div>
          </div>
        </div>

        {stats.additionalStats && stats.additionalStats.usersPerRole.length > 0 && (
          <div className="mt-6 border-t border-slate-100 pt-5">
            <h6 className="mb-4 text-sm font-semibold text-slate-900">Role Distribution</h6>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {stats.additionalStats.usersPerRole
                .filter(role => role.userCount > 0)
                .sort((a, b) => b.userCount - a.userCount)
                .slice(0, 6)
                .map((role, index) => {
                  const percentage = stats.totalUsers > 0
                    ? Math.round((role.userCount / stats.totalUsers) * 100)
                    : 0;

                  return (
                    <div key={role.roleName}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="mr-2 truncate font-medium text-slate-800">{role.roleName}</span>
                        <span className="text-slate-500">{role.userCount}</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                        <div
                          className={`h-full rounded-full ${barColors[index % barColors.length]}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {percentage}% of users
                      </div>
                    </div>
                  );
                })
              }
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
