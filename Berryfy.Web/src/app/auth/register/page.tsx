import RegisterForm from '../../../components/auth/RegisterForm';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';

interface RegisterPageProps {
  searchParams: Promise<{
    error?: string;
    redirectTo?: string;
  }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }

  const params = await searchParams;
  const { error, redirectTo } = params;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-lg">
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <i className="bi bi-exclamation-triangle mt-0.5 shrink-0"></i>
            <span>{decodeURIComponent(error)}</span>
          </div>
        )}

        <RegisterForm redirectTo={redirectTo} />
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Create Account - Berryfy',
  description: 'Create your Berryfy account and start shopping',
};
