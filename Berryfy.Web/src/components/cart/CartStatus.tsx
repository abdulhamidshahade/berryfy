import { CartStatus } from '../../types/cart';

interface CartStatusProps {
  status: CartStatus;
  className?: string;
}

export default function CartStatusIndicator({ status, className = '' }: CartStatusProps) {
  const getStatusInfo = (status: CartStatus) => {
    switch (status) {
      case CartStatus.Active:
        return {
          label: 'Active',
          badgeClass: 'bg-emerald-100 text-emerald-800',
          icon: 'bi-cart-check',
          description: 'Your cart is ready for checkout'
        };
      case CartStatus.PendingPayment:
        return {
          label: 'Awaiting Payment',
          badgeClass: 'bg-sky-100 text-sky-800',
          icon: 'bi-clock-fill',
          description: 'Order created, awaiting payment completion'
        };
      case CartStatus.Abandoned:
        return {
          label: 'Abandoned',
          badgeClass: 'bg-amber-100 text-amber-800',
          icon: 'bi-cart-x',
          description: 'This cart was abandoned and stock has been released'
        };
      case CartStatus.Converted:
        return {
          label: 'Converted',
          badgeClass: 'bg-indigo-100 text-indigo-800',
          icon: 'bi-bag-check',
          description: 'This cart has been converted to an order'
        };
      case CartStatus.Expired:
        return {
          label: 'Expired',
          badgeClass: 'bg-slate-100 text-slate-700',
          icon: 'bi-clock-history',
          description: 'This cart has expired and stock has been released'
        };
      default:
        return {
          label: 'Unknown',
          badgeClass: 'bg-slate-100 text-slate-700',
          icon: 'bi-question-circle',
          description: 'Unknown cart status'
        };
    }
  };

  const statusInfo = getStatusInfo(status);

  return (
    <div className={className}>
      <span 
        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${statusInfo.badgeClass}`}
        title={statusInfo.description}
      >
        <i className={`bi ${statusInfo.icon}`}></i>
        {statusInfo.label}
      </span>
    </div>
  );
}

interface CartStatusMessageProps {
  status: CartStatus;
  className?: string;
}

export function CartStatusMessage({ status, className = '' }: CartStatusMessageProps) {
  if (status === CartStatus.Active) {
    return null;
  }

  const getStatusMessage = (status: CartStatus) => {
    switch (status) {
      case CartStatus.PendingPayment:
        return {
          alertClass: 'border-sky-200 bg-sky-50 text-sky-800',
          icon: 'bi-info-circle-fill',
          title: 'Order Created - Awaiting Payment',
          message: 'Your order has been created and is awaiting payment. You can still modify your cart items before completing payment.'
        };
      case CartStatus.Abandoned:
        return {
          alertClass: 'border-amber-200 bg-amber-50 text-amber-900',
          icon: 'bi-exclamation-triangle',
          title: 'Cart Abandoned',
          message: 'This cart was abandoned and all reserved stock has been released back to inventory.'
        };
      case CartStatus.Converted:
        return {
          alertClass: 'border-sky-200 bg-sky-50 text-sky-800',
          icon: 'bi-info-circle',
          title: 'Cart Converted',
          message: 'This cart has been successfully converted to an order. Stock has been confirmed and deducted.'
        };
      case CartStatus.Expired:
        return {
          alertClass: 'border-slate-200 bg-slate-100 text-slate-700',
          icon: 'bi-clock',
          title: 'Cart Expired',
          message: 'This cart has expired due to inactivity. All reserved stock has been released.'
        };
      default:
        return null;
    }
  };

  const messageInfo = getStatusMessage(status);
  
  if (!messageInfo) {
    return null;
  }

  return (
    <div className={`flex items-center rounded-lg border px-4 py-3 text-sm ${messageInfo.alertClass} ${className}`} role="alert">
      <i className={`bi ${messageInfo.icon} mr-2.5 shrink-0`}></i>
      <div>
        <strong>{messageInfo.title}:</strong> {messageInfo.message}
      </div>
    </div>
  );
} 