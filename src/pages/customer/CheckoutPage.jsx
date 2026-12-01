import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CreditCard, Banknote, MapPin, Store, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatCurrency, validateNigerianPhone } from '../../utils/formatters';
import { getBusinessStatus } from '../../utils/businessHours';
import MenuHeader from '../../components/customer/MenuHeader';

export default function CheckoutPage() {
  const { cart, settings, placeOrder, currentStudent } = useApp();
  const navigate = useNavigate();
  const status = getBusinessStatus(settings);

  const [customerName, setCustomerName] = useState(currentStudent?.name || '');
  const [phone, setPhone] = useState(currentStudent?.phone || '');
  const [fulfilmentMethod, setFulfilmentMethod] = useState('pickup');
  const [location, setLocation] = useState(currentStudent?.location || '');
  const [directions, setDirections] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Pickup');
  const [errors, setErrors] = useState({});
  const [showDemoPayModal, setShowDemoPayModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const deliveryFee =
    fulfilmentMethod === 'delivery' && settings.deliveryEnabled
      ? Number(settings.deliveryFee) || 0
      : 0;
  const total = subtotal + deliveryFee;

  const handleFulfilmentChange = (method) => {
    setFulfilmentMethod(method);
    if (paymentMethod !== 'Online (Demo)') {
      setPaymentMethod(method === 'pickup' ? 'Cash on Pickup' : 'Cash on Delivery');
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!customerName.trim()) newErrors.customerName = 'Full name is required.';
    if (!validateNigerianPhone(phone)) {
      newErrors.phone = 'Enter a valid Nigerian phone number (e.g. 08012345678).';
    }
    if (fulfilmentMethod === 'delivery' && !location.trim()) {
      newErrors.location = 'Please enter your hostel, department, or campus location.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submitOrder = (confirmedOnline = false) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    const { order, payment } = placeOrder({
      customerName,
      phone,
      location,
      directions,
      fulfilmentMethod,
      paymentMethod,
      confirmedOnlinePayment: confirmedOnline,
    });

    navigate('/order-confirmation', { state: { order, payment } });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!status.isOpen || cart.length === 0) return;
    if (!validate()) return;

    if (paymentMethod === 'Online (Demo)') {
      setShowDemoPayModal(true);
    } else {
      submitOrder(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div>
        <MenuHeader />
        <div className="container" style={{ padding: '48px 16px', textAlign: 'center' }}>
          <h2>Your cart is empty</h2>
          <p style={{ color: 'var(--text-muted)', margin: '8px 0 20px' }}>
            Add some delicious meals from the menu before checking out.
          </p>
          <Link to="/" className="btn btn-primary">
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <MenuHeader />
      <main className="container" style={{ padding: '24px 16px 60px', maxWidth: 960 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 600, marginBottom: 16 }}>
          <ArrowLeft size={16} /> Back to Menu
        </Link>

        <h2 style={{ marginBottom: 18 }}>Guest Checkout</h2>

        {!status.isOpen && (
          <div className="alert alert-danger" style={{ marginBottom: 20 }}>
            <AlertCircle size={18} />
            <div>
              <strong>Checkout Disabled:</strong> {status.reason}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24, alignItems: 'start' }}>
          <form className="card" style={{ padding: 20 }} onSubmit={handleFormSubmit}>
            <h3 style={{ marginBottom: 14 }}>1. Customer Details</h3>

            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. Chinedu Okafor"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              {errors.customerName && <span className="form-error">{errors.customerName}</span>}
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                className="form-control"
                placeholder="e.g. 08012345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              {errors.phone && <span className="form-error">{errors.phone}</span>}
            </div>

            <h3 style={{ margin: '20px 0 12px' }}>2. Pickup or Delivery</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
              <button
                type="button"
                className={`btn ${fulfilmentMethod === 'pickup' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => handleFulfilmentChange('pickup')}
              >
                <Store size={16} /> Pickup
              </button>
              <button
                type="button"
                className={`btn ${fulfilmentMethod === 'delivery' ? 'btn-primary' : 'btn-outline'}`}
                disabled={!settings.deliveryEnabled}
                onClick={() => handleFulfilmentChange('delivery')}
              >
                <MapPin size={16} /> Delivery
              </button>
            </div>

            {fulfilmentMethod === 'delivery' && (
              <>
                <div className="form-group">
                  <label className="form-label">School Location *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Hostel, Department, Lecture Hall, Library..."
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                  {errors.location && <span className="form-error">{errors.location}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Additional Directions (Optional)</label>
                  <textarea
                    rows={2}
                    className="form-control"
                    placeholder="Room number, landmark, or gate..."
                    value={directions}
                    onChange={(e) => setDirections(e.target.value)}
                  />
                </div>
              </>
            )}

            <h3 style={{ margin: '20px 0 12px' }}>3. Payment Method</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
              <label className={`size-option-btn ${paymentMethod === 'Online (Demo)' ? 'selected' : ''}`} style={{ cursor: 'pointer' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Online (Demo)'}
                    onChange={() => setPaymentMethod('Online (Demo)')}
                  />
                  <CreditCard size={16} /> Online Payment (Demo Simulation)
                </span>
              </label>

              <label
                className={`size-option-btn ${
                  paymentMethod === 'Cash on Pickup' || paymentMethod === 'Cash on Delivery'
                    ? 'selected'
                    : ''
                }`}
                style={{ cursor: 'pointer' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod !== 'Online (Demo)'}
                    onChange={() =>
                      setPaymentMethod(
                        fulfilmentMethod === 'pickup' ? 'Cash on Pickup' : 'Cash on Delivery'
                      )
                    }
                  />
                  <Banknote size={16} />{' '}
                  {fulfilmentMethod === 'pickup' ? 'Cash on Pickup' : 'Cash on Delivery'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block"
              disabled={!status.isOpen || isSubmitting}
            >
              {paymentMethod === 'Online (Demo)'
                ? `Continue to Demo Payment — ${formatCurrency(total)}`
                : `Place Order — ${formatCurrency(total)}`}
            </button>
          </form>

          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ marginBottom: 14 }}>Order Summary</h3>
            {cart.map((item) => (
              <div
                key={item.cartKey}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '8px 0',
                  borderBottom: '1px solid var(--border)',
                  fontSize: '0.9rem',
                }}
              >
                <div>
                  <strong>{item.quantity}x</strong> {item.name}
                  {item.size && <span style={{ color: 'var(--primary)' }}> ({item.size})</span>}
                </div>
                <strong>{formatCurrency(item.subtotal)}</strong>
              </div>
            ))}

            <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.92rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Subtotal</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Delivery Fee</span>
                <span>{deliveryFee > 0 ? formatCurrency(deliveryFee) : 'Free / Pickup'}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  paddingTop: 10,
                  borderTop: '2px solid var(--border)',
                  fontSize: '1.1rem',
                  fontWeight: 800,
                  color: 'var(--primary)',
                }}
              >
                <span>Total</span>
                <span>{formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {showDemoPayModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 style={{ marginBottom: 8 }}>Simulated Online Payment (Demo)</h3>
            <div className="alert alert-info" style={{ marginBottom: 14 }}>
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>
                <strong>Demonstration Only:</strong> No real money is being charged or transferred.
              </div>
            </div>
            <p style={{ marginBottom: 16, fontSize: '0.95rem' }}>
              Amount to confirm: <strong>{formatCurrency(total)}</strong>
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn btn-outline"
                style={{ flex: 1 }}
                disabled={isSubmitting}
                onClick={() => setShowDemoPayModal(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-primary"
                style={{ flex: 1 }}
                disabled={isSubmitting}
                onClick={() => submitOrder(true)}
              >
                <CheckCircle2 size={16} />
                {isSubmitting ? 'Processing...' : 'Confirm Demo Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
