import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, RotateCcw, ArrowLeft, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import MenuHeader from '../../components/customer/MenuHeader';

export default function OrderHistoryPage() {
  const { orders, reorderFromPastOrder, currentStudent } = useApp();
  const navigate = useNavigate();
  const [phone, setPhone] = useState(currentStudent?.phone || '');
  const [matchedOrders, setMatchedOrders] = useState(() => {
    if (!currentStudent) return [];
    const clean = currentStudent.phone.replace(/[\s-]/g, '');
    return orders.filter(
      (o) => o.studentId === currentStudent.id || o.customer.phone.replace(/[\s-]/g, '') === clean
    );
  });
  const [searched, setSearched] = useState(Boolean(currentStudent));
  const [reorderNotice, setReorderNotice] = useState(null);

  const handleLookup = (e) => {
    e.preventDefault();
    const cleanPhone = phone.replace(/[\s-]/g, '');
    const results = orders.filter(
      (o) => o.customer.phone.replace(/[\s-]/g, '') === cleanPhone
    );
    setMatchedOrders(results);
    setSearched(true);
  };

  const handleReorder = (pastOrder) => {
    const { addedItems, unavailableItems } = reorderFromPastOrder(pastOrder);
    if (unavailableItems.length > 0) {
      setReorderNotice(
        `Added ${addedItems.length} item(s) to your cart at current prices. Unavailable items excluded: ${unavailableItems.join(', ')}.`
      );
    } else {
      navigate('/checkout');
    }
  };

  return (
    <div>
      <MenuHeader />
      <main className="container" style={{ padding: '24px 16px', maxWidth: 720 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 600, marginBottom: 16 }}>
          <ArrowLeft size={16} /> Back to Menu
        </Link>

        <div className="card" style={{ padding: 20, marginBottom: 20 }}>
          <h2 style={{ marginBottom: 8 }}>Guest Order History & Reorder</h2>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: 14 }}>
            Enter your phone number to view your previous orders and reorder in one click.
          </p>
          <form onSubmit={handleLookup} style={{ display: 'flex', gap: 10 }}>
            <input
              type="tel"
              className="form-control"
              placeholder="Enter your phone number (e.g. 08012345678)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
            <button type="submit" className="btn btn-primary">
              <Search size={16} /> Find Orders
            </button>
          </form>
        </div>

        {reorderNotice && (
          <div className="alert alert-warning" style={{ marginBottom: 16 }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>
              {reorderNotice}{' '}
              <Link to="/checkout" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                Go to Checkout
              </Link>
            </div>
          </div>
        )}

        {searched && matchedOrders.length === 0 && (
          <div className="alert alert-info">No previous orders found for this phone number.</div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {matchedOrders.map((order) => (
            <div key={order.id} className="card" style={{ padding: 18 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <strong>{order.orderReference}</strong>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {formatDateTime(order.createdAt)}
                  </div>
                </div>
                <span className="badge badge-primary">{order.orderStatus}</span>
              </div>

              <div style={{ fontSize: '0.88rem', marginBottom: 12 }}>
                {order.items.map((i, idx) => (
                  <span key={idx}>
                    {i.quantity}x {i.name}
                    {i.size ? ` (${i.size})` : ''}
                    {idx < order.items.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: 10 }}>
                <strong>Total: {formatCurrency(order.total)}</strong>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Link
                    to={`/track?ref=${order.orderReference}&phone=${order.customer.phone}`}
                    className="btn btn-outline btn-sm"
                  >
                    Track
                  </Link>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleReorder(order)}
                  >
                    <RotateCcw size={14} /> Reorder
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
