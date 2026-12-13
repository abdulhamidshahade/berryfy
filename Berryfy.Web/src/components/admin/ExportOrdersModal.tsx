import { exportOrders } from '../../lib/actions/order-actions';
import { Modal, ModalCloseButton } from '../ui/Modal';

export function ExportOrdersModal() {
  return (
    <Modal id="exportModal" title="Export Orders">
      <form action={exportOrders}>
        <div className="space-y-4 px-6 py-5">
          <div>
            <label
              htmlFor="exportStatus"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Filter by Status
            </label>
            <select
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
              id="exportStatus"
              name="status"
            >
              <option value="all">All Orders</option>
              <option value="0">Pending</option>
              <option value="1">Processing</option>
              <option value="2">Shipped</option>
              <option value="3">Delivered</option>
              <option value="4">Completed</option>
              <option value="5">Cancelled</option>
              <option value="6">Refunded</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="exportFormat"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Export Format
            </label>
            <select
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition focus:border-berryfy-primary focus:outline-none focus:ring-2 focus:ring-berryfy-primary/25"
              id="exportFormat"
              name="format"
            >
              <option value="csv">CSV</option>
              <option value="excel">Excel</option>
              <option value="pdf">PDF</option>
            </select>
          </div>
          <div className="flex items-start gap-2 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
            <i className="bi bi-info-circle mt-0.5 shrink-0"></i>
            <span>This will prepare the export file with the selected filters.</span>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-4">
          <ModalCloseButton className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
            Close
          </ModalCloseButton>
          <button
            type="submit"
            className="btn-berryfy inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white transition"
          >
            <i className="bi bi-download mr-2"></i>Export Orders
          </button>
        </div>
      </form>
    </Modal>
  );
}
