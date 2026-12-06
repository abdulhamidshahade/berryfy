import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '../../../../lib/actions/auth-actions';
import { OrderService } from '../../../../lib/services/order/service';
import { OrderStatus } from '../../../../types/order';
import { getStatusText } from '../page';

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin = user.roles?.some(
      (r) => r.toLowerCase() === 'admin' || r.toLowerCase() === 'superadmin'
    );
    if (!isAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const statusParam = searchParams.get('status') || 'all';
    const format = (searchParams.get('format') || 'csv').toLowerCase();

    const orderService = new OrderService();
    const orders =
      statusParam && statusParam !== 'all'
        ? await orderService.getOrdersByStatus(parseInt(statusParam, 10) as OrderStatus, 1, 1000)
        : await orderService.getAllOrders(1, 1000);

    const dateStamp = new Date().toISOString().split('T')[0];

    if (format === 'json') {
      return NextResponse.json(orders, {
        headers: {
          'Content-Disposition': `attachment; filename="orders-${dateStamp}.json"`,
          'Content-Type': 'application/json',
        },
      });
    }

    const csvHeaders = [
      'ID',
      'Reference Number',
      'Customer Name',
      'Customer Email',
      'Status',
      'Paid',
      'Items Count',
      'Subtotal',
      'Discount',
      'Shipping',
      'Tax',
      'Total',
      'Created At',
    ].join(',');

    const csvRows = orders.map((o) =>
      [
        o.id,
        `"${(o.referenceNumber || '').replace(/"/g, '""')}"`,
        `"${(o.shippingName || '').replace(/"/g, '""')}"`,
        `"${(o.customerEmail || '').replace(/"/g, '""')}"`,
        `"${getStatusText(o.status)}"`,
        o.isPaid ? 'Yes' : 'No',
        o.orderItems?.length || 0,
        o.subTotal.toFixed(2),
        o.discountTotal.toFixed(2),
        o.shippingAmount.toFixed(2),
        o.taxAmount.toFixed(2),
        o.total.toFixed(2),
        `"${o.createdAt}"`,
      ].join(',')
    );

    return new NextResponse([csvHeaders, ...csvRows].join('\n'), {
      headers: {
        'Content-Disposition': `attachment; filename="orders-${dateStamp}.csv"`,
        'Content-Type': 'text/csv',
      },
    });
  } catch (error) {
    console.error('Error exporting orders:', error);
    return NextResponse.json({ error: 'Failed to export orders' }, { status: 500 });
  }
}
