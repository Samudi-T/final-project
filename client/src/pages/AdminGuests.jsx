import { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';

/**
 * Admin Guests Page Component
 * Manage all hotel guests and their information
 */
const AdminGuests = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Dummy data for guests
  const guests = [
    {
      id: 1,
      name: 'John Doe',
      email: 'john@example.com',
      phone: '+94 77 123 4567',
      room: '201',
      checkIn: '2024-12-15',
      checkOut: '2024-12-17',
      status: 'Checked In',
      loyaltyPoints: 1250,
      visits: 3,
    },
    {
      id: 2,
      name: 'Jane Smith',
      email: 'jane@example.com',
      phone: '+94 77 234 5678',
      room: '305',
      checkIn: '2024-12-16',
      checkOut: '2024-12-18',
      status: 'Checked In',
      loyaltyPoints: 890,
      visits: 2,
    },
    {
      id: 3,
      name: 'Bob Johnson',
      email: 'bob@example.com',
      phone: '+94 77 345 6789',
      room: '102',
      checkIn: '2024-12-14',
      checkOut: '2024-12-16',
      status: 'Checked Out',
      loyaltyPoints: 450,
      visits: 1,
    },
    {
      id: 4,
      name: 'Alice Williams',
      email: 'alice@example.com',
      phone: '+94 77 456 7890',
      room: '401',
      checkIn: '2024-12-17',
      checkOut: '2024-12-19',
      status: 'Upcoming',
      loyaltyPoints: 2100,
      visits: 5,
    },
    {
      id: 5,
      name: 'Charlie Brown',
      email: 'charlie@example.com',
      phone: '+94 77 567 8901',
      room: '205',
      checkIn: '2024-12-20',
      checkOut: '2024-12-22',
      status: 'Upcoming',
      loyaltyPoints: 320,
      visits: 1,
    },
    {
      id: 6,
      name: 'Diana Prince',
      email: 'diana@example.com',
      phone: '+94 77 678 9012',
      room: '310',
      checkIn: '2024-12-13',
      checkOut: '2024-12-15',
      status: 'Checked Out',
      loyaltyPoints: 1780,
      visits: 4,
    },
  ];

  const filteredGuests = guests.filter(
    (guest) =>
      guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      guest.phone.includes(searchTerm) ||
      guest.room.includes(searchTerm)
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'Checked In':
        return 'bg-aqua/20 text-aqua';
      case 'Checked Out':
        return 'bg-gray-200 text-gray-600';
      case 'Upcoming':
        return 'bg-teal/20 text-teal';
      default:
        return 'bg-gray-200 text-gray-600';
    }
  };

  return (
    <div className="flex min-h-screen bg-light-bg">
      <AdminSidebar />
      <div className="flex-1 p-4 pt-4 lg:ml-64 lg:p-8">
        {/* Page Header */}
        <div className="mb-8 animate-fadeIn">
          <h1 className="mb-2 text-4xl font-bold text-dark-blue">Guests Management</h1>
          <p className="text-gray-600">View and manage all hotel guests</p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder="Search guests by name, email, phone, or room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pl-10 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-aqua transition-colors"
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          </div>
        </div>

        {/* Guests Table */}
        <div className="bg-white shadow-lg rounded-2xl overflow-hidden animate-fadeIn">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-dark-blue text-white">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Guest Name</th>
                  <th className="px-6 py-4 text-left font-semibold">Contact</th>
                  <th className="px-6 py-4 text-left font-semibold">Room</th>
                  <th className="px-6 py-4 text-left font-semibold">Stay Period</th>
                  <th className="px-6 py-4 text-left font-semibold">Status</th>
                  <th className="px-6 py-4 text-left font-semibold">Loyalty Points</th>
                  <th className="px-6 py-4 text-left font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredGuests.length > 0 ? (
                  filteredGuests.map((guest) => (
                    <tr
                      key={guest.id}
                      className="transition-colors border-b border-gray-100 hover:bg-light-bg"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium text-dark-blue">{guest.name}</p>
                          <p className="text-sm text-gray-500">{guest.visits} visit(s)</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm">{guest.email}</p>
                          <p className="text-sm text-gray-500">{guest.phone}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-teal">Room {guest.room}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm">In: {guest.checkIn}</p>
                          <p className="text-sm">Out: {guest.checkOut}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                            guest.status
                          )}`}
                        >
                          {guest.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-semibold text-aqua">{guest.loyaltyPoints} pts</span>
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
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                      No guests found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Total Guests</p>
            <p className="text-2xl font-bold text-dark-blue">{guests.length}</p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Checked In</p>
            <p className="text-2xl font-bold text-aqua">
              {guests.filter((g) => g.status === 'Checked In').length}
            </p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Upcoming</p>
            <p className="text-2xl font-bold text-teal">
              {guests.filter((g) => g.status === 'Upcoming').length}
            </p>
          </div>
          <div className="p-4 bg-white shadow-lg rounded-xl">
            <p className="text-sm text-gray-600">Total Loyalty Points</p>
            <p className="text-2xl font-bold text-dark-blue">
              {guests.reduce((sum, g) => sum + g.loyaltyPoints, 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminGuests;

