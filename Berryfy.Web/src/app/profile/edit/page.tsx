import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';
import EditProfileForm from '../../../components/auth/EditProfileForm';

export const metadata = {
  title: 'Edit Profile - Berryfy',
  description: 'Update your Berryfy account profile',
};

export default async function EditProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/login?redirectTo=/profile/edit');
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="berryfy-gradient px-6 py-4 text-white">
          <h2 className="mb-0 text-xl font-semibold">
            <i className="bi bi-pencil-square mr-2"></i>
            Edit Profile
          </h2>
        </div>
        <div className="p-6">
          <EditProfileForm user={user} />
        </div>
      </div>
    </div>
  );
}
