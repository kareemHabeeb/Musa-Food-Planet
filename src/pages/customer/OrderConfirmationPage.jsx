import { useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Search, ArrowLeft } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import MenuHeader from '../../components/customer/MenuHeader';

export default function OrderConfirmationPage() {
  const { state } = useLocation();
  const order = state?.order;
  const payment = state?.payment;

  if (!order) {
    return (
      <div>
        <MenuHeader />
        <div className="container" style={{ padding: '48px 16px', textAlign: 'center' }}>
          <h2>No recent order found</h2>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <MenuHeader />
      <main className="container" style={{ padding: '32px 16px', maxWidth: 680 }}>
        <div className="card" style={{ padding: 24 }}>
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <CheckCircle2 size={52} color="var(--success)" style={{ margin: '0 auto 10px' }} />
            <h2>Order Placed Successfully!</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: 4 }}>
              Save your Order Reference Number to track your meal.
            </p>
            <div
              style={{
                display: 'inline-block',
                marginTop: 12,
                padding: '10px 20px',
                background: 'var(--primary-soft)',
                color: 'var(--primary)',
                borderRadius: 12,
                fontWeight: 800,
                fontSize: '1.25rem',
                letterSpacing: 1,
              }}
            >
              {order.orderReference}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.9rem', marginBottom: 18 }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Customer:</span>{' '}
              <strong>{order.customer.name}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Phone:</span>{' '}
              <strong>{order.customer.phone}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Method:</span>{' '}
              <strong style={{ textTransform: 'capitalize' }}>{order.fulfilmentMethod}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Payment:</span>{' '}
              <strong>{order.paymentMethod}</strong> ({order.paymentStatus})
            </div>
            {payment?.isSimulated && (
              <div style={{ gridColumn: '1 / -1' }}>
                <span style={{ color: 'var(--text-muted)' }}>Demo Payment Ref:</span>{' '}
                <strong>{payment.paymentReference}</strong>
              </div>
            )}
            <div style={{ gridColumn: '1 / -1' }}>
              <span style={{ color: 'var(--text-muted)' }}>Placed At:</span>{' '}
              <strong>{formatDateTime(order.createdAt)}</strong>
            </div>
          </div>

          <h4 style={{ marginBottom: 8 }}>Items Ordered</h4>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: '6px 0',
                borderBottom: '1px solid var(--border)',
                fontSize: '0.9rem',
              }}
            >
              <span>
                {item.quantity}x {item.name} {item.size ? `(${item.size})` : ''}
              </span>
              <strong>{formatCurrency(item.subtotal)}</strong>
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: '1.08rem', fontWeight: 800, color: 'var(--primary)' }}>
            <span>Total</span>
            <span>{formatCurrency(order.total)}</span>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap' }}>
            <Link to={`/track?ref=${order.orderReference}&phone=${order.customer.phone}`} className="btn btn-primary" style={{ flex: 1 }}>
              <Search size={16} /> Track Order
            </Link>
            <Link to="/" className="btn btn-outline" style={{ flex: 1 }}>
              <ArrowLeft size={16} /> Back to Menu
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
