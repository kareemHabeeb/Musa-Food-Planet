import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, LogIn, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { validateNigerianPhone } from '../../utils/formatters';
import MenuHeader from '../../components/customer/MenuHeader';

export default function StudentAuthPage() {
  const { studentSignup, studentLogin } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateNigerianPhone(phone)) {
      setError('Please enter a valid Nigerian phone number (e.g. 08012345678).');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        if (!name.trim() || password.length < 4) {
          setError('Name and a password (min 4 characters) are required.');
          setLoading(false);
          return;
        }
        await studentSignup({ name, phone, password, location });
      } else {
        await studentLogin({ phone, password });
      }
      navigate('/history');
    } catch (err) {
      setError(err.message || 'Authentication failed. Make sure the Node.js backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <MenuHeader />
      <main className="container" style={{ padding: '32px 16px', maxWidth: 440 }}>
        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--primary)', fontWeight: 600, marginBottom: 16 }}>
          <ArrowLeft size={16} /> Back to Menu (Order as Guest)
        </Link>

        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            <button
              type="button"
              className={`btn ${mode === 'login' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => { setMode('login'); setError(''); }}
            >
              <LogIn size={16} /> Student Login
            </button>
            <button
              type="button"
              className={`btn ${mode === 'signup' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1 }}
              onClick={() => { setMode('signup'); setError(''); }}
            >
              <UserPlus size={16} /> Sign Up
            </button>
          </div>

          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: 16 }}>
            {mode === 'signup'
              ? 'Create an optional student account to save your details and reorder past meals anytime.'
              : 'Sign in to view your saved order history and reorder in one click.'}
          </p>

          {error && <div className="alert alert-danger" style={{ marginBottom: 14 }}>{error}</div>}

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Amina Bello"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Phone Number *</label>
              <input
                type="tel"
                className="form-control"
                placeholder="e.g. 08012345678"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Password *</label>
              <input
                type="password"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {mode === 'signup' && (
              <div className="form-group">
                <label className="form-label">Default Campus Location (Optional)</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. New Hostel, Room 12"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'signup' ? 'Create Student Account' : 'Sign In'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
