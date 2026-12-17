import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { API_URLS } from '@/lib/config/api-config';
import { savePaymentBillingData } from '@/lib/utils/payment-storage';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const authToken = cookieStore.get('auth_token')?.value;
    if (!authToken) {
      return NextResponse.json(
        { isSuccess: false, statusMessage: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body.orderId !== 'number' || body.orderId <= 0) {
      return NextResponse.json(
        { isSuccess: false, statusMessage: 'A valid orderId is required' },
        { status: 400 }
      );
    }

    if (
      body.payerName &&
      body.payerEmail &&
      body.billingAddress1 &&
      body.billingCity &&
      body.billingState &&
      body.billingPostalCode
    ) {
      await savePaymentBillingData({
        payerName: String(body.payerName),
        payerEmail: String(body.payerEmail),
        billingAddress1: String(body.billingAddress1),
        billingAddress2: body.billingAddress2 ? String(body.billingAddress2) : '',
        billingCity: String(body.billingCity),
        billingState: String(body.billingState),
        billingPostalCode: String(body.billingPostalCode),
        billingCountry: body.billingCountry ? String(body.billingCountry) : 'US',
      });
    }

    const upstream = await fetch(`${API_URLS.payments}/stripe/payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        orderId: body.orderId,
        payerName: body.payerName,
        payerEmail: body.payerEmail,
        billingAddress1: body.billingAddress1,
        billingAddress2: body.billingAddress2,
        billingCity: body.billingCity,
        billingState: body.billingState,
        billingPostalCode: body.billingPostalCode,
        billingCountry: body.billingCountry,
      }),
      cache: 'no-store',
    });

    const data = await upstream.json().catch(() => ({
      isSuccess: false,
      statusMessage: 'Invalid response from payment server',
    }));

    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error('Error proxying Stripe payment-intent request:', error);
    return NextResponse.json(
      { isSuccess: false, statusMessage: 'Failed to initialize payment' },
      { status: 500 }
    );
  }
}
