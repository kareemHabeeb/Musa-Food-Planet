import { NavLink, useNavigate, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function AdminLayout({ children }) {
  const { isAdminAuthenticated, setIsAdminAuthenticated, settings } = useApp();
  const navigate = useNavigate();

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = () => {
    setIsAdminAuthenticated(false);
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <h3 style={{ color: '#fff', fontSize: '1.05rem' }}>{settings.businessName}</h3>
          <span style={{ fontSize: '0.75rem', color: '#d8b4fe' }}>Admin Dashboard</span>
        </div>

        <nav className="admin-nav">
          <NavLink to="/admin/dashboard" className="admin-nav-link">
            <LayoutDashboard size={17} /> Dashboard
          </NavLink>
          <NavLink to="/admin/orders" className="admin-nav-link">
            <ShoppingBag size={17} /> Orders
          </NavLink>
          <NavLink to="/admin/menu" className="admin-nav-link">
            <UtensilsCrossed size={17} /> Menu & Categories
          </NavLink>
          <NavLink to="/admin/payments" className="admin-nav-link">
            <CreditCard size={17} /> Payments
          </NavLink>
          <NavLink to="/admin/reports" className="admin-nav-link">
            <BarChart3 size={17} /> Reports
          </NavLink>
          <NavLink to="/admin/settings" className="admin-nav-link">
            <Settings size={17} /> Settings & Hours
          </NavLink>
        </nav>

        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <NavLink to="/" className="admin-nav-link">
            <ExternalLink size={17} /> View Customer Menu
          </NavLink>
          <button type="button" className="admin-nav-link" onClick={handleLogout} style={{ textAlign: 'left' }}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  );
}
