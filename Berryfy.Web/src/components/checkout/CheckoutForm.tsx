import { createOrderForPayment } from '../../lib/actions/checkout-actions';
import { CartDto } from '../../types/cart';
import Link from 'next/link';

interface CheckoutFormProps {
  cart: CartDto;
  searchParams?: { [key: string]: string | string[] | undefined };
}

export default function CheckoutForm({ cart, searchParams }: CheckoutFormProps) {
  const itemCount = cart.cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const formData = {
    firstName: (searchParams?.firstName as string) || '',
    lastName: (searchParams?.lastName as string) || '',
    email: (searchParams?.email as string) || '',
    phone: (searchParams?.phone as string) || '',
    address: (searchParams?.address as string) || '',
    address2: (searchParams?.address2 as string) || '',
    city: (searchParams?.city as string) || '',
    state: (searchParams?.state as string) || '',
    zipCode: (searchParams?.zipCode as string) || '',
    userId: (cart.userId as number) || undefined
  };

  const validation = {
    firstName: (searchParams?.error_firstName as string) || '',
    lastName: (searchParams?.error_lastName as string) || '',
    email: (searchParams?.error_email as string) || '',
    address: (searchParams?.error_address as string) || '',
    city: (searchParams?.error_city as string) || '',
    state: (searchParams?.error_state as string) || '',
    zipCode: (searchParams?.error_zipCode as string) || '',
  };

  const inputBase =
    'block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:outline-none focus:ring-2 disabled:bg-slate-100';
  const inputNormal = `${inputBase} border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25`;
  const inputError = `${inputBase} border-red-400 focus:border-red-500 focus:ring-red-500/25`;

  return (
    <form action={createOrderForPayment}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-6 rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4">
              <h5 className="mb-0 text-base font-semibold text-slate-900">
                <i className="bi bi-person mr-2 text-berryfy-primary"></i>
                Billing Information
              </h5>
            </div>
            <div className="space-y-4 p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="mb-1.5 block text-sm font-medium text-slate-700">
                    First Name
                  </label>
                  <input 
                    type="text" 
                    className={validation.firstName ? inputError : inputNormal}
                    id="firstName" 
                    name="firstName" 
                    defaultValue={formData.firstName}
                    required 
                  />
                  {validation.firstName && (
                    <div className="mt-1 text-xs text-red-600">{validation.firstName}</div>
                  )}
                </div>
                <div>
                  <label htmlFor="lastName" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Last Name
                  </label>
                  <input 
                    type="text" 
                    className={validation.lastName ? inputError : inputNormal}
                    id="lastName" 
                    name="lastName" 
                    defaultValue={formData.lastName}
                    required 
                  />
                  {validation.lastName && (
                    <div className="mt-1 text-xs text-red-600">{validation.lastName}</div>
                  )}
                </div>
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email
                </label>
                <input 
                  type="email" 
                  className={validation.email ? inputError : inputNormal}
                  id="email" 
                  name="email" 
                  defaultValue={formData.email}
                  required 
                />
                {validation.email && (
                  <div className="mt-1 text-xs text-red-600">{validation.email}</div>
                )}
              </div>
              <div>
                <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Phone (optional)
                </label>
                <input 
                  type="tel" 
                  className={inputNormal}
                  id="phone" 
                  name="phone" 
                  defaultValue={formData.phone}
                />
              </div>
              <div>
                <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Address
                </label>
                <input 
                  type="text" 
                  className={validation.address ? inputError : inputNormal}
                  id="address" 
                  name="address" 
                  defaultValue={formData.address}
                  required 
                />
                {validation.address && (
                  <div className="mt-1 text-xs text-red-600">{validation.address}</div>
                )}
              </div>
              <div>
                <label htmlFor="address2" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Address 2 (optional)
                </label>
                <input 
                  type="text" 
                  className={inputNormal}
                  id="address2" 
                  name="address2" 
                  defaultValue={formData.address2}
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="md:col-span-5">
                  <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-slate-700">
                    City
                  </label>
                  <input 
                    type="text" 
                    className={validation.city ? inputError : inputNormal}
                    id="city" 
                    name="city" 
                    defaultValue={formData.city}
                    required 
                  />
                  {validation.city && (
                    <div className="mt-1 text-xs text-red-600">{validation.city}</div>
                  )}
                </div>
                <div className="md:col-span-3">
                  <label htmlFor="state" className="mb-1.5 block text-sm font-medium text-slate-700">
                    State
                  </label>
                  <input 
                    type="text" 
                    className={validation.state ? inputError : inputNormal}
                    id="state" 
                    name="state" 
                    defaultValue={formData.state}
                    required 
                  />
                  {validation.state && (
                    <div className="mt-1 text-xs text-red-600">{validation.state}</div>
                  )}
                </div>
                <div className="md:col-span-4">
                  <label htmlFor="zip" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Zip Code
                  </label>
                  <input 
                    type="text" 
                    className={validation.zipCode ? inputError : inputNormal}
                    id="zip" 
                    name="zip" 
                    defaultValue={formData.zipCode}
                    required 
                  />
                  {validation.zipCode && (
                    <div className="mt-1 text-xs text-red-600">{validation.zipCode}</div>
                  )}
                </div>
              </div>
              <input type="hidden" name="country" value="US" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <div className="sticky top-6 rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="mb-0 text-base font-semibold text-slate-900">
                <i className="bi bi-receipt mr-2 text-berryfy-primary"></i>
                Order Summary
              </h5>
            </div>
            <div className="p-5">
              <div className="mb-2 flex justify-between text-sm text-slate-600">
                <span>Items ({itemCount}):</span>
                <span className="font-medium text-slate-900">${cart.subTotal.toFixed(2)}</span>
              </div>

              {cart.discountTotal > 0 && (
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-emerald-600">Discounts:</span>
                  <span className="font-medium text-emerald-600">-${cart.discountTotal.toFixed(2)}</span>
                </div>
              )}

              <div className="mb-2 flex justify-between text-sm text-slate-600">
                <span>Tax:</span>
                <span className="font-medium text-slate-900">${cart.taxAmount.toFixed(2)}</span>
              </div>

              <div className="mb-2 flex justify-between text-sm text-slate-600">
                <span>Shipping:</span>
                <span className="font-medium text-emerald-600">Free</span>
              </div>

              <hr className="my-4 border-slate-200" />

              <div className="mb-4 flex items-center justify-between">
                <strong className="text-slate-900">Total:</strong>
                <strong className="text-xl font-bold text-berryfy-primary">${cart.total.toFixed(2)}</strong>
              </div>

              <div className="grid gap-2.5">
                <button 
                  type="submit" 
                  className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white transition"
                >
                  <i className="bi bi-arrow-right mr-2"></i>
                  Order View
                </button>
                <Link
                  href="/cart"
                  className="inline-flex w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 no-underline transition hover:bg-slate-50"
                >
                  <i className="bi bi-arrow-left mr-2"></i>
                  Back to Cart
                </Link>
              </div>

              {cart.discountTotal > 0 && (
                <div className="mt-4 rounded-lg bg-emerald-50 p-2.5">
                  <div className="text-center text-sm">
                    <i className="bi bi-piggy-bank-fill mr-1.5 text-emerald-600"></i>
                    <span className="font-semibold text-emerald-700">
                      You&apos;re saving ${cart.discountTotal.toFixed(2)}!
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
            <i className="bi bi-shield-check mb-2 block text-3xl text-emerald-600"></i>
            <h6 className="mb-1 text-sm font-semibold text-slate-900">Secure Checkout</h6>
            <small className="text-xs text-slate-500">
              Your payment information is encrypted and secure
            </small>
          </div>
        </div>
      </div>
    </form>
  );
} 