import { confirmEmailAction } from '../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';

interface EmailConfirmationFormProps {
  email: string;
  token: string;
}

export default function EmailConfirmationForm({ email, token }: EmailConfirmationFormProps) {
  async function handleConfirmation(formData: FormData) {
    'use server';

    const result = await confirmEmailAction(formData);

    if (result.success) {
      redirect('/auth/login?message=Email confirmed successfully! You can now sign in to your account.');
    } else {
      redirect(`/auth/confirm-email?email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}&error=${encodeURIComponent(result.error || 'Failed to confirm email')}`);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          <i className="bi bi-envelope-check mr-2 text-berryfy-primary"></i>
          Confirm Your Email
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Click the button below to confirm your email address and activate your account.
        </p>
      </div>

      <div className="mb-6 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
        <i className="bi bi-info-circle mr-2"></i>
        <strong>Email:</strong> {email}
      </div>

      <form action={handleConfirmation}>
        <input type="hidden" name="email" value={email} />
        <input type="hidden" name="token" value={token} />

        <button
          type="submit"
          className="mb-4 inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700"
        >
          <i className="bi bi-check-circle mr-2"></i>
          Confirm My Email
        </button>

        <div className="text-center text-sm text-slate-600">
          <p className="mb-0">
            Didn&apos;t receive the email?{' '}
            <a
              href={`/auth/resend-confirmation?email=${encodeURIComponent(email)}`}
              className="font-medium text-berryfy-primary hover:underline"
            >
              Resend confirmation email
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
