import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ky from 'ky';
import { useAuth } from '../store/auth';

export default function Login() {
  const login = useAuth((s) => s.login);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await ky
        .post('/api/auth/login', { json: { email, password } })
        .json<{ user: { id: string; email: string; displayName: string }; tokens: { accessToken: string } }>();
      login(res.tokens.accessToken, res.user);
      navigate('/', { replace: true });
    } catch {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🧠</div>
          <h1 className="text-3xl font-black text-cyan tracking-widest">BRAIN FLOW</h1>
          <p className="text-text-muted text-sm mt-1 tracking-wider">ADMIN PANEL</p>
        </div>
        <form onSubmit={submit} className="bg-surface border border-border rounded-2xl p-6 space-y-4">
          <div>
            <label className="block text-xs text-text-muted uppercase tracking-widest mb-1.5">Email</label>
            <input
              type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text-primary text-sm focus:outline-none focus:border-cyan transition-colors"
              placeholder="admin@example.com"
            />
          </div>
          <div>
            <label className="block text-xs text-text-muted uppercase tracking-widest mb-1.5">Password</label>
            <input
              type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
              className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text-primary text-sm focus:outline-none focus:border-cyan transition-colors"
              placeholder="••••••••"
            />
          </div>
          {error && <p className="text-red text-sm text-center">{error}</p>}
          <button
            type="submit" disabled={loading}
            className="w-full py-3 rounded-xl bg-cyan text-bg font-bold text-sm uppercase tracking-widest hover:opacity-90 disabled:opacity-50 transition-all shadow-[0_0_20px_rgba(34,211,238,0.3)]"
          >
            {loading ? 'Connecting…' : 'Log In'}
          </button>
        </form>
        <p className="text-text-muted text-xs text-center mt-4">
          Use any admin account created via <code className="text-cyan">/auth/signup</code>
        </p>
      </div>
    </div>
  );
}
