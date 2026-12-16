import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';
import ChangePasswordForm from '../../../components/auth/ChangePasswordForm';

export const metadata = {
  title: 'Change Password - Berryfy',
  description: 'Update your Berryfy account password',
};

export default async function ChangePasswordPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/login?redirectTo=/profile/change-password');
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="berryfy-gradient px-6 py-4 text-white">
          <h2 className="mb-0 text-xl font-semibold">
            <i className="bi bi-key mr-2"></i>
            Change Password
          </h2>
        </div>
        <div className="p-6">
          <ChangePasswordForm />
        </div>
      </div>
    </div>
  );
}
