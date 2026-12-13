import { resendConfirmationAction } from '../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';

interface ResendConfirmationFormProps {
  email?: string;
  redirectTo?: string;
}

export default function ResendConfirmationForm({ email, redirectTo }: ResendConfirmationFormProps) {
  async function handleResendConfirmation(formData: FormData) {
    'use server';

    const result = await resendConfirmationAction(formData);
    const submittedEmail = (formData.get('email') as string) || '';
    const submittedRedirectTo = formData.get('redirectTo') as string | null;

    if (result.success) {
      let url =
        '/auth/confirm-email?email=' +
        encodeURIComponent(submittedEmail) +
        '&message=' +
        encodeURIComponent('If your email exists in our system, a new 6-digit confirmation code has been sent.');

      if (submittedRedirectTo && submittedRedirectTo.startsWith('/') && !submittedRedirectTo.startsWith('//')) {
        url += '&redirectTo=' + encodeURIComponent(submittedRedirectTo);
      }

      redirect(url);
    } else {
      let url =
        '/auth/resend-confirmation?email=' +
        encodeURIComponent(submittedEmail) +
        '&error=' +
        encodeURIComponent(result.error || 'Failed to send confirmation code');

      if (submittedRedirectTo && submittedRedirectTo.startsWith('/') && !submittedRedirectTo.startsWith('//')) {
        url += '&redirectTo=' + encodeURIComponent(submittedRedirectTo);
      }

      redirect(url);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          <i className="bi bi-envelope-arrow-up mr-2 text-berryfy-primary"></i>
          Resend Confirmation Email
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Enter your email address and we&apos;ll send you a new 6-digit confirmation code.
        </p>
      </div>

      <form action={handleResendConfirmation} className="space-y-4">
        <input type="hidden" name="redirectTo" value={redirectTo || ''} />

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
            <i className="bi bi-envelope mr-1.5"></i>
            Email Address
          </label>
          <input
            type="email"
            className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100"
            id="email"
            name="email"
            placeholder="Enter your email address"
            defaultValue={email}
            required
          />
        </div>

        <button
          type="submit"
          className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50"
        >
          <i className="bi bi-send mr-2"></i>
          Send confirmation code
        </button>

        <div className="space-y-2 pt-1 text-center text-sm text-slate-600">
          {email && (
            <p className="mb-0">
              Already have a code?{' '}
              <a
                href={`/auth/confirm-email?email=${encodeURIComponent(email)}${
                  redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')
                    ? `&redirectTo=${encodeURIComponent(redirectTo)}`
                    : ''
                }`}
                className="font-medium text-berryfy-primary hover:underline"
              >
                Enter verification code
              </a>
            </p>
          )}
          <p className="mb-0">
            Already confirmed your email?{' '}
            <a href="/auth/login" className="font-medium text-berryfy-primary hover:underline">
              Sign in here
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
