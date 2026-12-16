import ResetPasswordForm from '../../../components/auth/ResetPasswordForm';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';

interface ResetPasswordPageProps {
  searchParams: Promise<{
    email?: string;
    token?: string;
    error?: string;
  }>;
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }

  const params = await searchParams;
  const { email, token, error } = params;

  if (!email || !token) {
    redirect('/auth/forgot-password?error=Invalid or missing reset link. Please request a new password reset.');
  }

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

        <ResetPasswordForm email={email} token={token} />
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Reset Password - Berryfy',
  description: 'Reset your Berryfy account password',
};
