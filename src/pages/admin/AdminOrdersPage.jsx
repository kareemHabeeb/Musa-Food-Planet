import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { getAllowedNextStatuses } from '../../utils/orderHelpers';
import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, markCashPaymentReceived } = useApp();
  const [searchRef, setSearchRef] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = orders.filter((o) => {
    const matchesRef =
      o.orderReference.toLowerCase().includes(searchRef.toLowerCase()) ||
      o.customer.name.toLowerCase().includes(searchRef.toLowerCase());
    const matchesStatus = statusFilter === 'All' || o.orderStatus === statusFilter;
    return matchesRef && matchesStatus;
  });

  return (
    <AdminLayout>
      <h2 style={{ marginBottom: 16 }}>Order Management</h2>

      <div style={{ display: 'flex', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          type="text"
          className="form-control"
          style={{ maxWidth: 280 }}
          placeholder="Search by Order Ref or Name..."
          value={searchRef}
          onChange={(e) => setSearchRef(e.target.value)}
        />
        <select
          className="form-control"
          style={{ maxWidth: 200 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Order Placed">Order Placed</option>
          <option value="Order Confirmed">Order Confirmed</option>
          <option value="Preparing">Preparing</option>
          <option value="Ready for Pickup">Ready for Pickup</option>
          <option value="Out for Delivery">Out for Delivery</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Ref & Date</th>
              <th>Customer & Location</th>
              <th>Items</th>
              <th>Total & Payment</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>
                  No orders found.
                </td>
              </tr>
            ) : (
              filtered.map((order) => {
                const nextStatuses = getAllowedNextStatuses(order.orderStatus, order.fulfilmentMethod);
                return (
                  <tr key={order.id}>
                    <td>
                      <strong>{order.orderReference}</strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {formatDateTime(order.createdAt)}
                      </div>
                    </td>
                    <td>
                      <div><strong>{order.customer.name}</strong> ({order.customer.phone})</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {order.fulfilmentMethod.toUpperCase()}: {order.customer.location}
                      </div>
                    </td>
                    <td>
                      {order.items.map((i, idx) => (
                        <div key={idx} style={{ fontSize: '0.82rem' }}>
                          {i.quantity}x {i.name} {i.size ? `(${i.size})` : ''}
                        </div>
                      ))}
                    </td>
                    <td>
                      <strong>{formatCurrency(order.total)}</strong>
                      <div style={{ fontSize: '0.78rem' }}>
                        {order.paymentMethod} —{' '}
                        <span className={`badge ${order.paymentStatus === 'Unpaid' ? 'badge-warning' : 'badge-success'}`}>
                          {order.paymentStatus}
                        </span>
                      </div>
                      {order.paymentStatus === 'Unpaid' && order.orderStatus !== 'Cancelled' && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          style={{ marginTop: 6 }}
                          onClick={() => markCashPaymentReceived(order.id)}
                        >
                          Mark Cash Paid
                        </button>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${order.orderStatus === 'Cancelled' ? 'badge-danger' : 'badge-primary'}`}>
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {nextStatuses.map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`btn btn-sm ${st === 'Cancelled' ? 'btn-danger' : 'btn-primary'}`}
                            onClick={() => updateOrderStatus(order.id, st)}
                          >
                            {st === 'Cancelled' ? 'Cancel' : `Mark ${st}`}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
