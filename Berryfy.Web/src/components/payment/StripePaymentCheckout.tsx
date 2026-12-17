'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loadStripe, type Appearance } from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from '@stripe/react-stripe-js';
import type { CreateStripePaymentIntentResponse } from '@/types/payment';

export interface BillingDefaults {
  payerName: string;
  payerEmail: string;
  billingAddress1: string;
  billingAddress2: string;
  billingCity: string;
  billingState: string;
  billingPostalCode: string;
  billingCountry: string;
}

interface StripePaymentCheckoutProps {
  orderId: number;
  orderTotal: number;
  orderReference?: string;
  initialBilling: BillingDefaults;
  initialIntent: CreateStripePaymentIntentResponse | null;
  initialError?: string;
}

const stripeAppearance: Appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#4f46e5',
    colorBackground: '#ffffff',
    colorText: '#0f172a',
    colorDanger: '#dc2626',
    fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    spacingUnit: '4px',
    borderRadius: '8px',
  },
  rules: {
    '.Input': {
      border: '1px solid #cbd5e1',
      boxShadow: '0 1px 2px 0 rgba(15, 23, 42, 0.04)',
    },
    '.Input:focus': {
      border: '1px solid #4f46e5',
      boxShadow: '0 0 0 3px rgba(79, 70, 229, 0.15)',
    },
  },
};

export default function StripePaymentCheckout({
  orderId,
  orderTotal,
  orderReference,
  initialBilling,
  initialIntent,
  initialError,
}: StripePaymentCheckoutProps) {
  const [intent, setIntent] = useState<CreateStripePaymentIntentResponse | null>(initialIntent);
  const [initError, setInitError] = useState<string | null>(initialError || null);
  const [retryingInit, setRetryingInit] = useState(false);

  const publishableKey =
    intent?.publishableKey || process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '';

  const stripePromise = useMemo(() => {
    if (!publishableKey) return null;
    return loadStripe(publishableKey);
  }, [publishableKey]);

  const handleReinitialize = async () => {
    setRetryingInit(true);
    setInitError(null);
    try {
      const response = await fetch('/api/payments/stripe/payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          ...initialBilling,
        }),
      });

      const payload = await response.json();
      if (!response.ok || !payload?.isSuccess || !payload?.data?.clientSecret) {
        throw new Error(payload?.statusMessage || 'Could not initialize Stripe checkout.');
      }

      setIntent(payload.data as CreateStripePaymentIntentResponse);
    } catch (err) {
      setInitError(err instanceof Error ? err.message : 'Failed to initialize Stripe payment.');
    } finally {
      setRetryingInit(false);
    }
  };

  if (initError || !intent?.clientSecret || !stripePromise) {
    return (
      <div className="space-y-4">
        <div
          className="flex items-start rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill mr-3 mt-0.5 shrink-0"></i>
          <div>
            <h6 className="mb-0.5 font-semibold">Unable to initialize payment</h6>
            <p className="mb-0">
              {initError ||
                'Stripe publishable key or payment session is missing. Please check your Stripe configuration.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReinitialize}
          disabled={retryingInit}
          className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-medium text-white transition disabled:opacity-60"
        >
          {retryingInit ? 'Initializing...' : 'Retry Payment Setup'}
        </button>
      </div>
    );
  }

  return (
    <Elements
      stripe={stripePromise}
      options={{
        clientSecret: intent.clientSecret,
        appearance: stripeAppearance,
      }}
    >
      <StripePaymentForm
        orderId={orderId}
        orderTotal={intent.amount || orderTotal}
        currency={intent.currency || 'USD'}
        transactionId={intent.transactionId}
        orderReference={orderReference}
        initialBilling={initialBilling}
      />
    </Elements>
  );
}

interface StripePaymentFormProps {
  orderId: number;
  orderTotal: number;
  currency: string;
  transactionId: string;
  orderReference?: string;
  initialBilling: BillingDefaults;
}

