import Link from 'next/link';

export default function UnderDevelopment() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-xl py-8 text-center">
        <div className="mb-6">
          <i className="bi bi-tools text-8xl text-slate-400 opacity-50"></i>
        </div>
        <h1 className="mb-3 text-4xl font-bold text-amber-500 sm:text-5xl">Under Development</h1>
        <h2 className="mb-3 text-2xl font-semibold text-slate-900">
          We&apos;re Working on Something Great
        </h2>
        <p className="mb-8 text-slate-600">
          This page is currently under development. I&apos;m working hard
          to bring you new features and improvements. Please check back soon!
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-6 py-3 text-base font-medium text-white"
          >
            <i className="bi bi-house mr-2"></i>
            Go Home
          </Link>
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary px-6 py-3 text-base font-medium text-berryfy-primary transition hover:bg-berryfy-primary hover:text-white"
          >
            <i className="bi bi-shop mr-2"></i>
            Browse Products
          </Link>
        </div>

        <div className="mt-12">
          <h5 className="mb-4 text-base font-semibold text-slate-900">Popular Pages</h5>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/categories"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-grid mr-1.5"></i>
              Categories
            </Link>
            <Link
              href="/cart"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-cart mr-1.5"></i>
              Shopping Cart
            </Link>
            <Link
              href="/auth/login"
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <i className="bi bi-person mr-1.5"></i>
              Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
