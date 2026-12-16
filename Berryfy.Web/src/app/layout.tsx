import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import 'bootstrap-icons/font/bootstrap-icons.css';
import "./globals.css";
import Navigation from "../components/layout/Navigation";
import { CartProvider } from "../components/cart/CartProvider";
import { getCart } from "../lib/actions/cart-actions";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Berryfy — Your Dedicated Online Store in One Click",
  description: "Explore a live single-tenant Berryfy store — a dedicated online store anyone in the world can launch in one click.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cart = await getCart();
  const initialItemCount =
    cart?.cartItems?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const initialTotal = cart?.total || 0;

  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col bg-white text-slate-800 antialiased`}>
        <CartProvider initialItemCount={initialItemCount} initialTotal={initialTotal}>
          <Navigation />
          <main className="min-h-screen flex-1">
            {children}
          </main>
          <footer className="berryfy-footer mt-12 py-8 text-slate-100">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2">
                <div>
                  <h5 className="text-lg font-semibold text-white">Berryfy</h5>
                  <p className="mt-1 text-sm text-white/60">
                    Dedicated, single-tenant online stores anyone in the world can launch in one click.
                  </p>
                </div>
                <div className="md:text-right">
                  <p className="mb-0 text-sm text-white/60">
                    &copy; 2026 Berryfy. All rights reserved.
                  </p>
                </div>
              </div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