function StripePaymentForm({
  orderId,
  orderTotal,
  currency,
  transactionId,
  orderReference,
  initialBilling,
}: StripePaymentFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();

  const [billing, setBilling] = useState<BillingDefaults>(initialBilling);
  const [elementReady, setElementReady] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const inputClass =
    'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100';

  const handleFieldChange = (field: keyof BillingDefaults, value: string) => {
    setBilling((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!stripe || !elements || submitting) {
      return;
    }

    if (
      !billing.payerName.trim() ||
      !billing.payerEmail.trim() ||
      !billing.billingAddress1.trim() ||
      !billing.billingCity.trim() ||
      !billing.billingState.trim() ||
      !billing.billingPostalCode.trim()
    ) {
      setErrorMessage('Please complete all required billing fields before paying.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const returnUrl = new URL('/payment/success', window.location.origin);
      returnUrl.searchParams.set('orderId', String(orderId));
      if (transactionId) {
        returnUrl.searchParams.set('transactionId', transactionId);
      }

      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: returnUrl.toString(),
          receipt_email: billing.payerEmail.trim(),
          payment_method_data: {
            billing_details: {
              name: billing.payerName.trim(),
              email: billing.payerEmail.trim(),
              address: {
                line1: billing.billingAddress1.trim(),
                line2: billing.billingAddress2.trim() || undefined,
                city: billing.billingCity.trim(),
                state: billing.billingState.trim(),
                postal_code: billing.billingPostalCode.trim(),
                country: (billing.billingCountry || 'US').trim().toUpperCase(),
              },
            },
          },
        },
        redirect: 'if_required',
      });

      if (error) {
        if (error.type === 'card_error' || error.type === 'validation_error') {
          setErrorMessage(error.message || 'Your payment could not be processed. Please check your details.');
        } else {
          setErrorMessage(error.message || 'An unexpected payment error occurred. Please try again.');
        }
        setSubmitting(false);
        return;
      }

      if (paymentIntent) {
        // Reconcile immediately on our server so order & inventory finalize without waiting on webhook latency.
        const confirmRes = await fetch('/api/payments/stripe/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
        });

        const confirmJson = await confirmRes.json().catch(() => null);
        if (!confirmRes.ok) {
          setErrorMessage(
            confirmJson?.statusMessage ||
              'Payment was authorized, but we could not verify it yet. Please check your order history.'
          );
          setSubmitting(false);
          return;
        }

        const successParams = new URLSearchParams({
          orderId: String(orderId),
          payment_intent: paymentIntent.id,
        });
        const confirmedTxId = confirmJson?.data?.transactionId || transactionId;
        if (confirmedTxId) {
          successParams.set('transactionId', confirmedTxId);
        }

        router.push(`/payment/success?${successParams.toString()}`);
        router.refresh();
        return;
      }

      setSubmitting(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to complete payment. Please try again.'
      );
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errorMessage && (
        <div
          className="flex items-start rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          role="alert"
        >
          <i className="bi bi-exclamation-triangle-fill mr-3 mt-0.5 shrink-0"></i>
          <div>
            <h6 className="mb-0.5 font-semibold">Payment Error</h6>
            <p className="mb-0">{errorMessage}</p>
          </div>
        </div>
      )}

      <div className="space-y-4">
        <h6 className="text-sm font-semibold text-slate-900">Billing Information</h6>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="payerName" className="mb-1.5 block text-sm font-medium text-slate-700">
              Full Name
            </label>
            <input
              type="text"
              className={inputClass}
              id="payerName"
              value={billing.payerName}
              onChange={(e) => handleFieldChange('payerName', e.target.value)}
              placeholder="Jane Doe"
              autoComplete="name"
              required
              disabled={submitting}
            />
          </div>
          <div>
            <label htmlFor="payerEmail" className="mb-1.5 block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              type="email"
              className={inputClass}
              id="payerEmail"
              value={billing.payerEmail}
              onChange={(e) => handleFieldChange('payerEmail', e.target.value)}
              placeholder="jane@example.com"
              autoComplete="email"
              required
              disabled={submitting}
            />
          </div>
        </div>

        <div>
          <label htmlFor="billingAddress1" className="mb-1.5 block text-sm font-medium text-slate-700">
            Address Line 1
          </label>
          <input
            type="text"
            className={inputClass}
            id="billingAddress1"
            value={billing.billingAddress1}
            onChange={(e) => handleFieldChange('billingAddress1', e.target.value)}
            placeholder="123 Main Street"
            autoComplete="address-line1"
            required
            disabled={submitting}
          />
        </div>

        <div>
          <label htmlFor="billingAddress2" className="mb-1.5 block text-sm font-medium text-slate-700">
            Address Line 2 (Optional)
          </label>
          <input
            type="text"
            className={inputClass}
            id="billingAddress2"
            value={billing.billingAddress2}
            onChange={(e) => handleFieldChange('billingAddress2', e.target.value)}
            placeholder="Apartment, suite, etc."
            autoComplete="address-line2"
            disabled={submitting}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="billingCity" className="mb-1.5 block text-sm font-medium text-slate-700">
              City
            </label>
            <input
              type="text"
              className={inputClass}
              id="billingCity"
              value={billing.billingCity}
              onChange={(e) => handleFieldChange('billingCity', e.target.value)}
              placeholder="New York"
              autoComplete="address-level2"
              required
              disabled={submitting}
            />
          </div>
          <div>
            <label htmlFor="billingState" className="mb-1.5 block text-sm font-medium text-slate-700">
              State / Region
            </label>
            <input
              type="text"
              className={inputClass}
              id="billingState"
              value={billing.billingState}
              onChange={(e) => handleFieldChange('billingState', e.target.value)}
              placeholder="NY"
              autoComplete="address-level1"
              required
              disabled={submitting}
            />
          </div>
          <div>
            <label htmlFor="billingPostalCode" className="mb-1.5 block text-sm font-medium text-slate-700">
              Postal Code
            </label>
            <input
              type="text"
              className={inputClass}
              id="billingPostalCode"
              value={billing.billingPostalCode}
              onChange={(e) => handleFieldChange('billingPostalCode', e.target.value)}
              placeholder="10001"
              autoComplete="postal-code"
              required
              disabled={submitting}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h6 className="text-sm font-semibold text-slate-900">Payment Method</h6>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
            <i className="bi bi-shield-lock-fill"></i>
            Powered by Stripe
          </span>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
          <PaymentElement
            onReady={() => setElementReady(true)}
            options={{
              layout: 'tabs',
              defaultValues: {
                billingDetails: {
                  name: billing.payerName || undefined,
                  email: billing.payerEmail || undefined,
                  address: {
                    line1: billing.billingAddress1 || undefined,
                    line2: billing.billingAddress2 || undefined,
                    city: billing.billingCity || undefined,
                    state: billing.billingState || undefined,
                    postal_code: billing.billingPostalCode || undefined,
                    country: (billing.billingCountry || 'US').toUpperCase(),
                  },
                },
              },
            }}
          />
        </div>
      </div>

      <div
        className="flex items-start rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        role="status"
      >
        <i className="bi bi-shield-lock-fill mr-3 mt-0.5 shrink-0"></i>
        <div>
          <h6 className="mb-0.5 font-semibold">PCI-DSS Compliant Checkout</h6>
          <p className="mb-0 text-xs">
            Your payment credentials are tokenized directly by Stripe and never touch Berryfy&apos;s servers.
            {orderReference ? ` Order reference: ${orderReference}.` : ''}
          </p>
        </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={!stripe || !elements || !elementReady || submitting}
          className="btn-berryfy inline-flex w-full items-center justify-center rounded-lg px-5 py-3 text-base font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <span
                className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                aria-hidden="true"
              />
              Processing Payment...
            </>
          ) : (
            <>
              <i className="bi bi-lock-fill mr-2"></i>
              Pay ${orderTotal.toFixed(2)} {currency}
            </>
          )}
        </button>
        <p className="mt-2.5 text-center text-xs text-slate-500">
          By completing your purchase you agree to our Terms of Service
        </p>
      </div>
    </form>
  );
}
