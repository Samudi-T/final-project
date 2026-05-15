import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

const API_BASE = '/api';

/**
 * Map API booking to table row and derive display status
 */
function mapBookingFromApi(b) {
  const checkIn = b.checkIn ? new Date(b.checkIn) : null;
  const checkOut = b.checkOut ? new Date(b.checkOut) : null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let status = 'Upcoming';
  if (b.status === 'cancelled') status = 'Cancelled';
  else if (b.status === 'pending_payment') status = 'Pending';
  else if (checkOut && checkOut < today) status = 'Completed';
  else if (checkIn && checkIn <= today && checkOut && checkOut >= today) status = 'Active';
  else if (checkIn && checkIn > today) status = 'Upcoming';

  const guest = [b.firstName, b.lastName].filter(Boolean).join(' ').trim() || '—';
  const totalAmount = b.total != null ? `$${Number(b.total).toFixed(2)}` : '—';
  const bookingDate = b.createdAt ? new Date(b.createdAt).toLocaleDateString() : '—';
  const checkInStr = checkIn ? checkIn.toLocaleDateString() : '—';
  const checkOutStr = checkOut ? checkOut.toLocaleDateString() : '—';

  return {
    id: b._id || b.bookingReference,
    bookingId: b.bookingReference || '—',
    guest,
    email: b.email || '—',
    room: b.roomId || '—',
    roomType: b.roomName || '—',
    checkIn: checkInStr,
    checkOut: checkOutStr,
    guests: b.guests ?? '—',
    totalAmount,
    status,
    bookingDate,
  };
}

/**
 * Admin Bookings Page Component
 * Manage all hotel bookings from API (updates when users book rooms)
 */
const AdminBookings = () => {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_BASE}/bookings`);
      if (!res.ok) throw new Error('Failed to load bookings');
      const data = await res.json();
      setBookings((data.bookings || []).map(mapBookingFromApi));
    } catch (err) {
      setError(err.message || 'Could not load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    const matchesFilter = filter === 'all' || booking.status.toLowerCase() === filter.toLowerCase();
    const matchesSearch =
      (booking.guest && booking.guest.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (booking.bookingId && booking.bookingId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (booking.email && booking.email.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-aqua/20 text-aqua';
      case 'Completed':
        return 'bg-gray-200 text-gray-600';
      case 'Upcoming':
        return 'bg-teal/20 text-teal';
      case 'Pending':
        return 'bg-amber-100 text-amber-700';
      case 'Cancelled':
        return 'bg-red-200 text-red-600';
      default:
        return 'bg-gray-200 text-gray-600';
    }
  };

  return (
    <div className="flex min-h-screen bg-light-bg">
      <AdminSidebar />
      <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8">
        {/* Page Header */}
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between animate-fadeIn">
          <div>
            <h1 className="mb-2 text-4xl font-bold text-dark-blue">Bookings Management</h1>
            <p className="text-gray-600">View and manage all hotel bookings (updates when guests book)</p>
          </div>
          <button
            type="button"
            onClick={fetchBookings}
            disabled={loading}
            className="px-4 py-2 rounded-lg font-medium bg-teal text-white hover:bg-teal/90 disabled:opacity-60 transition-all"
          >
            {loading ? 'Loading…' : 'Refresh'}
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700">
            {error}
          </div>
        )}

        {/* Filters and Search */}
        <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {['all', 'active', 'upcoming', 'pending', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  filter === status
                    ? 'bg-teal text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-aqua/20 hover:text-aqua'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
          <div className="relative">
            <input
              type="text"
              placeholder="Search bookings..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-64 px-4 py-2 pl-10 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white shadow-lg rounded-2xl overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-blue text-white">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Booking ID</th>
                  <th className="px-6 py-4 text-left font-semibold">Guest</th>
                  <th className="px-6 py-4 text-left font-semibold">Room</th>
                  <th className="px-6 py-4 text-left font-semibold">Check-In</th>
                  <th className="px-6 py-4 text-left font-semibold">Check-Out</th>
                  <th className="px-6 py-4 text-left font-semibold">Amount</th>
                  <th className="px-6 py-4 text-left font-semibold">Status</th>
                  <th className="px-6 py-4 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center text-gray-500">
                      Loading bookings…
                    </td>
                  </tr>
                ) : filteredBookings.length > 0 ? (
                  filteredBookings.map((booking) => (
                    <tr
                      key={booking.bookingId || booking.id}
                      className="transition-colors border-b border-gray-100 hover:bg-light-bg"
                    >
                      <td className="px-6 py-4 font-medium text-dark-blue">{booking.bookingId}</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium">{booking.guest}</p>
                          <p className="text-sm text-gray-500">{booking.email}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{booking.roomType || booking.room}</p>
                      </td>
                      <td className="px-6 py-4">{booking.checkIn}</td>
                      <td className="px-6 py-4">{booking.checkOut}</td>
                      <td className="px-6 py-4 font-semibold text-teal">{booking.totalAmount}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                            booking.status
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="px-3 py-1 text-sm bg-aqua/20 text-aqua rounded-lg hover:bg-aqua/30 transition-colors">
                            View
                          </button>
                          <button className="px-3 py-1 text-sm bg-teal/20 text-teal rounded-lg hover:bg-teal/30 transition-colors">
                            Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="px-6 py-8 text-center text-gray-500">
                      No bookings found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Total Bookings</p>
            <p className="text-2xl font-bold text-dark-blue">{bookings.length}</p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Active</p>
            <p className="text-2xl font-bold text-aqua">
              {bookings.filter((b) => b.status === 'Active').length}
            </p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Upcoming</p>
            <p className="text-2xl font-bold text-teal">
              {bookings.filter((b) => b.status === 'Upcoming').length}
            </p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Completed</p>
            <p className="text-2xl font-bold text-gray-600">
              {bookings.filter((b) => b.status === 'Completed').length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminBookings;

