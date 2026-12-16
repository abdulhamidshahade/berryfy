import { getCurrentUser } from "../../lib/actions/auth-actions";
import { redirect } from "next/navigation";

export default async function ProfilePage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/auth/login?redirectTo=/profile");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="berryfy-gradient px-6 py-4 text-white">
          <h2 className="mb-0 text-xl font-semibold">
            <i className="bi bi-person-circle mr-2"></i>
            My Profile
          </h2>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                <i className="bi bi-person mr-1"></i>
                Username
              </label>
              <p className="mb-0 text-sm font-medium text-slate-900">{user.userName}</p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                <i className="bi bi-envelope mr-1"></i>
                Email Address
              </label>
              <p className="mb-0 text-sm font-medium text-slate-900">{user.email}</p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                <i className="bi bi-person-badge mr-1"></i>
                First Name
              </label>
              <p className="mb-0 text-sm font-medium text-slate-900">
                {user.firstName || "Not provided"}
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-500">
                <i className="bi bi-person-badge mr-1"></i>
                Last Name
              </label>
              <p className="mb-0 text-sm font-medium text-slate-900">
                {user.lastName || "Not provided"}
              </p>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500">
              <i className="bi bi-shield-check mr-1"></i>
              Account Roles
            </label>
            <div className="flex flex-wrap gap-2">
              {user.roles.map((role) => (
                <span
                  key={role}
                  className="inline-flex items-center rounded-full bg-slate-100 px-3 py-0.5 text-xs font-semibold text-slate-700"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>

          <hr className="my-6 border-slate-200" />

          <div className="flex flex-wrap gap-2.5">
            <a
              href="/profile/edit"
              className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white no-underline transition"
            >
              <i className="bi bi-pencil mr-1.5"></i>
              Edit Profile
            </a>
            <a
              href="/profile/change-password"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
            >
              <i className="bi bi-key mr-1.5"></i>
              Change Password
            </a>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="hover-lift rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <i className="bi bi-box-seam text-4xl text-berryfy-primary"></i>
          <h5 className="mt-3 mb-1.5 text-base font-semibold text-slate-900">My Orders</h5>
          <p className="mb-4 text-sm text-slate-500">
            View and track your orders from here
          </p>
          <a
            href="/orders"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
          >
            View Orders
          </a>
        </div>
        <div className="hover-lift rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <i className="bi bi-ticket-detailed text-4xl text-emerald-600"></i>
          <h5 className="mt-3 mb-1.5 text-base font-semibold text-slate-900">My Coupons</h5>
          <p className="mb-4 text-sm text-slate-500">
            View and use your discount coupons
          </p>
          <a
            href="/profile/coupons"
            className="inline-flex items-center justify-center rounded-lg border border-emerald-600 bg-white px-4 py-2 text-sm font-medium text-emerald-700 no-underline transition hover:bg-emerald-600 hover:text-white"
          >
            View Coupons
          </a>
        </div>
        <div className="hover-lift rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <i className="bi bi-heart text-4xl text-red-500"></i>
          <h5 className="mt-3 mb-1.5 text-base font-semibold text-slate-900">Wishlist</h5>
          <p className="mb-4 text-sm text-slate-500">
            Manage your favorite items from here
          </p>
          <a
            href="/profile/wishlist"
            className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 no-underline transition hover:bg-red-50"
          >
            View Wishlist
          </a>
        </div>
      </div>
    </div>
  );
}

export const metadata = {
  title: "My Profile - Berryfy",
  description: "Manage your Berryfy account profile",
};
