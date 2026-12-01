import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Clock, CheckCircle2, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import MenuHeader from '../../components/customer/MenuHeader';

export default function OrderTrackingPage() {
  const { orders } = useApp();
  const [searchParams] = useSearchParams();
  const [orderRef, setOrderRef] = useState(searchParams.get('ref') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [foundOrder, setFoundOrder] = useState(null);
  const [searched, setSearched] = useState(false);

  const performLookup = (refVal, phoneVal) => {
    const cleanRef = refVal.trim().toUpperCase();
    const cleanPhone = phoneVal.replace(/[\s-]/g, '');
    const match = orders.find(
      (o) =>
        o.orderReference.toUpperCase() === cleanRef &&
        o.customer.phone.replace(/[\s-]/g, '') === cleanPhone
    );
    setFoundOrder(match || null);
    setSearched(true);
  };

  useEffect(() => {
    if (searchParams.get('ref') && searchParams.get('phone')) {
      performLookup(searchParams.get('ref'), searchParams.get('phone'));
    }
  }, [orders]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(orderRef, phone);
  };

  return (
    <div>
      <MenuHeader />
      <main className="container" style={{ padding: '24px 16px', maxWidth: 680 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 600, marginBottom: 16 }}>
          <ArrowLeft size={16} /> Back to Menu
        </Link>

        <div className="card" style={{ padding: 20, marginBottom: 20 }}>
          <h2 style={{ marginBottom: 8 }}>Track Your Order</h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            Enter your Order Reference Number and Phone Number to view live status.
          </p>

          <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            <input
              type="text"
              className="form-control"
              placeholder="Order Ref (e.g. MFP-1234A)"
              value={orderRef}
              onChange={(e) => setOrderRef(e.target.value)}
              required
            />
            <input
              type="tel"
              className="form-control"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">
              <Search size={16} /> Track
            </button>
          </form>
        </div>

        {searched && !foundOrder && (
          <div className="alert alert-warning">
            No matching order found. Please check your Order Reference and Phone Number.
          </div>
        )}

        {foundOrder && (
          <div className="card" style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3>Order {foundOrder.orderReference}</h3>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                  {formatDateTime(foundOrder.createdAt)}
                </span>
              </div>
              <span className={`badge ${foundOrder.orderStatus === 'Cancelled' ? 'badge-danger' : 'badge-primary'}`}>
                {foundOrder.orderStatus}
              </span>
            </div>

            <div style={{ marginBottom: 18 }}>
              <h4 style={{ marginBottom: 10 }}>Status History</h4>
              {foundOrder.statusHistory.map((step, idx) => (
                <div key={idx} style={{ display: 'flex', gap: 10, padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                  {idx === foundOrder.statusHistory.length - 1 ? (
                    <CheckCircle2 size={18} color="var(--primary)" style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <Clock size={18} color="var(--text-muted)" style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{step.newStatus}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {formatDateTime(step.timestamp)} — {step.note}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <h4 style={{ marginBottom: 8 }}>Order Items</h4>
            {foundOrder.items.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', padding: '4px 0' }}>
                <span>
                  {item.quantity}x {item.name} {item.size ? `(${item.size})` : ''}
                </span>
                <strong>{formatCurrency(item.subtotal)}</strong>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--border)', fontWeight: 800 }}>
              <span>Total ({foundOrder.paymentStatus})</span>
              <span>{formatCurrency(foundOrder.total)}</span>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
