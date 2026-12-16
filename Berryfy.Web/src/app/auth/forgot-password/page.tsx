import ForgotPasswordForm from '../../../components/auth/ForgotPasswordForm';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';

interface ForgotPasswordPageProps {
  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
}

export default async function ForgotPasswordPage({ searchParams }: ForgotPasswordPageProps) {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }

  const params = await searchParams;
  const { error, message } = params;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-md">
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <i className="bi bi-exclamation-triangle mt-0.5 shrink-0"></i>
            <span>{decodeURIComponent(error)}</span>
          </div>
        )}

        {message && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
          >
            <i className="bi bi-check-circle mt-0.5 shrink-0"></i>
            <span>{decodeURIComponent(message)}</span>
          </div>
        )}

        <ForgotPasswordForm />
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Forgot Password - Berryfy',
  description: 'Reset your Berryfy account password',
};
