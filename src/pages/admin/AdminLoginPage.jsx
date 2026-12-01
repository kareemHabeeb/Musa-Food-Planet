import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { DEMO_ADMIN_CREDENTIALS } from '../../data/initialSettings';

export default function AdminLoginPage() {
  const { adminLogin } = useApp();
  const navigate = useNavigate();
  const [username, setUsername] = useState(DEMO_ADMIN_CREDENTIALS.username);
  const [password, setPassword] = useState(DEMO_ADMIN_CREDENTIALS.password);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(username, password);
      navigate('/admin/dashboard');
    } catch {
      setError('Invalid admin credentials. Use admin / musa2026.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div className="card" style={{ width: '100%', maxWidth: 400, padding: 28 }}>
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <ShieldCheck size={40} color="var(--primary)" style={{ margin: '0 auto 8px' }} />
          <h2>Admin Login</h2>
          <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 4 }}>
            Musa’s Food Planet Management Portal
          </p>
        </div>

        <div className="alert alert-info" style={{ marginBottom: 16, fontSize: '0.82rem' }}>
          <div>
            <strong>Demo Credentials:</strong> Username: <code>admin</code> | Password:{' '}
            <code>musa2026</code>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ marginBottom: 14, fontSize: '0.84rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              type="text"
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Link to="/" style={{ fontSize: '0.86rem', color: 'var(--primary)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <ArrowLeft size={14} /> Back to Customer Menu
          </Link>
        </div>
      </div>
    </div>
  );
}
