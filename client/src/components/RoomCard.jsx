import { Link } from 'react-router-dom';

/**
 * RoomCard Component
 * Displays room information in a card format with image, name, price, and details button
 * 
 * @param {Object} room - Room data object
 * @param {string} room.id - Room ID
 * @param {string} room.name - Room name
 * @param {string} room.image - Room image URL
 * @param {number} room.price - Price per night
 * @param {string} room.description - Room description
 */
const RoomCard = ({ room }) => {
  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 animate-fadeIn">
      {/* Room Image */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={room.image}
          alt={room.name}
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
          onError={(e) => {
            // Fallback to placeholder if image fails to load
            e.target.src = `https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=300&fit=crop`;
          }}
        />
        <div className="absolute top-4 right-4 bg-teal text-white px-3 py-1 rounded-full text-sm font-semibold">
          ${room.price}/night
        </div>
      </div>

      {/* Room Info */}
      <div className="p-6">
        <h3 className="text-xl font-bold text-dark-blue mb-2">{room.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {room.description}
        </p>

        {/* Amenities Icons */}
        <div className="flex items-center space-x-4 mb-4 text-aqua">
          <span className="flex items-center space-x-1">
            <span>🛏️</span>
            <span className="text-xs text-gray-600">{room.beds || 'King'}</span>
          </span>
          <span className="flex items-center space-x-1">
            <span>👥</span>
            <span className="text-xs text-gray-600">
              {room.capacity || '2'} Guests
            </span>
          </span>
          <span className="flex items-center space-x-1">
            <span>📐</span>
            <span className="text-xs text-gray-600">
              {room.size || '35'} m²
            </span>
          </span>
        </div>

        {/* View Details Button */}
        <Link
          to={`/rooms/${room.id}`}
          className="block w-full bg-teal text-white text-center py-3 rounded-lg font-semibold hover:bg-aqua transition-all duration-300 transform hover:scale-105"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default RoomCard;

