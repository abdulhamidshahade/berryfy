import { Order, OrderStatus } from '../../types/order';

export default function SalesOverview({ orders }: { orders: Order[] }) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1)
    );
    const key = date.toISOString().slice(0, 7);
    const total = orders
      .filter(
        (order) =>
          order.isPaid &&
          order.status !== OrderStatus.Refunded &&
          order.status !== OrderStatus.Cancelled &&
          order.createdAt.slice(0, 7) === key
      )
      .reduce((sum, order) => sum + order.total, 0);
    return {
      key,
      label: date.toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }),
      total,
    };
  });
  const maximum = Math.max(...months.map((month) => month.total), 1);

  return (
    <div className="space-y-3">
      <p className="text-xs leading-relaxed text-slate-500">
        Paid order totals by creation month (UTC), from the latest {orders.length} orders.
        Fully refunded and cancelled orders are excluded; partial refunds are not deducted.
      </p>
      {months.every((month) => month.total === 0) && (
        <p className="text-sm text-slate-600">No paid orders in this period.</p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            Paid order totals for the last six months in US dollars
          </caption>
          <thead className="border-b border-slate-200 text-xs font-semibold tracking-wider text-slate-500 uppercase">
            <tr>
              <th scope="col" className="py-2 pr-3">
                Month
              </th>
              <th scope="col" className="px-3 py-2">
                Sales
              </th>
              <th scope="col" className="py-2 pl-3 text-right">
                USD
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {months.map((month) => (
              <tr key={month.key}>
                <th
                  scope="row"
                  className="py-2.5 pr-3 font-normal whitespace-nowrap text-slate-700"
                >
                  {month.label}
                </th>
                <td className="w-1/2 px-3 py-2.5 align-middle">
                  <div
                    className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
                    aria-hidden="true"
                  >
                    <div
                      className="berryfy-gradient h-full rounded-full transition-all"
                      style={{ width: `${(month.total / maximum) * 100}%` }}
                    />
                  </div>
                </td>
                <td className="py-2.5 pl-3 text-right font-medium text-slate-800">
                  ${month.total.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
