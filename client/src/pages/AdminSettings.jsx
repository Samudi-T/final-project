import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

const API_BASE = '/api';

const defaultSettings = {
  email: 'info@sunwavebeach.com',
  phone: '+94 77 123 4567',
  address: '123 Beach Road, Colombo, Sri Lanka',
  currency: 'USD',
  timezone: 'Asia/Colombo',
  checkInTime: '14:00',
  checkOutTime: '11:00',
  enableNotifications: true,
  enableEmailAlerts: true,
  enableSMSAlerts: false,
  maintenanceMode: false,
  allowOnlineBooking: true,
  requireDeposit: true,
  depositPercentage: 30,
};

/**
 * Admin Settings Page Component
 * Manage hotel settings, preferences, and configurations (saved to backend)
 */
const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/settings`);
        if (!res.ok) throw new Error('Failed to load settings');
        const data = await res.json();
        setSettings((prev) => ({ ...defaultSettings, ...prev, ...data }));
      } catch (err) {
        setError(err.message || 'Could not load settings');
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleInputChange = (field, value) => {
    setSettings((prev) => ({ ...prev, [field]: value }));
  };

  const handleToggle = (field) => {
    setSettings((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const res = await fetch(`${API_BASE}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to save settings');
      }
      const data = await res.json();
      setSettings((prev) => ({ ...prev, ...data }));
      setSuccessMessage('Settings saved successfully.');
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err) {
      setError(err.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: '⚙️' },
    { id: 'booking', label: 'Booking', icon: '📅' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
    { id: 'system', label: 'System', icon: '💻' },
  ];

  return (
    <div className="flex min-h-screen bg-light-bg">
      <AdminSidebar />
      <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8">
        {/* Page Header */}
        <div className="mb-8 animate-fadeIn">
          <h1 className="mb-2 text-4xl font-bold text-dark-blue">Settings</h1>
          <p className="text-gray-600">Manage hotel settings and preferences</p>
        </div>

        {error && (
          <div className="mb-6 p-4 text-red-700 bg-red-100 rounded-xl">
            {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-6 p-4 text-green-700 bg-green-100 rounded-xl">
            {successMessage}
          </div>
        )}

        {loading ? (
          <div className="py-12 text-center text-gray-500">Loading settings…</div>
        ) : (
        <>
        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-3 rounded-lg font-medium transition-all duration-300 flex items-center gap-2 ${
                activeTab === tab.id
                  ? 'bg-teal text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-aqua/20 hover:text-aqua'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="bg-white shadow-lg rounded-2xl p-6 md:p-8 animate-fadeIn">
          {/* General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-dark-blue mb-6">General Settings</h2>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    value={settings.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                  <input
                    type="tel"
                    value={settings.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Currency</label>
                  <select
                    value={settings.currency}
                    onChange={(e) => handleInputChange('currency', e.target.value)}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="EUR">EUR (€)</option>
                    <option value="GBP">GBP (£)</option>
                    <option value="LKR">LKR (Rs)</option>
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                  <textarea
                    value={settings.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    rows="3"
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                  <select
                    value={settings.timezone}
                    onChange={(e) => handleInputChange('timezone', e.target.value)}
                    className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                  >
                    <option value="Asia/Colombo">Asia/Colombo (GMT+5:30)</option>
                    <option value="UTC">UTC (GMT+0)</option>
                    <option value="America/New_York">America/New_York (GMT-5)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Booking Settings */}
          {activeTab === 'booking' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-dark-blue mb-6">Booking Settings</h2>
              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Check-In Time
                    </label>
                    <input
                      type="time"
                      value={settings.checkInTime}
                      onChange={(e) => handleInputChange('checkInTime', e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Check-Out Time
                    </label>
                    <input
                      type="time"
                      value={settings.checkOutTime}
                      onChange={(e) => handleInputChange('checkOutTime', e.target.value)}
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 bg-light-bg rounded-lg">
                  <div>
                    <p className="font-medium text-dark-blue">Allow Online Booking</p>
                    <p className="text-sm text-gray-600">Enable guests to book rooms online</p>
                  </div>
                  <button
                    onClick={() => handleToggle('allowOnlineBooking')}
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      settings.allowOnlineBooking ? 'bg-teal' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                        settings.allowOnlineBooking ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-light-bg rounded-lg">
                  <div>
                    <p className="font-medium text-dark-blue">Require Deposit</p>
                    <p className="text-sm text-gray-600">Require deposit payment for bookings</p>
                  </div>
                  <button
                    onClick={() => handleToggle('requireDeposit')}
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      settings.requireDeposit ? 'bg-teal' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                        settings.requireDeposit ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                {settings.requireDeposit && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Deposit Percentage
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={settings.depositPercentage}
                      onChange={(e) =>
                        handleInputChange('depositPercentage', parseInt(e.target.value))
                      }
                      className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Notifications Settings */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-dark-blue mb-6">Notification Settings</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-light-bg rounded-lg">
                  <div>
                    <p className="font-medium text-dark-blue">Email Notifications</p>
                    <p className="text-sm text-gray-600">Receive email alerts for bookings</p>
                  </div>
                  <button
                    onClick={() => handleToggle('enableEmailAlerts')}
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      settings.enableEmailAlerts ? 'bg-teal' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                        settings.enableEmailAlerts ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-light-bg rounded-lg">
                  <div>
                    <p className="font-medium text-dark-blue">SMS Notifications</p>
                    <p className="text-sm text-gray-600">Receive SMS alerts for bookings</p>
                  </div>
                  <button
                    onClick={() => handleToggle('enableSMSAlerts')}
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      settings.enableSMSAlerts ? 'bg-teal' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                        settings.enableSMSAlerts ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-light-bg rounded-lg">
                  <div>
                    <p className="font-medium text-dark-blue">Push Notifications</p>
                    <p className="text-sm text-gray-600">Enable browser push notifications</p>
                  </div>
                  <button
                    onClick={() => handleToggle('enableNotifications')}
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      settings.enableNotifications ? 'bg-teal' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                        settings.enableNotifications ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* System Settings */}
          {activeTab === 'system' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-dark-blue mb-6">System Settings</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-light-bg rounded-lg">
                  <div>
                    <p className="font-medium text-dark-blue">Maintenance Mode</p>
                    <p className="text-sm text-gray-600">
                      Temporarily disable bookings for maintenance
                    </p>
                  </div>
                  <button
                    onClick={() => handleToggle('maintenanceMode')}
                    className={`relative w-14 h-8 rounded-full transition-colors ${
                      settings.maintenanceMode ? 'bg-orange-500' : 'bg-gray-300'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                        settings.maintenanceMode ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Warning:</strong> Enabling maintenance mode will prevent all new
                    bookings.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-8 py-3 bg-teal text-white rounded-lg hover:bg-teal/90 transition-colors font-medium shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default AdminSettings;

