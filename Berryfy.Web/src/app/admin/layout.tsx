import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '../../lib/actions/auth-actions';
import MiniCart from '../../components/cart/MiniCart';
import AdminShell from '../../components/admin/AdminShell';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/login?redirectTo=/admin');
  }

  const userRoles = user.roles || [];
  const hasAdminRole = userRoles.some(
    (role) => role === 'Admin' || role === 'SuperAdmin'
  );

  if (!hasAdminRole) {
    redirect(
      '/?error=' +
        encodeURIComponent('You do not have permission to access the admin area')
    );
  }

  const userDisplayName = user.firstName
    ? `${user.firstName} ${user.lastName}`
    : user.userName;

  const miniCart = (
    <Suspense
      fallback={
        <div className="inline-flex items-center rounded-lg border border-slate-600 px-3 py-1.5 text-xs font-medium text-slate-200">
          Cart
        </div>
      }
    >
      <MiniCart />
    </Suspense>
  );

  return (
    <AdminShell userDisplayName={userDisplayName} miniCart={miniCart}>
      {children}
    </AdminShell>
  );
}
