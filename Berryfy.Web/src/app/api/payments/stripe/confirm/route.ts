import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { revalidatePath } from 'next/cache';
import { API_URLS } from '@/lib/config/api-config';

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
    const paymentIntentId = typeof body?.paymentIntentId === 'string' ? body.paymentIntentId.trim() : '';
    if (!paymentIntentId.startsWith('pi_')) {
      return NextResponse.json(
        { isSuccess: false, statusMessage: 'A valid Stripe PaymentIntent ID is required' },
        { status: 400 }
      );
    }

    const upstream = await fetch(`${API_URLS.payments}/stripe/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ paymentIntentId }),
      cache: 'no-store',
    });

    const data = await upstream.json().catch(() => ({
      isSuccess: false,
      statusMessage: 'Invalid response from payment server',
    }));

    if (upstream.ok && data?.data?.success) {
      revalidatePath('/payment');
      revalidatePath('/orders');
      revalidatePath('/profile/payments');
    }

    return NextResponse.json(data, { status: upstream.status });
  } catch (error) {
    console.error('Error proxying Stripe confirm request:', error);
    return NextResponse.json(
      { isSuccess: false, statusMessage: 'Failed to verify payment status' },
      { status: 500 }
    );
  }
}
