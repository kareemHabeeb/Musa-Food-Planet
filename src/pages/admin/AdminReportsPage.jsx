import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../../context/AppContext';
import { calculateReports } from '../../utils/orderHelpers';
import { formatCurrency } from '../../utils/formatters';
import AdminLayout from '../../components/admin/AdminLayout';

export default function AdminReportsPage() {
  const { orders, payments } = useApp();
  const report = calculateReports(orders, payments);

  return (
    <AdminLayout>
      <h2 style={{ marginBottom: 16 }}>Sales Reports & Analytics</h2>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Total Order Value (Excl. Cancelled)</div>
          <div className="stat-value">{formatCurrency(report.totalOrderValue)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Cash Paid Revenue (Real)</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            {formatCurrency(report.cashPaidRevenue)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Simulated Online Payments (Demo)</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>
            {formatCurrency(report.simulatedOnlineRevenue)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Unpaid Cash Pending</div>
          <div className="stat-value" style={{ color: 'var(--warning)' }}>
            {formatCurrency(report.unpaidCashValue)}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Orders (Today / Week / Month)</div>
          <div className="stat-value" style={{ fontSize: '1.15rem' }}>
            {report.ordersToday} / {report.ordersThisWeek} / {report.ordersThisMonth}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pickup vs Delivery</div>
          <div className="stat-value" style={{ fontSize: '1.15rem' }}>
            {report.pickupCount} Pickup / {report.deliveryCount} Delivery
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 24 }}>
        <div className="card" style={{ padding: 18 }}>
          <h4 style={{ marginBottom: 12 }}>Sales by Category (₦)</h4>
          {report.categorySales.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No sales data yet.</p>
          ) : (
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={report.categorySales}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Bar dataKey="revenue" fill="#4a148c" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card" style={{ padding: 18 }}>
          <h4 style={{ marginBottom: 12 }}>Best-Selling Items</h4>
          {report.bestSellingItems.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No items sold yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {report.bestSellingItems.slice(0, 8).map((item) => (
                <div
                  key={item.name}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid var(--border)',
                    fontSize: '0.88rem',
                  }}
                >
                  <span>
                    <strong>{item.quantity}x</strong> {item.name}
                  </span>
                  <strong>{formatCurrency(item.revenue)}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
