import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { calculateReports } from '../../utils/orderHelpers';
import { formatCurrency } from '../../utils/formatters';
import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminDashboardPage() {
  const { orders, payments } = useApp();
  const stats = calculateReports(orders, payments);

  const newOrdersCount = orders.filter((o) => o.orderStatus === 'Order Placed').length;
  const preparingCount = orders.filter((o) => o.orderStatus === 'Preparing').length;
  const readyCount = orders.filter((o) => o.orderStatus === 'Ready for Pickup').length;
  const outForDeliveryCount = orders.filter((o) => o.orderStatus === 'Out for Delivery').length;
  const unpaidCashCount = orders.filter(
    (o) => o.orderStatus !== 'Cancelled' && o.paymentStatus === 'Unpaid'
  ).length;

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <h2>Dashboard Overview</h2>
        <Link to="/admin/orders" className="btn btn-primary btn-sm">
          Manage Orders
        </Link>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{stats.totalOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Today’s Orders</div>
          <div className="stat-value">{stats.ordersToday}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">New Orders</div>
          <div className="stat-value">{newOrdersCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Preparing</div>
          <div className="stat-value">{preparingCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Ready for Pickup</div>
          <div className="stat-value">{readyCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Out for Delivery</div>
          <div className="stat-value">{outForDeliveryCount}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Completed Orders</div>
          <div className="stat-value">{stats.completedOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cancelled Orders</div>
          <div className="stat-value">{stats.cancelledOrders}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Paid Revenue (Cash + Demo)</div>
          <div className="stat-value">{formatCurrency(stats.paidRevenue)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Unpaid Cash Orders ({unpaidCashCount})</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {formatCurrency(stats.unpaidCashValue)}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
