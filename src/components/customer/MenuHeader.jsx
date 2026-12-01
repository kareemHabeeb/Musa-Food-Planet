import { Link } from 'react-router-dom';
import { ShoppingCart, Search, History, ShieldCheck, Phone, User, LogOut } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getBusinessStatus } from '../../utils/businessHours';

export default function MenuHeader({ onOpenCart }) {
  const { cart, settings, currentStudent, studentLogout } = useApp();
  const status = getBusinessStatus(settings);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="menu-header">
      <div className="container">
        <div className="menu-header-top">
          <Link to="/" className="brand-block">
            <div className="brand-logo">M</div>
            <div>
              <h1 className="brand-title">{settings.businessName}</h1>
              <p className="brand-slogan">“{settings.slogan}”</p>
            </div>
          </Link>

          <div className="header-actions">
            <Link to="/track" className="header-nav-link" title="Track Order">
              <Search size={16} />
              <span className="header-nav-label">Track</span>
            </Link>
            <Link to="/history" className="header-nav-link" title="Order History">
              <History size={16} />
              <span className="header-nav-label">History</span>
            </Link>
            {currentStudent ? (
              <button
                type="button"
                className="header-nav-link"
                onClick={studentLogout}
                title={`Signed in as ${currentStudent.name} (Click to logout)`}
              >
                <LogOut size={16} />
                <span className="header-nav-label">{currentStudent.name.split(' ')[0]}</span>
              </button>
            ) : (
              <Link to="/student/auth" className="header-nav-link" title="Student Login / Sign Up">
                <User size={16} />
                <span className="header-nav-label">Student</span>
              </Link>
            )}
            <Link to="/admin/login" className="header-nav-link" title="Admin Dashboard">
              <ShieldCheck size={16} />
              <span className="header-nav-label">Admin</span>
            </Link>
            {onOpenCart && (
              <button type="button" className="cart-trigger-btn" onClick={onOpenCart}>
                <ShoppingCart size={18} />
                <span>{totalItems}</span>
              </button>
            )}
          </div>
        </div>

        <div className="status-bar">
          <div className="status-pill">
            <span className={`status-dot ${status.isOpen ? 'open' : 'closed'}`} />
            <span>{status.isOpen ? 'OPEN NOW' : 'CLOSED'}</span>
            <span style={{ fontWeight: 400, opacity: 0.9 }}>— {status.reason}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, opacity: 0.9 }}>
            <Phone size={13} />
            <span>{settings.phones.join(' / ')}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
