import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, Store } from 'lucide-react';
import { useAuth } from './AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@store.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Sign in failed');
    }
  };

  return (
    <div className="login-wrap">
      <form className="card login-box" onSubmit={handleSubmit}>
        <div className="brand" style={{ marginBottom: '0.75rem' }}>
          <div className="brand-badge">
            <Store size={20} />
          </div>
          <div>
            <h1 style={{ margin: 0, fontSize: '1.15rem', color: 'var(--primary)' }}>
              Sri Senthur Murugan Stores
            </h1>
            <div className="brand-sub">Sign in to the sales book</div>
          </div>
        </div>
        {error && <p className="error">{error}</p>}
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label style={{ marginTop: '0.75rem' }}>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button className="btn" style={{ width: '100%', marginTop: '1rem' }}>
          <LogIn size={16} /> Sign in
        </button>
        <p className="muted" style={{ marginTop: '0.75rem' }}>
          First-time login: admin@store.com / admin123
        </p>
      </form>
    </div>
  );
}
