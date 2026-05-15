import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

const API_BASE = '/api';

/**
 * Derive display status from API booking
 */
function getBookingStatus(b) {
  if (b.status === 'cancelled') return 'Cancelled';
  const checkIn = b.checkIn ? new Date(b.checkIn) : null;
  const checkOut = b.checkOut ? new Date(b.checkOut) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (b.status === 'pending_payment') return 'Pending';
  if (checkOut && checkOut < today) return 'Completed';
  if (checkIn && checkIn <= today && checkOut && checkOut >= today) return 'Active';
  if (checkIn && checkIn > today) return 'Upcoming';
  return 'Upcoming';
}

/**
 * Admin Dashboard Page Component
 * Dashboard with stats and tables from API (bookings, rooms)
 */
const AdminDashboard = () => {
  const [bookings, setBookings] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [bookingsRes, roomsRes] = await Promise.all([
          fetch(`${API_BASE}/bookings`),
          fetch(`${API_BASE}/rooms`),
        ]);
        if (!bookingsRes.ok) throw new Error('Failed to load bookings');
        if (!roomsRes.ok) throw new Error('Failed to load rooms');
        const bookingsData = await bookingsRes.json();
        const roomsData = await roomsRes.json();
        setBookings(bookingsData.bookings || []);
        setRooms(roomsData.rooms || roomsData || []);
      } catch (err) {
        setError(err.message || 'Failed to load dashboard data');
        setBookings([]);
        setRooms([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const totalRooms = rooms.length;
  const confirmedBookings = bookings.filter((b) => b.status !== 'cancelled');
  const activeBookings = confirmedBookings.filter((b) => getBookingStatus(b) === 'Active');
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
  const todayStr = new Date().toISOString().slice(0, 10);
  const revenueToday = confirmedBookings
    .filter((b) => b.createdAt && new Date(b.createdAt).toISOString().slice(0, 10) === todayStr)
    .reduce((sum, b) => sum + (Number(b.total) || 0), 0);
  const occupancy = totalRooms > 0 ? Math.round((activeBookings.length / totalRooms) * 100) : 0;

  const stats = [
    { label: 'Total Bookings', value: String(bookings.length), icon: '📅', color: 'bg-teal' },
    { label: 'Active Guests', value: String(activeBookings.length), icon: '👥', color: 'bg-aqua' },
    { label: 'Revenue (Today)', value: `$${revenueToday.toLocaleString('en-US', { minimumFractionDigits: 2 })}`, icon: '💰', color: 'bg-teal' },
    { label: 'Occupancy Rate', value: `${occupancy}%`, icon: '📊', color: 'bg-aqua' },
  ];

  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5)
    .map((b) => ({
      id: b._id || b.bookingReference,
      guest: [b.firstName, b.lastName].filter(Boolean).join(' ').trim() || '—',
      room: b.roomName || b.roomId || '—',
      checkIn: b.checkIn ? new Date(b.checkIn).toLocaleDateString() : '—',
      checkOut: b.checkOut ? new Date(b.checkOut).toLocaleDateString() : '—',
      status: getBookingStatus(b),
    }));

  const recentGuests = [...bookings]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5)
    .map((b, i) => ({
      id: b._id || b.bookingReference || i,
      name: [b.firstName, b.lastName].filter(Boolean).join(' ').trim() || '—',
      email: b.email || '—',
      phone: b.phone || '—',
      room: b.roomName || b.roomId || '—',
    }));

  return (
    <div className="flex min-h-screen bg-light-bg">
      <AdminSidebar />
      <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8">
        {/* Page Header */}
        <div className="mb-8 animate-fadeIn">
          <h1 className="mb-2 text-4xl font-bold text-dark-blue">
            Admin Dashboard
          </h1>
          <p className="text-gray-600">Welcome back! Here's what's happening today.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-gray-500">Loading dashboard…</p>
        ) : (
        <>
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="p-6 transition-all duration-300 transform bg-white shadow-lg rounded-2xl hover:shadow-2xl hover:-translate-y-2 animate-fadeIn"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="mb-1 text-sm text-gray-600">{stat.label}</p>
                  <p className="text-3xl font-bold text-dark-blue">{stat.value}</p>
                </div>
                <div className={`${stat.color} text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl`}>
                  {stat.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tables Section */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Recent Bookings */}
          <div className="p-6 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <h2 className="mb-4 text-2xl font-bold text-dark-blue">
              Recent Bookings
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="px-4 py-3 font-semibold text-left text-gray-600">Guest</th>
                    <th className="px-4 py-3 font-semibold text-left text-gray-600">Room</th>
                    <th className="px-4 py-3 font-semibold text-left text-gray-600">Check-In</th>
                    <th className="px-4 py-3 font-semibold text-left text-gray-600">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.length > 0 ? (
                    recentBookings.map((booking) => (
                      <tr key={booking.id} className="transition-colors border-b border-gray-100 hover:bg-light-bg">
                        <td className="px-4 py-3">{booking.guest}</td>
                        <td className="px-4 py-3">{booking.room}</td>
                        <td className="px-4 py-3">{booking.checkIn}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              booking.status === 'Active'
                                ? 'bg-aqua/20 text-aqua'
                                : booking.status === 'Completed'
                                ? 'bg-gray-200 text-gray-600'
                                : booking.status === 'Pending'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-teal/20 text-teal'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-4 py-6 text-center text-gray-500">No bookings yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Guests */}
          <div className="p-6 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <h2 className="mb-4 text-2xl font-bold text-dark-blue">
              Recent Guests
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="px-4 py-3 font-semibold text-left text-gray-600">Name</th>
                    <th className="px-4 py-3 font-semibold text-left text-gray-600">Email</th>
                    <th className="px-4 py-3 font-semibold text-left text-gray-600">Room</th>
                  </tr>
                </thead>
                <tbody>
                  {recentGuests.length > 0 ? (
                    recentGuests.map((guest) => (
                      <tr key={guest.id} className="transition-colors border-b border-gray-100 hover:bg-light-bg">
                        <td className="px-4 py-3">{guest.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-600">{guest.email}</td>
                        <td className="px-4 py-3">{guest.room}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="3" className="px-4 py-6 text-center text-gray-500">No guests yet</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

