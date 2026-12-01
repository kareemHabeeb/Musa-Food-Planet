import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminPaymentsPage() {
  const { payments, markCashPaymentReceived } = useApp();

  return (
    <AdminLayout>
      <h2 style={{ marginBottom: 16 }}>Payment Records</h2>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Payment Ref</th>
              <th>Order Ref</th>
              <th>Method</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Recorded / Confirmed</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: 'var(--text-muted)' }}>
                  No payment records yet.
                </td>
              </tr>
            ) : (
              payments.map((pay) => (
                <tr key={pay.id}>
                  <td><strong>{pay.paymentReference}</strong></td>
                  <td>{pay.orderReference}</td>
                  <td>
                    {pay.paymentMethod}
                    {pay.isSimulated && (
                      <span className="badge badge-info" style={{ marginLeft: 6 }}>Demo</span>
                    )}
                  </td>
                  <td><strong>{formatCurrency(pay.amount)}</strong></td>
                  <td>
                    <span className={`badge ${pay.status === 'Unpaid' ? 'badge-warning' : 'badge-success'}`}>
                      {pay.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>
                    <div>Created: {formatDateTime(pay.createdAt)}</div>
                    {pay.confirmedAt && <div>Confirmed: {formatDateTime(pay.confirmedAt)}</div>}
                  </td>
                  <td>
                    {pay.status === 'Unpaid' && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => markCashPaymentReceived(pay.orderId)}
                      >
                        Confirm Cash
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
