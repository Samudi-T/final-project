import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminLogin from '../pages/AdminLogin';

const API_BASE = '/api';
const TOKEN_KEY = 'adminToken';

/**
 * Protects /admin routes: if no valid JWT, show AdminLogin; else render the admin page (Outlet).
 */
const AdminGuard = () => {
  const [checked, setChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setAuthenticated(false);
      setChecked(true);
      return;
    }
    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.ok) {
          setAuthenticated(true);
        } else {
          localStorage.removeItem(TOKEN_KEY);
          setAuthenticated(false);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setAuthenticated(false);
      })
      .finally(() => setChecked(true));
  }, [location.pathname]);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-bg">
        <p className="text-gray-500">Checking authentication…</p>
      </div>
    );
  }

  if (!authenticated) {
    return <AdminLogin />;
  }

  return <Outlet />;
};

export default AdminGuard;
export { TOKEN_KEY };
