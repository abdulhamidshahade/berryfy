import Link from 'next/link';
import { processPayment } from '../../lib/actions/payment-actions';
import { OrderService } from '../../lib/services/order/service';
import { getPaymentBillingData } from '../../lib/utils/payment-storage';
import { getCheckoutData } from '../../lib/utils/checkout-storage';

interface PaymentPageProps {
  searchParams: Promise<{
    orderId?: string;
    amount?: string;
    error?: string;
    error_paymentMethod?: string;
    error_cardNumber?: string;
    error_expiryDate?: string;
    error_cvv?: string;
    error_payerName?: string;
    error_payerEmail?: string;
    error_billingAddress1?: string;
    error_billingCity?: string;
    error_billingState?: string;
    error_billingPostalCode?: string;
    [key: string]: string | undefined;
  }>;
}

export default async function PaymentPage({ searchParams }: PaymentPageProps) {
  const params = await searchParams;
  const orderId = params.orderId;
  const amount = params.amount;
  const error = params.error;

  // Fetch order details if orderId is provided
  let order = null;
  if (orderId) {
    try {
      const orderService = new OrderService();
      order = await orderService.getById(parseInt(orderId));
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  }

  // Get saved payment billing data
  const savedPaymentData = await getPaymentBillingData();
  
  // Get saved checkout data (for billing info fallback)
  const savedCheckoutData = await getCheckoutData();

  // Merge billing data: URL params > Saved payment data > Order data > Checkout data
  const billingData: Record<string, string> = {};
  
  // Start with checkout data as fallback
  if (savedCheckoutData) {
    billingData.payerName = `${savedCheckoutData.firstName} ${savedCheckoutData.lastName}`;
    billingData.payerEmail = savedCheckoutData.email;
    billingData.billingAddress1 = savedCheckoutData.address;
    billingData.billingAddress2 = savedCheckoutData.address2 || '';
    billingData.billingCity = savedCheckoutData.city;
    billingData.billingState = savedCheckoutData.state;
    billingData.billingPostalCode = savedCheckoutData.zipCode;
    billingData.billingCountry = savedCheckoutData.country || 'US';
  }

  // Override with order data if available
  if (order) {
    billingData.payerName = order.shippingName || billingData.payerName;
    billingData.payerEmail = order.customerEmail || billingData.payerEmail;
    billingData.billingAddress1 = order.shippingAddress1 || billingData.billingAddress1;
    billingData.billingAddress2 = order.shippingAddress2 || billingData.billingAddress2 || '';
    billingData.billingCity = order.shippingCity || billingData.billingCity;
    billingData.billingState = order.shippingState || billingData.billingState;
    billingData.billingPostalCode = order.shippingPostalCode || billingData.billingPostalCode;
    billingData.billingCountry = order.shippingCountry || billingData.billingCountry || 'US';
  }

  // Override with saved payment data if available
  if (savedPaymentData) {
    billingData.payerName = savedPaymentData.payerName;
    billingData.payerEmail = savedPaymentData.payerEmail;
    billingData.billingAddress1 = savedPaymentData.billingAddress1;
    billingData.billingAddress2 = savedPaymentData.billingAddress2 || '';
    billingData.billingCity = savedPaymentData.billingCity;
    billingData.billingState = savedPaymentData.billingState;
    billingData.billingPostalCode = savedPaymentData.billingPostalCode;
    billingData.billingCountry = savedPaymentData.billingCountry || 'US';
  }

  // Finally, URL search params take highest priority
  Object.keys(params).forEach(key => {
    if (params[key] && !key.startsWith('error_')) {
      billingData[key] = params[key] as string;
    }
  });

  const validation = {
    paymentMethod: params.error_paymentMethod || '',
    cardNumber: params.error_cardNumber || '',
    expiryDate: params.error_expiryDate || '',
    cvv: params.error_cvv || '',
    payerName: params.error_payerName || '',
    payerEmail: params.error_payerEmail || '',
    billingAddress1: params.error_billingAddress1 || '',
    billingCity: params.error_billingCity || '',
    billingState: params.error_billingState || '',
    billingPostalCode: params.error_billingPostalCode || '',
  };

  const orderAmount = order?.total || parseFloat(amount || '0');
  const processingFee = 0;
  const total = orderAmount;

  const hasSavedData = !!(savedPaymentData || savedCheckoutData || order);

  const inputBase =
    'block w-full rounded-lg border bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:outline-none focus:ring-2 disabled:bg-slate-100';
  const inputNormal = `${inputBase} border-slate-300 focus:border-berryfy-primary focus:ring-berryfy-primary/25`;
  const inputError = `${inputBase} border-red-400 focus:border-red-500 focus:ring-red-500/25`;

  return (
    <div className="min-h-screen bg-berryfy-bg-light">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <li>
              <Link href="/" className="text-berryfy-primary no-underline hover:underline">
                <i className="bi bi-house-fill mr-1.5"></i>
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/products" className="text-berryfy-primary no-underline hover:underline">Products</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/cart" className="text-berryfy-primary no-underline hover:underline">Cart</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/checkout" className="text-berryfy-primary no-underline hover:underline">Checkout</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/checkout/order" className="text-berryfy-primary no-underline hover:underline">Order Review</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-slate-700" aria-current="page">Payment</li>
          </ol>
        </nav>

        <div className="mb-6 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center">
              <i className="bi bi-info-circle-fill mr-2.5 shrink-0"></i>
              <div>
                <strong>Need to make changes?</strong> You can still modify your cart items before completing payment.
              </div>
            </div>
            <Link
              href="/cart"
              className="inline-flex shrink-0 items-center rounded-lg border border-berryfy-primary bg-white px-3 py-1.5 text-xs font-medium text-berryfy-primary no-underline transition hover:bg-berryfy-primary hover:text-white"
            >
              <i className="bi bi-cart mr-1.5"></i> Edit Cart
            </Link>
          </div>
        </div>

        {/* Payment progress stepper — scrollable on small screens */}
        <div className="mb-8 overflow-x-auto">
          <div className="mx-auto flex min-w-[320px] max-w-2xl items-center justify-center text-center">
            <div className="flex items-center text-berryfy-primary">
              <i className="bi bi-check-circle-fill mr-1 sm:mr-2"></i>
              <span className="text-xs font-medium sm:text-sm">Cart</span>
            </div>
            <div className="mx-2 min-w-6 flex-1 border-t-2 border-berryfy-primary sm:mx-3"></div>
            <div className="flex items-center text-berryfy-primary">
              <i className="bi bi-check-circle-fill mr-1 sm:mr-2"></i>
              <span className="text-xs font-medium sm:text-sm">Checkout</span>
            </div>
            <div className="mx-2 min-w-6 flex-1 border-t-2 border-berryfy-primary sm:mx-3"></div>
            <div className="flex items-center text-berryfy-primary">
              <i className="bi bi-check-circle-fill mr-1 sm:mr-2"></i>
              <span className="text-xs font-medium sm:text-sm">Order Review</span>
            </div>
            <div className="mx-2 min-w-6 flex-1 border-t border-slate-300 sm:mx-3"></div>
            <div className="flex items-center text-slate-700">
              <span className="text-xs font-semibold sm:text-sm">Payment</span>
            </div>
          </div>
        </div>

        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-slate-900 sm:text-4xl">Secure Payment</h1>
          <p className="text-slate-500">Complete your purchase securely</p>
        </div>

        {hasSavedData && !error && (
          <div
            className="mb-6 flex items-center rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800"
            role="alert"
          >
            <i className="bi bi-info-circle-fill mr-3 shrink-0"></i>
            <div>
              Your billing information has been pre-filled from your checkout details. You can modify any field before proceeding.
            </div>
          </div>
        )}

        {error && (
          <div
            className="mb-6 flex items-start rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            role="alert"
          >
            <i className="bi bi-exclamation-triangle-fill mr-3 mt-0.5 shrink-0"></i>
            <div>
              <h6 className="mb-0.5 font-semibold">Payment Error</h6>
              <p className="mb-0">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-white px-6 py-4">
                <h5 className="mb-0.5 text-lg font-semibold text-slate-900">Payment Information</h5>
                <p className="mb-0 text-sm text-slate-500">Complete your payment to finalize your order</p>
              </div>

              <div className="p-6">
                <form action={processPayment} className="space-y-6">
                  {orderId && <input type="hidden" name="orderId" value={orderId} />}
                  <input type="hidden" name="amount" value={orderAmount} />
                  <input type="hidden" name="currency" value="USD" />
                  <input type="hidden" name="provider" value="stripe" />
                  
                  <fieldset>
                    <legend className="mb-3 text-sm font-semibold text-slate-900">Payment Method</legend>
                    <div className="space-y-2.5">
                      <label
                        htmlFor="credit-card"
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3.5 transition hover:bg-slate-50"
                      >
                        <div className="flex items-center">
                          <input
                            className="h-4 w-4 border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                            type="radio"
                            name="method"
                            id="credit-card"
                            value="0"
                            defaultChecked
                          />
                          <span className="ml-2.5 text-sm font-medium text-slate-800">
                            Credit / Debit Card
                          </span>
                        </div>
                        <div className="flex gap-1.5">
                          <span className="rounded bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">Visa</span>
                          <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">MC</span>
                          <span className="rounded bg-sky-600 px-2 py-0.5 text-xs font-semibold text-white">Amex</span>
                        </div>
                      </label>
                      <label
                        htmlFor="paypal"
                        className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3.5 transition hover:bg-slate-50"
                      >
                        <div className="flex items-center">
                          <input
                            className="h-4 w-4 border-slate-300 text-berryfy-primary focus:ring-berryfy-primary"
                            type="radio"
                            name="method"
                            id="paypal"
                            value="2"
                          />
                          <span className="ml-2.5 text-sm font-medium text-slate-800">
                            PayPal
                          </span>
                        </div>
                        <span className="rounded bg-indigo-600 px-2.5 py-0.5 text-xs font-semibold text-white">PayPal</span>
                      </label>
                    </div>
                    {validation.paymentMethod && (
                      <div className="mt-1.5 text-xs text-red-600">{validation.paymentMethod}</div>
                    )}
                  </fieldset>

                  <div className="space-y-4">
                    <div>
                      <label htmlFor="cardNumber" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Card Number
                      </label>
                      <input
                        type="text"
                        className={validation.cardNumber ? inputError : inputNormal}
                        id="cardNumber"
                        name="cardNumber"
                        placeholder="1234 5678 9012 3456"
                        maxLength={19}
                      />
                      {validation.cardNumber && (
                        <div className="mt-1 text-xs text-red-600">{validation.cardNumber}</div>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="expiryDate" className="mb-1.5 block text-sm font-medium text-slate-700">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          className={validation.expiryDate ? inputError : inputNormal}
                          id="expiryDate"
                          name="expiryDate"
                          placeholder="MM/YY"
                          maxLength={5}
                        />
                        {validation.expiryDate && (
                          <div className="mt-1 text-xs text-red-600">{validation.expiryDate}</div>
                        )}
                      </div>
                      <div>
                        <label htmlFor="cvv" className="mb-1.5 block text-sm font-medium text-slate-700">
                          CVV
                        </label>
                        <input
                          type="text"
                          className={validation.cvv ? inputError : inputNormal}
                          id="cvv"
                          name="cvv"
                          placeholder="123"
                          maxLength={4}
                        />
                        {validation.cvv && (
                          <div className="mt-1 text-xs text-red-600">{validation.cvv}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h6 className="text-sm font-semibold text-slate-900">Billing Information</h6>
                    
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label htmlFor="payerName" className="mb-1.5 block text-sm font-medium text-slate-700">
                          Full Name
                        </label>
                        <input
                          type="text"
                          className={validation.payerName ? inputError : inputNormal}
                          id="payerName"
                          name="payerName"
                          placeholder="John Doe"
                          defaultValue={billingData.payerName || ''}
                          required
                        />
                        {validation.payerName && (
                          <div className="mt-1 text-xs text-red-600">{validation.payerName}</div>
                        )}
                      </div>
                      <div>
                        <label htmlFor="payerEmail" className="mb-1.5 block text-sm font-medium text-slate-700">
                          Email Address
                        </label>
                        <input
                          type="email"
                          className={validation.payerEmail ? inputError : inputNormal}
                          id="payerEmail"
                          name="payerEmail"
                          placeholder="john@example.com"
                          defaultValue={billingData.payerEmail || ''}
                          required
                        />
                        {validation.payerEmail && (
                          <div className="mt-1 text-xs text-red-600">{validation.payerEmail}</div>
                        )}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="billingAddress1" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Address Line 1
                      </label>
                      <input
                        type="text"
                        className={validation.billingAddress1 ? inputError : inputNormal}
                        id="billingAddress1"
                        name="billingAddress1"
                        placeholder="123 Main Street"
                        defaultValue={billingData.billingAddress1 || ''}
                        required
                      />
                      {validation.billingAddress1 && (
                        <div className="mt-1 text-xs text-red-600">{validation.billingAddress1}</div>
                      )}
                    </div>

                    <div>
                      <label htmlFor="billingAddress2" className="mb-1.5 block text-sm font-medium text-slate-700">
                        Address Line 2 (Optional)
                      </label>
                      <input
                        type="text"
                        className={inputNormal}
                        id="billingAddress2"
                        name="billingAddress2"
                        placeholder="Apartment, suite, etc."
                        defaultValue={billingData.billingAddress2 || ''}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      <div>
                        <label htmlFor="billingCity" className="mb-1.5 block text-sm font-medium text-slate-700">
                          City
                        </label>
                        <input
                          type="text"
                          className={validation.billingCity ? inputError : inputNormal}
                          id="billingCity"
                          name="billingCity"
                          placeholder="New York"
                          defaultValue={billingData.billingCity || ''}
                          required
                        />
                        {validation.billingCity && (
                          <div className="mt-1 text-xs text-red-600">{validation.billingCity}</div>
                        )}
                      </div>
                      <div>
                        <label htmlFor="billingState" className="mb-1.5 block text-sm font-medium text-slate-700">
                          State
                        </label>
                        <input
                          type="text"
                          className={validation.billingState ? inputError : inputNormal}
                          id="billingState"
                          name="billingState"
                          placeholder="NY"
                          defaultValue={billingData.billingState || ''}
                          required
                        />
                        {validation.billingState && (
                          <div className="mt-1 text-xs text-red-600">{validation.billingState}</div>
                        )}
                      </div>
                      <div>
                        <label htmlFor="billingPostalCode" className="mb-1.5 block text-sm font-medium text-slate-700">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          className={validation.billingPostalCode ? inputError : inputNormal}
                          id="billingPostalCode"
                          name="billingPostalCode"
                          placeholder="10001"
                          defaultValue={billingData.billingPostalCode || ''}
                          required
                        />
                        {validation.billingPostalCode && (
                          <div className="mt-1 text-xs text-red-600">{validation.billingPostalCode}</div>
                        )}
                      </div>
                    </div>

                    <input type="hidden" name="billingCountry" value="US" />
                  </div>

                  <div
                    className="flex items-start rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                    role="alert"
                  >
                    <i className="bi bi-shield-lock-fill mr-3 mt-0.5 shrink-0"></i>
                    <div>
                      <h6 className="mb-0.5 font-semibold">Your payment is secured</h6>
                      <p className="mb-0 text-xs">All transactions are encrypted and processed securely through our payment partners.</p>
                    </div>
                  </div>

                  <div>
                    <button
                      type="submit"
                      className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white transition"
                    >
                      <i className="bi bi-lock-fill mr-2"></i>
                      Complete Payment - ${total.toFixed(2)}
                    </button>
                    <p className="mt-2.5 text-center text-xs text-slate-500">
                      By completing your purchase you agree to our Terms of Service
                    </p>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="sticky top-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 bg-white px-6 py-4">
                <h5 className="mb-0 text-base font-semibold text-slate-900">Payment Summary</h5>
              </div>

              <div className="p-6">
                <div className="space-y-2 text-sm">
                  {order ? (
                    <>
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Subtotal</span>
                        <span className="font-medium text-slate-900">${order.subTotal.toFixed(2)}</span>
                      </div>
                      {order.discountTotal > 0 && (
                        <div className="flex justify-between text-emerald-600">
                          <span className="font-medium">Discount</span>
                          <span className="font-medium">-${order.discountTotal.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Shipping</span>
                        <span className="font-medium text-slate-900">${order.shippingAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Tax</span>
                        <span className="font-medium text-slate-900">${order.taxAmount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-3 text-slate-600">
                        <span className="font-medium">Order Total</span>
                        <span className="font-medium text-slate-900">${order.total.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Processing Fee</span>
                        <span className="font-medium text-slate-900">${processingFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
                        <span>Total</span>
                        <span className="text-berryfy-primary">${total.toFixed(2)}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Order Total</span>
                        <span className="font-medium text-slate-900">${amount}</span>
                      </div>
                      <div className="flex justify-between text-slate-600">
                        <span className="font-medium">Processing Fee</span>
                        <span className="font-medium text-slate-900">${processingFee.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-bold text-slate-900">
                        <span>Total</span>
                        <span className="text-berryfy-primary">${total.toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>

                {orderId && (
                  <div className="mt-5 border-t border-slate-200 pt-5">
                    <h6 className="mb-1.5 text-sm font-semibold text-slate-900">Order Details</h6>
                    <p className="mb-0 text-sm text-slate-500">
                      Order ID: <span className="font-medium text-slate-800">{orderId}</span>
                    </p>
                  </div>
                )}

                <div className="mt-5 space-y-1.5 border-t border-slate-200 pt-5 text-xs text-slate-500">
                  <div className="flex items-center">
                    <i className="bi bi-shield-check mr-2 text-emerald-600"></i>
                    <span>256-bit SSL encryption</span>
                  </div>
                  <div className="flex items-center">
                    <i className="bi bi-lock mr-2 text-emerald-600"></i>
                    <span>PCI DSS compliant</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
