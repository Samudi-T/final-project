import { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';

const API_BASE = '/api';

const PERIOD_LABELS = {
  today: 'Today',
  week: 'This week',
  month: 'This month',
  year: 'This year',
};

/**
 * Admin Reports Page Component
 * View analytics, revenue reports, and performance metrics (real data from API)
 */
const AdminReports = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/reports`);
        if (!res.ok) throw new Error('Failed to load reports');
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message || 'Could not load reports');
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const revenueData = data?.revenueData ?? {
    today: { amount: 0, bookings: 0, occupancy: 0 },
    week: { amount: 0, bookings: 0, occupancy: 0 },
    month: { amount: 0, bookings: 0, occupancy: 0 },
    year: { amount: 0, bookings: 0, occupancy: 0 },
  };
  const monthlyRevenue = data?.monthlyRevenue ?? [];
  const topRooms = data?.topRooms ?? [];
  const stats = data?.stats ?? {
    averageDailyRate: 0,
    revPerAvailableRoom: 0,
    totalBookings: 0,
    totalRooms: 0,
  };

  const currentData = revenueData[selectedPeriod];
  const maxMonthlyRevenue = Math.max(1, ...monthlyRevenue.map((m) => m.revenue));

  if (loading) {
    return (
      <div className="flex min-h-screen bg-light-bg">
        <AdminSidebar />
        <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8 flex items-center justify-center">
          <p className="text-gray-500">Loading reports…</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen bg-light-bg">
        <AdminSidebar />
        <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8">
          <div className="p-4 text-red-700 bg-red-100 rounded-xl">
            {error} – Ensure the server is running and the database is connected.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-light-bg">
      <AdminSidebar />
      <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8">
        {/* Page Header */}
        <div className="mb-8 animate-fadeIn">
          <h1 className="mb-2 text-4xl font-bold text-dark-blue">Reports & Analytics</h1>
          <p className="text-gray-600">Real-time metrics from bookings and rooms</p>
        </div>

        {/* Period Selector */}
        <div className="mb-6 flex flex-wrap gap-2">
          {['today', 'week', 'month', 'year'].map((period) => (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                selectedPeriod === period
                  ? 'bg-teal text-white shadow-lg'
                  : 'bg-white text-gray-600 hover:bg-aqua/20 hover:text-aqua border border-gray-200'
              }`}
            >
              {PERIOD_LABELS[period]}
            </button>
          ))}
        </div>

        {/* Revenue Overview Cards */}
        <div className="grid grid-cols-1 gap-6 mb-8 md:grid-cols-3">
          <div className="p-6 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-600">Total Revenue</p>
              <span className="text-3xl">💰</span>
            </div>
            <p className="text-3xl font-bold text-dark-blue">
              ${Number(currentData.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-sm text-gray-500 mt-2">{PERIOD_LABELS[selectedPeriod]} revenue</p>
          </div>

          <div className="p-6 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-600">Bookings</p>
              <span className="text-3xl">📅</span>
            </div>
            <p className="text-3xl font-bold text-aqua">{currentData.bookings}</p>
            <p className="text-sm text-gray-500 mt-2">Confirmed bookings this period</p>
          </div>

          <div className="p-6 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <p className="text-gray-600">Occupancy</p>
              <span className="text-3xl">📊</span>
            </div>
            <p className="text-3xl font-bold text-teal">{currentData.occupancy}%</p>
            <p className="text-sm text-gray-500 mt-2">Room nights sold vs available</p>
          </div>
        </div>

        {/* Revenue Chart + Top Rooms */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 mb-8">
          <div className="p-6 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <h2 className="mb-4 text-2xl font-bold text-dark-blue">Monthly Revenue (YTD)</h2>
            {monthlyRevenue.length === 0 ? (
              <p className="text-gray-500 py-4">No revenue data for this year yet.</p>
            ) : (
              <div className="space-y-4">
                {monthlyRevenue.map((item, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-12 text-sm font-medium text-gray-600">{item.month}</div>
                    <div className="flex-1 min-w-0">
                      <div
                        className="bg-teal rounded-lg h-8 flex items-center justify-end pr-2 transition-all duration-300"
                        style={{
                          width: `${(item.revenue / maxMonthlyRevenue) * 100}%`,
                          minWidth: item.revenue > 0 ? '48px' : '0',
                        }}
                      >
                        {item.revenue > 0 && (
                          <span className="text-white text-xs font-semibold">
                            ${item.revenue >= 1000 ? `${(item.revenue / 1000).toFixed(1)}k` : item.revenue}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 bg-white shadow-lg rounded-2xl animate-fadeIn">
            <h2 className="mb-4 text-2xl font-bold text-dark-blue">Top Performing Room Types</h2>
            {topRooms.length === 0 ? (
              <p className="text-gray-500 py-4">No booking data by room type yet.</p>
            ) : (
              <div className="space-y-4">
                {topRooms.map((room, index) => (
                  <div key={index} className="p-4 bg-light-bg rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-dark-blue">{room.type}</h3>
                      <span className="text-sm font-bold text-teal">{room.occupancy}%</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">{room.bookings} bookings</span>
                      <span className="font-semibold text-aqua">
                        ${Number(room.revenue).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div className="mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-teal h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min(100, room.occupancy)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="p-6 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600 mb-2">Avg. booking value</p>
            <p className="text-2xl font-bold text-dark-blue">
              ${Number(stats.averageDailyRate).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-500 mt-1">Across all confirmed bookings</p>
          </div>
          <div className="p-6 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600 mb-2">Rev. per available room</p>
            <p className="text-2xl font-bold text-aqua">
              ${Number(stats.revPerAvailableRoom).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-gray-500 mt-1">Based on 30 room-nights</p>
          </div>
          <div className="p-6 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600 mb-2">Total confirmed bookings</p>
            <p className="text-2xl font-bold text-teal">{stats.totalBookings}</p>
            <p className="text-xs text-gray-500 mt-1">All time</p>
          </div>
          <div className="p-6 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600 mb-2">Rooms in inventory</p>
            <p className="text-2xl font-bold text-dark-blue">{stats.totalRooms}</p>
            <p className="text-xs text-gray-500 mt-1">Available room types/units</p>
          </div>
        </div>

        {/* Export */}
        <div className="mt-8 p-6 bg-white shadow-lg rounded-2xl">
          <h2 className="mb-4 text-2xl font-bold text-dark-blue">Export</h2>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className="px-6 py-3 bg-teal text-white rounded-lg hover:bg-teal/90 transition-colors font-medium"
            >
              Export PDF
            </button>
            <button
              type="button"
              className="px-6 py-3 bg-aqua text-white rounded-lg hover:bg-aqua/90 transition-colors font-medium"
            >
              Export Excel
            </button>
            <button
              type="button"
              className="px-6 py-3 bg-dark-blue text-white rounded-lg hover:bg-dark-blue/90 transition-colors font-medium"
            >
              Custom report
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">Export options can be wired to generate files from current report data.</p>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
