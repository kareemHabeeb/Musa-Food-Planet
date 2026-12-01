import { useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency } from '../../utils/formatters';
import { getBusinessStatus } from '../../utils/businessHours';

export default function CartDrawer({ isOpen, onClose }) {
  const { cart, updateCartQuantity, removeFromCart, clearCart, settings } = useApp();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const status = getBusinessStatus(settings);

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShoppingBag size={20} color="var(--primary)" />
            <h3>Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)})</h3>
          </div>
          <button type="button" onClick={onClose} aria-label="Close cart">
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '48px 16px', color: 'var(--text-muted)' }}>
              <ShoppingBag size={42} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <p>Your cart is empty.</p>
              <p style={{ fontSize: '0.84rem', marginTop: 4 }}>
                Add meals, proteins, soups, or swallows from the menu.
              </p>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item.cartKey} className="cart-item-row">
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{item.name}</div>
                    {item.size && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--primary)' }}>
                        Size: {item.size}
                      </div>
                    )}
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: '2px 0 8px' }}>
                      {formatCurrency(item.unitPrice)} each
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div className="qty-control">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.cartKey, item.quantity - 1)}
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, minWidth: 20, textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => updateCartQuantity(item.cartKey, item.quantity + 1)}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <strong style={{ fontSize: '0.92rem' }}>{formatCurrency(item.subtotal)}</strong>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          style={{ color: 'var(--danger)' }}
                          title="Remove item"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ marginTop: 12 }}
                onClick={clearCart}
              >
                Clear Cart
              </button>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="drawer-footer">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span>Subtotal</span>
              <strong>{formatCurrency(subtotal)}</strong>
            </div>
            <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 12 }}>
              {settings.deliveryEnabled
                ? `Delivery fee (${formatCurrency(settings.deliveryFee)}) applies at checkout if delivery is selected.`
                : 'Pickup available at Musa’s Food Planet.'}
            </p>
            {!status.isOpen && (
              <div className="alert alert-danger" style={{ marginBottom: 10, padding: '8px 12px', fontSize: '0.8rem' }}>
                Ordering is currently closed ({status.reason}).
              </div>
            )}
            <button
              type="button"
              className="btn btn-primary btn-block"
              disabled={!status.isOpen}
              onClick={handleCheckout}
            >
              Proceed to Checkout — {formatCurrency(subtotal)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
