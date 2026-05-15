import { useState } from 'react';
import { useLocation } from 'react-router-dom';

const API_BASE = '/api';
const TOKEN_KEY = 'adminToken';

/**
 * Admin Login Page – JWT auth. No link from public site; go to /admin to see this.
 */
const AdminLogin = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const from = location.state?.from?.pathname || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const payload = JSON.stringify({ username: username.trim(), password });
    const doLogin = async () => {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.token) {
        localStorage.setItem(TOKEN_KEY, data.token);
        window.location.href = from || '/admin';
        return;
      }
      if (res.status === 401 || res.status === 400) {
        setError(data.error || 'Invalid username or password');
        setLoading(false);
        return;
      }
      return { retry: res.status >= 500 || res.status === 0 };
    };
    try {
      const result = await doLogin();
      if (result?.retry) {
        setError('Retrying…');
        await new Promise((r) => setTimeout(r, 800));
        await doLogin();
        setError((e) => (e === 'Retrying…' ? 'Server busy. Try again.' : e));
      }
    } catch (err) {
      setError('Network error. Try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-dark-blue via-teal/20 to-dark-blue px-4">
      <div className="w-full max-w-md">
        <div className="bg-white shadow-2xl rounded-2xl p-8">
          <div className="text-center mb-8">
            <span className="text-4xl">🌊</span>
            <h1 className="mt-2 text-2xl font-bold text-dark-blue">Admin Login</h1>
            <p className="text-gray-500 text-sm mt-1">SunWave Beach Hotel</p>
            <p className="text-gray-400 text-xs mt-2">Default: admin / Admin@123</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 text-sm text-red-700 bg-red-100 rounded-lg">
                {error}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal"
                placeholder="admin"
                autoComplete="username"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-teal"
                placeholder="••••••••"
                autoComplete="current-password"
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-lg font-medium bg-teal text-white hover:bg-teal/90 disabled:opacity-70 transition-colors"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
export { TOKEN_KEY };
