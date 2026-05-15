import { Link, useLocation } from 'react-router-dom';

const TOKEN_KEY = 'adminToken';

/**
 * AdminSidebar Component
 * Sidebar navigation for admin dashboard
 */
const AdminSidebar = () => {
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = '/admin';
  };

  const menuItems = [
    { path: '/admin', label: 'Dashboard', icon: '📊' },
    { path: '/admin/bookings', label: 'Bookings', icon: '📅' },
    { path: '/admin/guests', label: 'Guests', icon: '👥' },
    { path: '/admin/rooms', label: 'Rooms', icon: '🛏️' },
    { path: '/admin/restaurant', label: 'Restaurant', icon: '🍽️' },
    { path: '/admin/reports', label: 'Reports', icon: '📈' },
    { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
  ];

  return (
    <aside className="fixed left-0 z-30 w-64 min-h-screen text-white transition-transform duration-300 transform -translate-x-full bg-dark-blue top-0 lg:translate-x-0">
      <div className="p-4">
        <div className="mb-8">
          <h2 className="flex items-center space-x-2 text-xl font-bold">
            <span>🔐</span>
            <span>Admin Panel</span>
          </h2>
        </div>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-300 ${
                  isActive
                    ? 'bg-teal text-white shadow-lg'
                    : 'text-gray-300 hover:bg-aqua/20 hover:text-aqua'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="pt-8 mt-8 border-t border-aqua/20">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-3 space-x-3 text-gray-300 transition-all duration-300 rounded-lg hover:bg-red-500/20 hover:text-red-300"
          >
            <span className="text-xl">🚪</span>
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>
    </aside>
  );
};

export default AdminSidebar;

