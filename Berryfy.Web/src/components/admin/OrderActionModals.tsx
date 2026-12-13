import { OrderStatus } from '../../types/order';
import {
  updateOrderStatus,
  cancelOrder,
  refundOrder,
  markOrderAsPaid,
  processOrder,
} from '../../lib/actions/order-actions';
import { Modal, ModalCloseButton } from '../ui/Modal';

interface OrderActionModalProps {
  orderId: number;
  currentStatus: OrderStatus;
  redirectTo?: string;
}

interface OrderActionModalBaseProps {
  orderId: number;
  redirectTo?: string;
}

const inputClass =
  'block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25';

const secondaryButtonClass =
  'inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50';

export function StatusUpdateModal({
  orderId,
  currentStatus,
  redirectTo,
}: OrderActionModalProps) {
  return (
    <Modal id={`statusModal-${orderId}`} title="Update Order Status">
      <form action={updateOrderStatus}>
        <div className="space-y-4 px-6 py-5">
          <input type="hidden" name="orderId" value={orderId} />
          {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
          <div>
            <label
              htmlFor={`status-${orderId}`}
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              New Status
            </label>
            <select
              className={inputClass}
              id={`status-${orderId}`}
              name="newStatus"
              defaultValue={currentStatus}
              required
            >
              <option value={currentStatus}>{OrderStatus[currentStatus]}</option>
              {currentStatus < OrderStatus.Completed && (
                <option value={currentStatus + 1}>
                  {OrderStatus[currentStatus + 1]}
                </option>
              )}
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              Payment is required before fulfillment. Use the separate cancellation or
              refund action for returns.
            </p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <ModalCloseButton className={secondaryButtonClass}>Cancel</ModalCloseButton>
          <button
            type="submit"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            Update Status
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function CancelOrderModal({ orderId, redirectTo }: OrderActionModalBaseProps) {
  return (
    <Modal id={`cancelModal-${orderId}`} title="Cancel Order">
      <form action={cancelOrder}>
        <div className="space-y-4 px-6 py-5">
          <input type="hidden" name="orderId" value={orderId} />
          {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
          <div>
            <label
              htmlFor={`cancelReason-${orderId}`}
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Cancellation Reason
            </label>
            <textarea
              className={inputClass}
              id={`cancelReason-${orderId}`}
              name="reason"
              rows={3}
              required
              placeholder="Please provide a reason for cancelling this order..."
            ></textarea>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <i className="bi bi-exclamation-triangle mt-0.5 shrink-0 text-amber-600"></i>
            <span>
              This action cannot be undone. The order will be marked as cancelled.
            </span>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <ModalCloseButton className={secondaryButtonClass}>Close</ModalCloseButton>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Cancel Order
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function RefundOrderModal({ orderId, redirectTo }: OrderActionModalBaseProps) {
  return (
    <Modal id={`refundModal-${orderId}`} title="Refund Order">
      <form action={refundOrder}>
        <div className="space-y-4 px-6 py-5">
          <input type="hidden" name="orderId" value={orderId} />
          {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
          <div>
            <label
              htmlFor={`refundReason-${orderId}`}
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Refund Reason
            </label>
            <textarea
              className={inputClass}
              id={`refundReason-${orderId}`}
              name="reason"
              rows={3}
              required
              placeholder="Please provide a reason for refunding this order..."
            ></textarea>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
            <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
            <span>
              This will process the refund and update the order status to &quot;Refunded&quot;.
            </span>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <ModalCloseButton className={secondaryButtonClass}>Close</ModalCloseButton>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-600"
          >
            Process Refund
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function MarkPaidModal({ orderId, redirectTo }: OrderActionModalBaseProps) {
  return (
    <Modal id={`markPaidModal-${orderId}`} title="Mark Order as Paid">
      <form action={markOrderAsPaid}>
        <div className="space-y-4 px-6 py-5">
          <input type="hidden" name="orderId" value={orderId} />
          {redirectTo && <input type="hidden" name="redirectTo" value={redirectTo} />}
          <div>
            <label
              htmlFor={`paymentProvider-${orderId}`}
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Payment Provider
            </label>
            <select
              className={inputClass}
              id={`paymentProvider-${orderId}`}
              name="paymentProvider"
              required
            >
              <option value="">Select payment provider</option>
              <option value="stripe">Stripe</option>
              <option value="paypal">PayPal</option>
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cash">Cash</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label
              htmlFor={`transactionId-${orderId}`}
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Transaction ID (Optional)
            </label>
            <input
              type="number"
              className={inputClass}
              id={`transactionId-${orderId}`}
              name="paymentTransactionId"
              placeholder="Enter transaction ID if available"
            />
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <ModalCloseButton className={secondaryButtonClass}>Close</ModalCloseButton>
          <button
            type="submit"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            Mark as Paid
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function ProcessOrderModal({ orderId }: { orderId: number }) {
  return (
    <Modal id={`processModal-${orderId}`} title="Process Order">
      <div className="space-y-4 px-6 py-5">
        <p className="text-sm text-slate-700">
          Are you sure you want to process this order?
        </p>
        <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
          <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
          <span>This will move the order to the next stage of processing.</span>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
        <ModalCloseButton className={secondaryButtonClass}>Cancel</ModalCloseButton>
        <form action={processOrder} className="inline">
          <input type="hidden" name="orderId" value={orderId} />
          <button
            type="submit"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            Process Order
          </button>
        </form>
      </div>
    </Modal>
  );
}
