import { CouponDto, CouponType } from '../../types/coupon';

interface CouponTypeDisplayProps {
  type: CouponType;
}

export function CouponTypeDisplay({ type }: CouponTypeDisplayProps) {
  const typeInfo = {
    [CouponType.Percentage]: {
      label: 'Percentage',
      icon: 'bi-percent',
      className: 'bg-emerald-100 text-emerald-800',
    },
    [CouponType.FixedAmount]: {
      label: 'Fixed Amount',
      icon: 'bi-currency-dollar',
      className: 'bg-indigo-100 text-indigo-800',
    },
  };

  const info = typeInfo[type];

  if (!info) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
        <i className="bi bi-question-circle mr-1"></i>
        Unknown
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${info.className}`}>
      <i className={`bi ${info.icon} mr-1`}></i>
      {info.label}
    </span>
  );
}

interface CouponValueDisplayProps {
  coupon: CouponDto;
}

function formatCouponDiscountLabel(coupon: CouponDto): string {
  switch (coupon.type) {
    case CouponType.Percentage: {
      const pct =
        coupon.value > 0 && coupon.value <= 1
          ? coupon.value * 100
          : coupon.value > 1
            ? coupon.value
            : coupon.discountAmount;
      const rounded = Math.abs(pct - Math.round(pct)) < 1e-6 ? Math.round(pct) : pct;
      return `${rounded}%`;
    }
    case CouponType.FixedAmount: {
      const amt = coupon.value > 0 ? coupon.value : coupon.discountAmount;
      return `$${amt.toFixed(2)}`;
    }
    default:
      return '';
  }
}

export function CouponValueDisplay({ coupon }: CouponValueDisplayProps) {
  return formatCouponDiscountLabel(coupon);
}

interface CouponStatusDisplayProps {
  isActive: boolean;
}

export function CouponStatusDisplay({ isActive }: CouponStatusDisplayProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
      }`}
    >
      <i className={`bi ${isActive ? 'bi-check-circle' : 'bi-x-circle'} mr-1`}></i>
      {isActive ? 'Active' : 'Inactive'}
    </span>
  );
}

interface CouponNewUserDisplayProps {
  isForNewUsersOnly: boolean;
}

export function CouponNewUserDisplay({ isForNewUsersOnly }: CouponNewUserDisplayProps) {
  if (isForNewUsersOnly) {
    return (
      <span className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800">
        <i className="bi bi-person-plus mr-1"></i>
        New Users Only
      </span>
    );
  }

  return <span className="text-slate-500">All Users</span>;
}

interface CouponMinimumAmountDisplayProps {
  minimumAmount: number;
}

export function CouponMinimumAmountDisplay({ minimumAmount }: CouponMinimumAmountDisplayProps) {
  if (minimumAmount > 0) {
    return `$${minimumAmount.toFixed(2)}`;
  }

  return 'No minimum';
}

interface CouponFormSelectProps {
  name: string;
  required?: boolean;
  defaultValue?: CouponType;
}

export function CouponTypeSelect({ name, required = false, defaultValue }: CouponFormSelectProps) {
  return (
    <select
      className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25 disabled:bg-slate-100"
      id={name}
      name={name}
      required={required}
      defaultValue={defaultValue}
    >
      <option value="">Select coupon type</option>
      <option value={CouponType.Percentage}>Percentage Discount</option>
      <option value={CouponType.FixedAmount}>Fixed Amount Discount</option>
    </select>
  );
}
