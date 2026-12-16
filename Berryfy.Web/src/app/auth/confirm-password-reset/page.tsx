import OtpConfirmationForm from '../../../components/auth/OtpConfirmationForm';
import { getCurrentUser } from '../../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';

interface ConfirmPasswordResetPageProps {
  searchParams: Promise<{
    email?: string;
    error?: string;
  }>;
}

export default async function ConfirmPasswordResetPage({ searchParams }: ConfirmPasswordResetPageProps) {
  const user = await getCurrentUser();
  if (user) {
    redirect('/');
  }

  const params = await searchParams;
  const { email, error } = params;

  if (!email) {
    redirect(
      '/auth/forgot-password?error=' +
        encodeURIComponent('Missing email. Please start password reset again.')
    );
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
        <OtpConfirmationForm email={email} purpose="passwordReset" />
      </div>
    </div>
  );
}

export const metadata = {
  title: 'Verify reset code - Berryfy',
  description: 'Enter the 6-digit code we emailed you to continue resetting your password',
};
