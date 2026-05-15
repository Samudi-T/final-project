import { useState, useEffect } from 'react';
import RoomCard from '../components/RoomCard';

const API_BASE = '/api';
const DEFAULT_ROOM_IMAGE = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop';

/** Map API room to RoomCard shape */
function mapApiRoomToCard(room) {
  return {
    id: room._id,
    name: room.type || `Room ${room.roomNumber}`,
    image: room.image || DEFAULT_ROOM_IMAGE,
    price: Number(room.price),
    description: room.amenities?.length ? room.amenities.join(', ') : (room.type || ''),
    beds: 'Standard',
    capacity: room.capacity ?? 2,
    size: '—',
    status: room.status,
  };
}

/**
 * Rooms Page Component
 * Displays a grid of rooms from API (same data as admin)
 */
const Rooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('price-asc');

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await fetch(`${API_BASE}/rooms`);
        if (!res.ok) throw new Error('Failed to load rooms');
        const data = await res.json();
        setRooms((data.rooms || []).map(mapApiRoomToCard));
      } catch (err) {
        setError(err.message);
        setRooms([]);
      } finally {
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  // Filter and sort rooms
  const filteredAndSortedRooms = [...rooms]
    .filter((room) => {
      if (filter === 'all') return true;
      if (filter === 'budget') return room.price < 100;
      if (filter === 'mid') return room.price >= 100 && room.price < 200;
      if (filter === 'luxury') return room.price >= 200;
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

  return (
    <div className="min-h-screen bg-light-bg pt-32 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Page Header */}
        <div className="text-center mb-12 animate-fadeIn">
          <h1 className="text-5xl font-bold text-dark-blue mb-4">
            Our Rooms & Suites
          </h1>
          <p className="text-xl text-gray-600">
            Discover your perfect accommodation
          </p>
        </div>

        {/* Filters and Sort */}
        <div className="bg-white rounded-2xl p-6 mb-8 shadow-lg">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            {/* Filter Buttons */}
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  filter === 'all'
                    ? 'bg-teal text-white'
                    : 'bg-light-bg text-dark-blue hover:bg-aqua hover:text-white'
                }`}
              >
                All Rooms
              </button>
              <button
                onClick={() => setFilter('budget')}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  filter === 'budget'
                    ? 'bg-teal text-white'
                    : 'bg-light-bg text-dark-blue hover:bg-aqua hover:text-white'
                }`}
              >
                Budget ($0-$100)
              </button>
              <button
                onClick={() => setFilter('mid')}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  filter === 'mid'
                    ? 'bg-teal text-white'
                    : 'bg-light-bg text-dark-blue hover:bg-aqua hover:text-white'
                }`}
              >
                Mid-Range ($100-$200)
              </button>
              <button
                onClick={() => setFilter('luxury')}
                className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                  filter === 'luxury'
                    ? 'bg-teal text-white'
                    : 'bg-light-bg text-dark-blue hover:bg-aqua hover:text-white'
                }`}
              >
                Luxury ($200+)
              </button>
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center space-x-2">
              <label className="text-gray-600 font-medium">Sort by:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-aqua bg-white"
              >
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rooms Grid */}
        {loading && (
          <div className="py-12 text-center">
            <p className="text-lg text-gray-500">Loading rooms...</p>
          </div>
        )}
        {error && (
          <div className="p-4 mb-6 text-red-700 bg-red-100 rounded-xl text-center">
            {error}
          </div>
        )}
        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAndSortedRooms.map((room, index) => (
              <div
                key={room.id}
                style={{ animationDelay: `${index * 0.1}s` }}
                className="animate-fadeIn"
              >
                <RoomCard room={room} />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredAndSortedRooms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">
              No rooms found matching your criteria.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Rooms;

