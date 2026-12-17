import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getPaymentById } from '../../../../lib/actions/payment-actions';
import { PaymentStatus, PaymentMethod, Payment } from '../../../../types/payment';

interface Props {
  params: Promise<{
    id: string;
  }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function PaymentDetailsPage({ params, searchParams }: Props) {
  const resolvedParams = await params;
  const paymentId = parseInt(resolvedParams.id);

  if (isNaN(paymentId)) {
    notFound();
  }

  let payment: Payment;
  try {
    payment = await getPaymentById(paymentId);
  } catch (error) {
    console.error('Failed to load payment:', error);
    notFound();
  }

  const getStatusBadgeClass = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.Completed:
        return 'bg-emerald-100 text-emerald-800';
      case PaymentStatus.Processing:
        return 'bg-amber-100 text-amber-900';
      case PaymentStatus.Failed:
        return 'bg-red-100 text-red-800';
      case PaymentStatus.Cancelled:
        return 'bg-slate-200 text-slate-700';
      case PaymentStatus.Refunded:
        return 'bg-sky-100 text-sky-800';
      case PaymentStatus.PartiallyRefunded:
        return 'bg-indigo-100 text-indigo-800';
      case PaymentStatus.Disputed:
        return 'bg-amber-100 text-amber-900';
      case PaymentStatus.Expired:
        return 'bg-slate-200 text-slate-700';
      default:
        return 'bg-slate-100 text-slate-700';
    }
  };

  const getStatusText = (status: PaymentStatus) => {
    switch (status) {
      case PaymentStatus.Pending:
        return 'Pending';
      case PaymentStatus.Processing:
        return 'Processing';
      case PaymentStatus.Completed:
        return 'Completed';
      case PaymentStatus.Failed:
        return 'Failed';
      case PaymentStatus.Cancelled:
        return 'Cancelled';
      case PaymentStatus.Refunded:
        return 'Refunded';
      case PaymentStatus.PartiallyRefunded:
        return 'Partially Refunded';
      case PaymentStatus.Disputed:
        return 'Disputed';
      case PaymentStatus.Expired:
        return 'Expired';
      default:
        return 'Unknown';
    }
  };

  const getMethodText = (method: PaymentMethod) => {
    switch (method) {
      case PaymentMethod.CreditCard:
        return 'Credit Card';
      case PaymentMethod.DebitCard:
        return 'Debit Card';
      case PaymentMethod.PayPal:
        return 'PayPal';
      case PaymentMethod.BankTransfer:
        return 'Bank Transfer';
      case PaymentMethod.DigitalWallet:
        return 'Digital Wallet';
      case PaymentMethod.Cryptocurrency:
        return 'Cryptocurrency';
      case PaymentMethod.GiftCard:
        return 'Gift Card';
      case PaymentMethod.StoreCredit:
        return 'Store Credit';
      case PaymentMethod.CashOnDelivery:
        return 'Cash on Delivery';
      default:
        return 'Other';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <div className="w-full space-y-6 py-4">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/payments"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50"
          title="Back to Payments"
        >
          <i className="bi bi-arrow-left"></i>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            <i className="bi bi-credit-card mr-2 text-berryfy-primary"></i>
            Payment Details
          </h1>
          <p className="text-sm text-slate-500">Transaction ID: {payment.transactionId}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="text-base font-semibold text-slate-900">
                <i className="bi bi-info-circle mr-2 text-berryfy-primary"></i>
                Payment Information
              </h5>
            </div>
            <div className="space-y-6 p-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
                  <div>
                    <small className="block text-xs text-slate-500">Amount</small>
                    <span className="text-2xl font-bold text-emerald-600">
                      ${payment.amount.toFixed(2)}
                    </span>
                    <small className="block text-xs text-slate-500">{payment.currency}</small>
                  </div>
                  <i className="bi bi-currency-dollar text-4xl text-emerald-600 opacity-75"></i>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
                  <div>
                    <small className="block text-xs text-slate-500">Status</small>
                    <span
                      className={`mt-1 inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${getStatusBadgeClass(
                        payment.status
                      )}`}
                    >
                      {getStatusText(payment.status)}
                    </span>
                  </div>
                  <i className="bi bi-check-circle text-4xl text-emerald-600 opacity-75"></i>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
                  <div>
                    <small className="block text-xs text-slate-500">Payment Method</small>
                    <span className="font-medium text-slate-900">
                      {getMethodText(payment.method)}
                    </span>
                    {payment.cardLast4 && (
                      <small className="block text-xs text-slate-500">****{payment.cardLast4}</small>
                    )}
                  </div>
                  <i className="bi bi-credit-card text-4xl text-berryfy-primary opacity-75"></i>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
                  <div>
                    <small className="block text-xs text-slate-500">Provider</small>
                    <span className="font-medium text-slate-900">{payment.provider}</span>
                    {payment.providerTransactionId && (
                      <small className="block text-xs text-slate-500">
                        ID: {payment.providerTransactionId}
                      </small>
                    )}
                  </div>
                  <i className="bi bi-building text-4xl text-sky-600 opacity-75"></i>
                </div>
              </div>

              <hr className="border-slate-200" />

              <div className="grid grid-cols-1 gap-4 text-sm md:grid-cols-2">
                <div>
                  <div className="text-xs font-medium text-slate-500">Transaction ID</div>
                  <p className="mt-0.5 font-medium text-slate-900">{payment.transactionId}</p>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">Processing Fee</div>
                  <p className="mt-0.5 font-medium text-slate-900">
                    ${payment.processingFee.toFixed(2)}
                  </p>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">Net Amount</div>
                  <p className="mt-0.5 font-medium text-slate-900">
                    ${payment.netAmount.toFixed(2)}
                  </p>
                </div>

                <div>
                  <div className="text-xs font-medium text-slate-500">Created At</div>
                  <p className="mt-0.5 text-slate-800">{formatDate(payment.createdAt)}</p>
                </div>

                {payment.processedAt && (
                  <div>
                    <div className="text-xs font-medium text-slate-500">Processed At</div>
                    <p className="mt-0.5 text-slate-800">{formatDate(payment.processedAt)}</p>
                  </div>
                )}

                {payment.completedAt && (
                  <div>
                    <div className="text-xs font-medium text-slate-500">Completed At</div>
                    <p className="mt-0.5 text-slate-800">{formatDate(payment.completedAt)}</p>
                  </div>
                )}

                {payment.failedAt && (
                  <div>
                    <div className="text-xs font-medium text-slate-500">Failed At</div>
                    <p className="mt-0.5 text-slate-800">{formatDate(payment.failedAt)}</p>
                  </div>
                )}

                {payment.refundedAt && (
                  <div>
                    <div className="text-xs font-medium text-slate-500">Refunded At</div>
                    <p className="mt-0.5 text-slate-800">{formatDate(payment.refundedAt)}</p>
                  </div>
                )}

                {payment.updatedAt && (
                  <div>
                    <div className="text-xs font-medium text-slate-500">Last Updated</div>
                    <p className="mt-0.5 text-slate-800">{formatDate(payment.updatedAt)}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-5 py-4">
              <h5 className="text-base font-semibold text-slate-900">
                <i className="bi bi-person mr-2 text-berryfy-primary"></i>
                Customer Information
              </h5>
            </div>
            <div className="space-y-4 p-5 text-sm">
              <div>
                <div className="text-xs font-medium text-slate-500">Customer Name</div>
                <p className="mt-0.5 font-medium text-slate-900">{payment.payerName || 'N/A'}</p>
              </div>

              <div>
                <div className="text-xs font-medium text-slate-500">Email</div>
                <p className="mt-0.5 text-slate-800">{payment.payerEmail || 'N/A'}</p>
              </div>

              {payment.userName && (
                <div>
                  <div className="text-xs font-medium text-slate-500">User Name</div>
                  <p className="mt-0.5 text-slate-800">{payment.userName}</p>
                </div>
              )}

              {payment.userEmail && (
                <div>
                  <div className="text-xs font-medium text-slate-500">User Email</div>
                  <p className="mt-0.5 text-slate-800">{payment.userEmail}</p>
                </div>
              )}

              {payment.orderId && (
                <div>
                  <div className="text-xs font-medium text-slate-500">Order ID</div>
                  <p className="mt-0.5">
                    <Link
                      href={`/admin/orders/${payment.orderId}`}
                      className="font-medium text-berryfy-primary hover:underline"
                    >
                      {payment.orderId}
                    </Link>
                  </p>
                </div>
              )}

              {payment.orderReferenceNumber && (
                <div>
                  <div className="text-xs font-medium text-slate-500">Order Reference</div>
                  <p className="mt-0.5 text-slate-800">{payment.orderReferenceNumber}</p>
                </div>
              )}
            </div>
          </div>

          {(payment.billingAddress1 || payment.billingCity || payment.billingState) && (
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="border-b border-slate-200 px-5 py-4">
                <h5 className="text-base font-semibold text-slate-900">
                  <i className="bi bi-geo-alt mr-2 text-berryfy-primary"></i>
                  Billing Address
                </h5>
              </div>
              <div className="space-y-1 p-5 text-sm text-slate-700">
                {payment.billingAddress1 && <p>{payment.billingAddress1}</p>}
                {payment.billingAddress2 && <p>{payment.billingAddress2}</p>}
                <p>
                  {payment.billingCity && `${payment.billingCity}, `}
                  {payment.billingState && `${payment.billingState} `}
                  {payment.billingPostalCode}
                </p>
                {payment.billingCountry && <p>{payment.billingCountry}</p>}
              </div>
            </div>
          )}
        </div>
      </div>

      {(payment.errorMessage || payment.failureReason) && (
        <div className="overflow-hidden rounded-xl border border-red-300 bg-white shadow-sm">
          <div className="bg-red-600 px-5 py-3.5 text-white">
            <h5 className="text-base font-semibold">
              <i className="bi bi-exclamation-triangle mr-2"></i>
              Error Information
            </h5>
          </div>
          <div className="space-y-4 p-5 text-sm">
            {payment.errorMessage && (
              <div>
                <div className="text-xs font-medium text-slate-500">Error Message</div>
                <p className="mt-0.5 font-medium text-red-600">{payment.errorMessage}</p>
              </div>
            )}
            {payment.failureReason && (
              <div>
                <div className="text-xs font-medium text-slate-500">Failure Reason</div>
                <p className="mt-0.5 font-medium text-red-600">{payment.failureReason}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {payment.notes && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h5 className="text-base font-semibold text-slate-900">
              <i className="bi bi-sticky mr-2 text-berryfy-primary"></i>
              Notes
            </h5>
          </div>
          <div className="p-5 text-sm text-slate-700">
            <p>{payment.notes}</p>
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h5 className="text-base font-semibold text-slate-900">
            <i className="bi bi-gear mr-2 text-berryfy-primary"></i>
            Actions
          </h5>
        </div>
        <div className="p-5">
          <div className="flex flex-wrap gap-2.5" role="group">
            <Link
              href={`/admin/payments/update/${payment.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-berryfy-primary bg-white px-4 py-2 text-sm font-medium text-berryfy-primary transition hover:bg-indigo-50"
            >
              <i className="bi bi-pencil mr-2"></i>
              Update Status
            </Link>
            {(payment.status === PaymentStatus.Completed ||
              payment.status === PaymentStatus.PartiallyRefunded) && (
              <Link
                href={`/admin/payments/refund/${payment.id}`}
                className="inline-flex items-center justify-center rounded-lg border border-amber-400 bg-white px-4 py-2 text-sm font-medium text-amber-700 transition hover:bg-amber-50"
              >
                <i className="bi bi-arrow-return-left mr-2"></i>
                Refund Payment
              </Link>
            )}
            <Link
              href={`/admin/payments/delete/${payment.id}`}
              className="inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              <i className="bi bi-trash mr-2"></i>
              Delete Payment
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
