import { forgotPasswordAction } from '../../lib/actions/auth-actions';
import { redirect } from 'next/navigation';

export default function ForgotPasswordForm() {
  async function handleForgotPassword(formData: FormData) {
    'use server';

    const result = await forgotPasswordAction(formData);

    if (result.success) {
      const email = formData.get('email') as string;
      redirect(`/auth/confirm-password-reset?email=${encodeURIComponent(email)}`);
    } else {
      redirect(`/auth/forgot-password?error=${encodeURIComponent(result.error || 'Failed to process request')}`);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-md sm:p-8">
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-slate-900">
          <i className="bi bi-key mr-2 text-berryfy-primary"></i>
          Forgot Password
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          Enter your email address and we&apos;ll send you a 6-digit code to reset your password.
        </p>
      </div>

      <form action={handleForgotPassword} className="space-y-4">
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
            required
          />
        </div>

        <button
          type="submit"
          className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-50"
        >
          <i className="bi bi-envelope-arrow-up mr-2"></i>
          Send reset code
        </button>

        <div className="pt-1 text-center text-sm text-slate-600">
          <p className="mb-0">
            Remember your password?{' '}
            <a href="/auth/login" className="font-medium text-berryfy-primary hover:underline">
              Sign in here
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}
